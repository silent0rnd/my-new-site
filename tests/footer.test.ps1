$ErrorActionPreference = "Stop"

function Assert-Contains {
  param(
    [string]$Content,
    [string]$Needle,
    [string]$Message
  )

  if (-not $Content.Contains($Needle)) {
    throw $Message
  }
}

function Assert-NotContains {
  param(
    [string]$Content,
    [string]$Needle,
    [string]$Message
  )

  if ($Content.Contains($Needle)) {
    throw $Message
  }
}

$root = Split-Path -Parent $PSScriptRoot
$index = Get-Content -Raw -Encoding UTF8 (Join-Path $root "index.html")
$cookiePolicy = Get-Content -Raw -Encoding UTF8 (Join-Path $root "cookie-policy/index.html")
$personalDataConsent = Get-Content -Raw -Encoding UTF8 (Join-Path $root "personal-data-consent/index.html")
$styles = Get-Content -Raw -Encoding UTF8 (Join-Path $root "styles.css")
$script = Get-Content -Raw -Encoding UTF8 (Join-Path $root "script.js")
$signature = Get-Content -Raw -Encoding UTF8 (Join-Path $root "images/signature/maxim-signature.svg")
$signatureAnimation = Join-Path $root "images/signature/maxim-signature-writing.webp"

Assert-Contains $index '<footer class="site-footer site-footer--contacts" id="contacts">' "Footer must be final contacts block with #contacts"
Assert-Contains $index 'href="mailto:direct@miroshnikov-maxim.ru"' "Footer missing mailto link"
Assert-Contains $index 'href="tel:+79604457203"' "Footer missing tel link"
Assert-Contains $index 'https://t.me/miroshnikov_maxim' "Footer missing Telegram link"
Assert-Contains $index '>Telegram: @miroshnikov_maxim</a>' "Footer Telegram link text is wrong"
Assert-NotContains $index '>telegram: @miroshnikov_maxim</a>' "Footer old Telegram link text must be removed"
Assert-Contains $index 'https://max.ru/u/f9LHodD0cOIgA7Bv0YjmbdPunU2SNMxoBHXbc-v6QicEIYa6pEGXQlYaqtE' "Footer missing Max link"
Assert-Contains $index '>MAX:' "Footer Max link text is wrong"
Assert-NotContains $index '>max:' "Footer old Max link text must be removed"
Assert-Contains $index 'site-footer__channels' "Footer missing channels section"
Assert-Contains $index 'https://max.ru/channel_miroshnikov_maxim' "Footer missing MAX channel link"
Assert-Contains $index 'https://t.me/kot_baun_pro' "Footer missing Telegram channel link"
Assert-Contains $index 'https://www.youtube.com/channel/UC50PdHuEt3ttl-0f5VoJfdg' "Footer missing YouTube channel link"
Assert-Contains $index 'https://rutube.ru/channel/30401918' "Footer missing RuTube channel link"
Assert-Contains $index 'site-footer__channel-icon' "Footer channel icons are missing"
Assert-NotContains $index 'site-footer__channel-arrow' "Footer channel links must not have arrows"

$channelLinkCount = [regex]::Matches($index, 'class="site-footer__channel-link"').Count
if ($channelLinkCount -ne 4) {
  throw "Footer must contain exactly four channel links"
}
Assert-Contains $index 'site-footer__lead-highlight' "Footer lead first word must be wrapped for underline"
Assert-Contains $index 'images/signature/maxim-signature.svg' "Footer missing signature image path"
Assert-Contains $index 'site-footer__signature-caption' "Footer missing signature caption element"
Assert-Contains $index 'window.localStorage.getItem("footerSignaturePlayed") !== "true"' "Homepage must check whether the signature animation has already played"
Assert-Contains $index 'document.documentElement.classList.add("is-signature-pending")' "New visitor signature must be hidden before deferred scripts run"
Assert-Contains $cookiePolicy 'window.localStorage.getItem("footerSignaturePlayed") !== "true"' "Cookie policy must skip the early hidden state for returning visitors"
Assert-Contains $personalDataConsent 'window.localStorage.getItem("footerSignaturePlayed") !== "true"' "Personal data consent must skip the early hidden state for returning visitors"
Assert-Contains $index '"is-signature-pending"' "Early signature fallback class is missing"
Assert-Contains $index 'https://naklikay.ru/personal-data-consent/' "Footer missing absolute personal-data legal link"
Assert-Contains $index 'https://naklikay.ru/cookie-policy/' "Footer missing absolute cookie legal link"
Assert-Contains $index '>Cookie</a>' "Footer cookie link text must be Cookie"
Assert-NotContains $index 'Cookie Policy' "Footer cookie link text must not be Cookie Policy"

Assert-Contains $styles '.site-footer--contacts' "Styles missing contact footer modifier"
Assert-Contains $styles 'min-height: 72svh;' "Footer missing stable desktop height"
Assert-Contains $styles '.site-footer--contacts .site-footer__inner' "Footer missing contacts inner block"
Assert-Contains $styles 'padding-left: 104px;' "Footer must share reviews left axis"
Assert-Contains $styles 'prefers-reduced-motion' "Footer missing reduced-motion override"
Assert-Contains $styles '@media (hover: hover) and (pointer: fine)' "Footer missing desktop-only hover"
Assert-Contains $styles '--footer-signature-x' "Footer signature must support cursor-based x movement"
Assert-Contains $styles '--footer-signature-y' "Footer signature must support cursor-based y movement"
Assert-Contains $styles '--footer-signature-rotate' "Footer signature must support cursor-based rotation"
Assert-Contains $styles '.site-footer__lead-highlight' "Footer lead highlight style is missing"
Assert-Contains $styles '.site-footer__channels-grid' "Footer channels grid style is missing"
Assert-Contains $styles 'grid-template-columns: repeat(2, minmax(0, 1fr));' "Footer channels must use two desktop columns"
Assert-Contains $styles 'grid-template-columns: 1fr;' "Footer channels must use one mobile column"
Assert-Contains $styles 'min-height: 48px;' "Footer channel links must have accessible touch targets"

Assert-Contains $script 'moveFooterSignature' "Footer signature missing cursor move handler"
Assert-Contains $script 'pointermove' "Footer signature missing pointermove listener"
Assert-Contains $script 'pointerleave' "Footer signature missing pointerleave listener"
Assert-Contains $script 'initFooterSignatureReveal' "Footer signature reveal initializer is missing"
Assert-Contains $script 'is-signature-writing' "Footer signature reveal class is missing"
Assert-Contains $script 'getFooterSignatureAnimationSource' "Footer signature must use the prepared source animation"
Assert-Contains $script 'maxim-signature-writing.webp' "Footer signature must use the prepared WebP animation"
Assert-Contains $script 'animationPreload' "Footer signature must preload its animation before playback"
Assert-Contains $script 'FOOTER_SIGNATURE_DRAW_DURATION_MS = 1400' "Footer signature must draw for 1.4 seconds"
Assert-Contains $script 'FOOTER_SIGNATURE_PLAYED_KEY = "footerSignaturePlayed"' "Footer signature must use its own persistent playback key"
Assert-Contains $script 'readFooterSignaturePlayed' "Footer signature playback state reader is missing"
Assert-Contains $script 'saveFooterSignaturePlayed' "Footer signature playback state writer is missing"
Assert-Contains $script 'signaturePlayed !== false' "Returning visitors and unavailable storage must receive the static signature"
Assert-Contains $script 'saveFooterSignaturePlayed();' "Footer signature must save playback only when drawing starts"
Assert-Contains $script 'threshold: 0.2' "Footer signature reveal must start after entering the viewport"
Assert-Contains $script 'prefersReducedMotion.matches' "Footer signature reveal must respect reduced motion"
Assert-Contains $script 'is-signature-idle' "Footer signature must stay hidden until it starts drawing"
Assert-Contains $styles '.site-footer__signature.is-signature-idle .site-footer__signature-image' "Hidden state for the signature is missing in styles"
Assert-Contains $styles '.is-signature-pending .site-footer__signature-image' "Early hidden state for the signature is missing in styles"
Assert-Contains $script 'signaturePendingRoot.classList.remove("is-signature-pending")' "Signature reveal must clear the early hidden state"
Assert-Contains $styles 'aspect-ratio: 1120 / 747' "Footer signature must reserve its space to avoid layout jump"
Assert-Contains $script 'siteFooterLeadHighlight' "Footer lead underline script is missing"
Assert-Contains $script 'footerLeadUnderlineObserver' "Footer lead underline observer is missing"

Assert-NotContains $index 'site-footer__spacer' "Footer text block must not be shifted by spacer column"
Assert-NotContains $styles 'grid-template-columns: minmax(0, 1fr) minmax(320px, 620px);' "Footer main must not use right-shift two-column layout"

if ($signature.Contains('fill="#FDFDFD"')) {
  throw "Signature SVG still has white background fill"
}

if (-not $signature.Contains("<svg")) {
  throw "Signature file must be a browser-readable SVG"
}

if (-not (Test-Path $signatureAnimation)) {
  throw "Prepared signature animation is missing"
}

& python (Join-Path $PSScriptRoot "signature-animation.test.py") $signatureAnimation
if ($LASTEXITCODE -ne 0) {
  throw "Signature animation regression checks failed"
}

Write-Host "footer checks passed"
