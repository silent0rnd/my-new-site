const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { createHash } = require("node:crypto");
const { parseHTML } = require("linkedom");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const data = { window: {} };
vm.runInNewContext(read("cases-data.js"), data);
const cases = Array.from(data.window.siteCases);
const page = (item) => "cases/" + item.slug + "/index.html";
const version = (file) => file + "?v=" + createHash("sha256").update(read(file)).digest("hex").slice(0, 12);
assert.ok(read("index.html").includes(version("cases-data.js")), "Stale homepage case data");
const assets = ["case-page.js", "script.js", "styles.css"].map(version);
let links = 0;
let galleries = 0;
let images = 0;

for (const item of cases) {
  const { document } = parseHTML(read(page(item)));
  const detail = document.querySelector("[data-case-root]");
  assert.equal(document.querySelectorAll(".case-shell > .messenger-links a").length, 2);
  for (const asset of assets) assert.ok(document.head.innerHTML.includes(asset), item.slug + ": stale " + asset);
  assert.ok(!document.querySelector('script[src*="cases-data.js"]'), item.slug);
  assert.equal(document.querySelectorAll('script[src*="case-page.js"]').length, 1, item.slug);
  assert.equal(detail.querySelector("h1").textContent, item.h1Title || item.title);
  assert.equal(detail.querySelectorAll("[data-author-card]").length, 1);
  assert.ok(detail.querySelector(".article-author__page--contact"));
  const expected = cases.filter((c) => c.slug !== item.slug && c.category === (item.relatedCategory || item.category));
  const cards = Array.from(detail.querySelectorAll(".related-card"));
  assert.equal(detail.querySelector(".related-cases").hasAttribute("hidden"), !expected.length, item.slug);
  assert.deepEqual(cards.map((card) => [
    card.getAttribute("href"), card.querySelector(".related-card__title").textContent,
    card.querySelector(".related-card__result").textContent, card.querySelector(".related-card__channel").textContent,
  ]), expected.map((c) => ["../" + c.slug + "/", c.title, c.shortResult, c.channel]), item.slug);
  links += cards.length;
  const groups = Array.from(item.projects || [item]).filter((p) => p.images?.length);
  const panels = Array.from(detail.querySelectorAll(".case-gallery"));
  assert.equal(panels.length, groups.length, item.slug);
  if (groups.length) assert.equal(detail.querySelectorAll(".case-lightbox").length, 1);
  for (const [i, panel] of panels.entries()) {
    const buttons = Array.from(panel.querySelectorAll(".case-gallery__button"));
    assert.equal(buttons.length, groups[i].images.length, item.slug);
    assert.equal(panel.querySelectorAll(".case-gallery__dot").length, buttons.length);
    for (const [j, button] of buttons.entries()) {
      const source = groups[i].images[j];
      const img = button.querySelector("img");
      assert.equal(button.dataset.lightboxIndex, String(j));
      assert.equal(button.getAttribute("aria-current"), String(j === 0));
      assert.equal(button.dataset.caption, source.caption || source.alt || "Скриншот " + (j + 1));
      assert.equal(img.getAttribute("src"), source.src.startsWith("assets/") ? "../../" + source.src : source.src);
      assert.ok(fs.existsSync(path.resolve(root, source.src.replace(/^\//, ""))), source.src);
    }
    galleries++;
    images += buttons.length;
  }
}
console.log({ cases: cases.length, links, galleries, images });
