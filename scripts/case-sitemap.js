// Use the Article actually emitted by the generator, including its publication-date fallback.
function caseDates(pages) {
  const dates = new Map();
  for (const { slug, html } of pages) {
    const url = "https://naklikay.ru/cases/" + slug + "/";
    const items = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)]
      .flatMap((match) => {
        const data = JSON.parse(match[1]);
        return data["@graph"] || [data];
      }).filter((item) => item["@type"] === "Article");
    if (items.length !== 1 || items[0].url !== url || dates.has(url)) {
      throw new Error("Invalid or duplicate case URL: " + url);
    }
    const date = items[0].dateModified;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date) {
      throw new Error("Invalid case dateModified: " + slug);
    }
    dates.set(url, date);
  }
  return dates;
}

function syncCaseSitemap(xml, pages) {
  const dates = caseDates(pages);
  const seen = new Set();
  const newline = xml.includes("\r\n") ? "\r\n" : "\n";
  if (!/<urlset\b[^>]*>[\s\S]*<\/urlset>\s*$/.test(xml)) throw new Error("Invalid sitemap.xml");
  // Keep the existing XML layout and every unrelated entry byte-for-byte.
  const updated = xml.replace(/<url>[\s\S]*?<\/url>/g, (entry) => {
    const loc = entry.match(/<loc>\s*([^<]+?)\s*<\/loc>/);
    if (!loc || !dates.has(loc[1])) return entry;
    const url = loc[1];
    if (seen.has(url)) throw new Error("Duplicate sitemap URL: " + url);
    seen.add(url);
    const tag = "<lastmod>" + dates.get(url) + "</lastmod>";
    const tags = entry.match(/<lastmod>[^<]*<\/lastmod>|<lastmod\s*\/>/g) || [];
    if (tags.length > 1) throw new Error("Duplicate lastmod: " + url);
    if (tags.length) return entry.replace(tags[0], tag);
    return entry.replace(loc[0], loc[0] + (entry.includes("\n") ? newline + "    " : "") + tag);
  });
  const additions = [];
  for (const [url, date] of dates) {
    if (seen.has(url)) continue;
    additions.push("  <url>", "    <loc>" + url + "</loc>", "    <lastmod>" + date + "</lastmod>",
      "    <changefreq>monthly</changefreq>", "    <priority>0.8</priority>", "  </url>");
  }
  if (!additions.length) return updated;
  return updated.replace(/<\/urlset>(?=\s*$)/, additions.join(newline) + newline + "</urlset>");
}

module.exports = { syncCaseSitemap };
