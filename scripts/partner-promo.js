const partnerPromoEnabled = true;
const partnerPromoAssetVersion = "20261216-partner-promo";
const erid = "MvGzQC9JbZnS6fV7FX2kfMjb";
const partnerUrl = "https://business.yandex.ru/distra?partnerNameRef=of_naklikayru&amp;promocodes=PERK-E2B5-4D60-BDBE&amp;erid=" + erid;

function renderPartnerPromo(lineBreak = "\n") {
  if (!partnerPromoEnabled) return "";

  return `
<!-- partner-promo:start -->
<aside class="partner-promo" data-partner-promo aria-labelledby="partner-promo-title">
  <div class="partner-promo__offer">
    <div class="partner-promo__copy">
      <p class="partner-promo__title" id="partner-promo-title">Бонусы на рекламу в Яндексе</p>
      <p class="partner-promo__description">Воспользуйтесь моим персональным партнёрским промокодом и получите бонусы на запуск рекламы в Яндекс Директе или Яндекс Бизнесе.</p>
    </div>
    <a class="partner-promo__button article-author__toggle article-author__fabric-tab" href="${partnerUrl}" target="_blank" rel="sponsored noopener"><span class="article-author__toggle-text">Забрать бонусы</span></a>
  </div>
  <p class="partner-promo__terms">Для новых рекламодателей. Действуют условия акции.</p>
  <p class="partner-promo__disclosure">Реклама. ООО «Яндекс», ИНН 7736207543. <span>erid: ${erid}</span></p>
</aside>
<!-- partner-promo:end -->`.replace(/\n/g, lineBreak);
}

function removePartnerPromo(html) {
  return html.replace(/\r?\n[ \t]*<!-- partner-promo:start -->[\s\S]*?<!-- partner-promo:end -->/g, "");
}

module.exports = { partnerPromoAssetVersion, renderPartnerPromo, removePartnerPromo };
