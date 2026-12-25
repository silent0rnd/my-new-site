const person = {
  "@type": "Person",
  "@id": "https://naklikay.ru/#maxim-miroshnikov",
  name: "Максим Мирошников",
  url: "https://naklikay.ru/",
};

function articleFields(canonical) {
  return {
    inLanguage: "ru-RU",
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    author: { ...person, jobTitle: "Специалист по платному трафику и Яндекс Директу" },
    publisher: { ...person },
  };
}

function normalizeArticleSchema(html, canonical) {
  let count = 0;
  const updated = html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/gi,
    (original, open, json, close) => {
      const data = JSON.parse(json);
      let changed = false;
      for (const item of data["@graph"] || [data]) {
        if (!["Article", "BlogPosting"].includes(item["@type"])) continue;
        if (item.url !== canonical) throw new Error(`JSON-LD URL mismatch: ${canonical}`);
        count++;
        const before = JSON.stringify(item);
        Object.assign(item, articleFields(canonical));
        if (before !== JSON.stringify(item)) changed = true;
      }
      if (!changed) return original;
      return open + JSON.stringify(data).replace(/</g, "\\u003c") + close;
    });
  if (count !== 1) throw new Error(`Expected one article schema for ${canonical}, found ${count}`);
  return updated;
}

module.exports = { articleFields, normalizeArticleSchema };
