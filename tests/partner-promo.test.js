const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const { parseHTML } = require("linkedom");
const { removePartnerPromo, renderPartnerPromo } = require("../scripts/partner-promo");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const siteBootstrap = read("script.js").split(/\r?\n\r?\n\/\/ Страховка на весь остальной файл/)[0];

function openArticle({ consent = true, intersectionObserver = true } = {}) {
  const { document, Element, Event } = parseHTML(`<html><head></head><body>
    ${renderPartnerPromo()}
  </body></html>`);
  const calls = [];
  const timers = new Map();
  const button = document.querySelector(".partner-promo__button");
  let time = 0;
  let timerId = 0;
  let activeObserver;

  Object.defineProperty(document, "hidden", { value: false, writable: true });

  class Observer {
    records = [];

    constructor(callback, options) {
      assert.equal(options.threshold, 0.5);
      this.callback = callback;
      activeObserver = this;
    }

    observe(target) {
      this.target = target;
    }

    disconnect() {
      this.target = null;
    }

    takeRecords() {
      return this.records.splice(0);
    }
  }

  const window = {
    localStorage: {
      getItem: () => consent ? JSON.stringify({ accepted: true, expiresAt: Date.now() + 60_000 }) : null,
    },
    location: new URL("https://naklikay.ru/blog/example/"),
    IntersectionObserver: intersectionObserver ? Observer : undefined,
    matchMedia: () => ({ matches: false }),
    ym: (...args) => calls.push(args),
    setTimeout(callback, delay) {
      const id = ++timerId;
      timers.set(id, { callback, due: time + delay });
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
  };
  class MutationObserver {
    observe() {}
  }

  vm.runInNewContext(siteBootstrap, {
    document, Element, IntersectionObserver: window.IntersectionObserver,
    location: window.location, MutationObserver, performance: { now: () => time }, URL, window,
  });

  return {
    button,
    document,
    window,
    goals: () => calls.filter(([, method]) => method === "reachGoal"),
    advance(ms) {
      const end = time + ms;
      while (timers.size > 0) {
        const [id, timer] = [...timers].sort((a, b) => a[1].due - b[1].due)[0];
        if (timer.due > end) break;
        time = timer.due;
        timers.delete(id);
        timer.callback();
      }
      time = end;
    },
    intersect(ratio, { queued = false } = {}) {
      if (!activeObserver?.target) return;
      const entry = { time, intersectionRatio: ratio, isIntersecting: ratio > 0 };
      if (queued) {
        activeObserver.records.push(entry);
      } else {
        activeObserver.callback([entry]);
      }
    },
    changeTabVisibility(hidden) {
      document.hidden = hidden;
      document.dispatchEvent(new Event("visibilitychange"));
    },
    click() {
      button.dispatchEvent(new Event("click"));
    },
  };
}

test("promo impression needs one continuous visible second and is counted once", () => {
  const article = openArticle();
  article.intersect(0.49);
  article.advance(1200);
  article.intersect(0.5);
  article.advance(999);
  assert.deepEqual(article.goals(), []);
  article.intersect(0.49, { queued: true });
  article.advance(1);
  assert.deepEqual(article.goals(), []);
  article.intersect(0.7);
  article.advance(900);
  article.changeTabVisibility(true);
  article.advance(1500);
  assert.deepEqual(article.goals(), []);
  article.changeTabVisibility(false);
  article.intersect(0.5);
  article.advance(1000);
  article.intersect(0.7);
  article.advance(1100);
  assert.deepEqual(article.goals(), [[110564693, "reachGoal", "partner_promo_view"]]);
});

test("only the existing consented counter receives a native promo click", () => {
  const withoutConsent = openArticle({ consent: false });
  withoutConsent.click();
  withoutConsent.intersect(1);
  withoutConsent.advance(1200);
  assert.deepEqual(withoutConsent.goals(), []);
  assert.equal(withoutConsent.document.querySelectorAll("#yandex-metrika-loader").length, 0);

  const article = openArticle({ intersectionObserver: false });
  assert.equal(article.window.loadYandexMetrika(), false);
  assert.equal(article.document.querySelectorAll("#yandex-metrika-loader").length, 1);
  assert.equal(article.button.getAttribute("rel"), "sponsored noopener");
  article.click();
  assert.deepEqual(article.goals(), [[110564693, "reachGoal", "partner_promo_click"]]);
});

test("TGTrack loads once after the consented Metrika script", () => {
  const trackerSrc = "https://max.tgtrack.ru/API/landing_script/v1/?linkID=920162d98922a&type=ya&counterID=110564693";
  const selector = `script[src="${trackerSrc}"]`;
  assert.equal(openArticle({ consent: false }).document.querySelectorAll(selector).length, 0);
  const article = openArticle();
  const loader = article.document.querySelector("#yandex-metrika-loader");
  assert.equal(article.document.querySelectorAll(selector).length, 0);
  loader.dispatchEvent(new article.document.defaultView.Event("load"));
  assert.equal(article.document.querySelectorAll(selector).length, 1);
  assert.equal(article.document.querySelector(selector).defer, true);
  assert.equal(article.window.loadYandexMetrika(), false);
  loader.dispatchEvent(new article.document.defaultView.Event("load"));
  assert.equal(article.document.querySelectorAll(selector).length, 1);
});

test("ordinary case and collection preserve the static promo when rendered again", () => {
  const site = {};
  vm.runInNewContext(read("cases-data.js"), { window: site });
  const caseScript = read("case-page.js");

  for (const slug of ["advokat-krasnodar-yandex-direct", "geoservices-promotion"]) {
    const html = read(`cases/${slug}/index.html`);

    for (const source of [html, removePartnerPromo(html)]) {
      const { document } = parseHTML(source);
      const promo = document.querySelector("[data-partner-promo]");
      const window = { siteCases: site.siteCases, matchMedia: () => ({ matches: true }) };
      vm.runInNewContext(caseScript, { document, window });

      const author = document.querySelector("[data-case-root] .article-author");
      assert.ok(author, slug);
      assert.equal(document.querySelectorAll("[data-partner-promo]").length, Number(Boolean(promo)), slug);
      assert.equal(document.querySelector("[data-partner-promo]"), promo, slug);
      assert.equal(author.nextElementSibling, promo ?? document.querySelector(".related-cases"), slug);
    }
  }
});
