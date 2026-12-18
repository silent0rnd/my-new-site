const assert = require("node:assert/strict");
const { marked } = require("marked");
const { parseHTML } = require("linkedom");

const forbidden = /[\u2011\u2013\u2014\u2190-\u2199`]|(?:<[-=]+|[-=]+>)/u;

function typography(value) {
  return String(value).replace(/[\u2011\u2013\u2014]/g, "-")
    .replace(/(?<!\d)([1-9])[ \u00a0\u202f](\d{3})(?![ \u00a0\u202f]\d{3})(?!\d)/g, "$1$2")
    .replace(/(?<!\d)\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?!\d)/g, (number) => number.replace(/[ \u202f]/g, "\u00a0"))
    .replace(/(?<![\d.,])\d{5,}(?!\d)/g, (number, offset, source) => {
      if (/[+№]\s*$|(?:ИНН|ОГРНИП|индекс)\s*$/i.test(source.slice(Math.max(0, offset - 16), offset)) || [12, 15].includes(number.length)) return number;
      return number.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
    }).replace(/(\d) (?=₽)/g, "$1\u00a0");
}

function norm(value) {
  return String(value).replace(/\s+/gu, " ").trim();
}

function fragment(html) {
  const { document } = parseHTML(`<main id="package-content">${html}</main>`);
  return document.querySelector("main");
}

function renderMarkdown(body, canonical) {
  const tokens = marked.lexer(body, { gfm: true });
  marked.walkTokens(tokens, (token) => {
    if (token.type === "html" && !/^\s*<\/?(?:br|sup|sub)\s*\/?>\s*$/i.test(token.raw)) {
      throw new Error("В ARTICLE-BODY найден HTML вне поддерживаемой разметки. Нужна адресная вёрстка этого фрагмента.");
    }
    if (token.type === "table") {
      const count = (line) => line.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "").split(/(?<!\\)\|/).length;
      for (const line of token.raw.trim().split(/\r?\n/)) {
        assert.equal(count(line), token.header.length, "Несовпадение числа ячеек исходной Markdown-таблицы");
      }
    }
  });
  const content = fragment(marked.parser(tokens, { gfm: true }));
  assert.equal(content.firstElementChild?.tagName, "H1", "ARTICLE-BODY должен начинаться с H1");
  assert.equal(content.querySelectorAll("h1").length, 1, "Нужен ровно один H1");
  assert.equal(content.querySelectorAll("h4,h5,h6,input,iframe,script,style").length, 0, "Неподдерживаемый элемент Markdown");
  const visit = (node) => {
    if (node.nodeType === 3) {
      // Code examples retain their literal contents.
      if (!node.parentElement?.closest("code,pre")) node.data = typography(node.data);
    } else {
      // Entities can arrive as separate adjacent text nodes in the parser.
      for (const child of [...node.childNodes]) {
        if (child.nodeType === 3 && child.previousSibling?.nodeType === 3) {
          child.previousSibling.data += child.data;
          child.remove();
        }
      }
      for (const child of node.childNodes) visit(child);
    }
  };
  visit(content);
  for (const a of content.querySelectorAll("a")) {
    const href = a.getAttribute("href");
    const url = new URL(href, canonical);
    if (!["http:", "https:"].includes(url.protocol) || url.hostname !== "naklikay.ru") {
      a.replaceWith(...a.childNodes);
    } else {
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
    }
  }
  for (const table of content.querySelectorAll("table")) {
    const headers = [...table.querySelectorAll("thead th")];
    assert.ok(headers.length, "Таблица без заголовков");
    headers.forEach((th) => th.setAttribute("scope", "col"));
    for (const row of table.querySelectorAll("tbody tr")) {
      const cells = [...row.children];
      assert.equal(cells.length, headers.length, "Несовпадение числа ячеек таблицы");
      cells.forEach((td, i) => td.setAttribute("data-label", norm(headers[i].textContent)));
    }
    table.className = "article-table";
    const wrapper = content.ownerDocument.createElement("div");
    wrapper.className = "article-table-wrap";
    table.replaceWith(wrapper);
    wrapper.appendChild(table);
  }
  assert.ok(!forbidden.test(content.textContent), "В статье остались запрещённые тире, стрелки или обратные кавычки");
  return content;
}

// Text, nested structure, table cells, and link destinations form the content contract.
function signature(element) {
  if (element.nodeType === 3) return norm(element.data) ? { text: norm(element.data) } : null;
  if (element.nodeType !== 1) return null;
  if (element.matches("figure.article-figure")) {
    const image = element.querySelector("img");
    return { tag: "FIGURE", src: image.getAttribute("src"), alt: norm(image.getAttribute("alt")), caption: norm(element.querySelector("figcaption").textContent) };
  }
  const children = [];
  let text = "";
  function flush() {
    if (norm(text)) children.push({ text: norm(text) });
    text = "";
  }
  for (const child of element.childNodes) {
    if (child.nodeType === 3) text += child.data;
    else {
      flush();
      const value = signature(child);
      if (value) children.push(value);
    }
  }
  flush();
  const value = { tag: element.tagName, children };
  if (element.tagName === "A") value.href = element.getAttribute("href");
  if (element.tagName === "OL" && element.hasAttribute("start")) value.start = element.getAttribute("start");
  return value;
}

function bodySignature(elements) {
  return [...elements].filter((e) => !e.matches(".article-meta, .article-breadcrumbs, .article-toc, .legal-kicker, [data-article-updated]")).map(signature);
}

function html(element) {
  return element.outerHTML.replaceAll("\u00a0", "&nbsp;").replaceAll("&#160;", "&nbsp;");
}

module.exports = { typography, norm, fragment, renderMarkdown, signature, bodySignature, html, forbidden };
