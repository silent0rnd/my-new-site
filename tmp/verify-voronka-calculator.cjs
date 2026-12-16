const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { parseHTML } = require("linkedom");

const page = process.argv[2] || "tmp/voronka-article.html";
const script = process.argv[3] || "tmp/voronka-funnel-calculator.js";
const { document, Event } = parseHTML(fs.readFileSync(page, "utf8"));
const root = document.querySelector("[data-funnel-calculator]");
const fields = [...root.querySelectorAll("input")];
const results = root.querySelector("[data-funnel-results]");
const errors = root.querySelector("[data-funnel-error]");
const text = (key) => results.querySelector(`[data-result="${key}"]`).textContent.replace(/\s/g, "");
const edit = (index, value) => {
  fields[index].value = value;
  fields[index].dispatchEvent(new Event("input", { bubbles: true }));
};
const reset = () => root.querySelector("button").dispatchEvent(new Event("click"));
const noRatio = "нерассчитывается";
assert.ok(root.hidden, "calculator is initially hidden for readers without JS");
vm.runInNewContext(fs.readFileSync(script, "utf8"), { document });
assert.equal(root.hidden, false);
assert.equal(results.hidden, false);
const expectedDefault = {
  registrations: "300", participants: "120", qualified: "30", buyers: "9",
  participantCost: "1250₽", qualifiedCost: "5000₽", buyerCost: "16667₽",
  revenue: "450000₽", roas: "300%", drr: "33,3%", profit: "60000₽",
};
assert.deepEqual(Object.fromEntries(Object.keys(expectedDefault).map((key) => [key, text(key)])), expectedDefault);

edit(2, "0");
assert.equal(text("registrations"), "300");
assert.equal(text("participants"), "0");
assert.equal(text("qualified"), "0");
assert.equal(text("buyers"), "0");
assert.equal(text("participantCost"), noRatio);
assert.equal(text("qualifiedCost"), noRatio);
assert.equal(text("buyerCost"), noRatio);
assert.equal(text("roas"), "0%");
assert.equal(text("drr"), noRatio);
assert.equal(text("profit"), "-210000₽");

reset();
edit(0, "0");
assert.equal(text("registrations"), "0");
assert.equal(text("buyers"), "0");
assert.equal(text("roas"), noRatio);
assert.equal(text("drr"), noRatio);
assert.equal(text("profit"), "-60000₽");

reset();
for (const [index, invalid] of [[1, "0"], [1, "-40"], [1, "abc"], [1, ""], [2, "101"], [3, "-1"], [5, "-1"], [7, "-1"]]) {
  edit(index, invalid);
  assert.equal(results.hidden, true);
  assert.equal(fields[index].getAttribute("aria-invalid"), "true");
  assert.ok(errors.textContent.includes(fields[index].previousElementSibling.textContent));
  reset();
}

edit(0, "150 000,5");
edit(1, "400");
edit(2, "45");
edit(3, "30");
edit(4, "35");
assert.equal(text("registrations"), "375");
assert.equal(text("participants"), "168,75");
assert.equal(text("qualified"), "50,63");
assert.equal(text("buyers"), "17,72");
assert.equal(text("revenue"), "885940₽");
assert.equal(text("profit"), "321564₽");
edit(6, "-30000");
assert.equal(text("profit"), "-741565₽");

reset();
assert.deepEqual(Object.fromEntries(Object.keys(expectedDefault).map((key) => [key, text(key)])), expectedDefault);
assert.equal(errors.textContent, "");
console.log("Calculator verified for defaults, reset, zero budget and conversions, invalid values, fractions and negative margin.");
