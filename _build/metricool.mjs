const legacyHeadScript = '<script src="/metricool-consent.js"></script>';
const headScript = '<script src="/metricool-consent.js" defer></script>';

const compactCookieStyles = `<style id="compact-cookie-banner">
@media (max-width:600px) {
  #cookieBanner {padding:8px 4vw calc(8px + env(safe-area-inset-bottom)) !important}
  #cookieBanner > div {gap:4px !important}
  #cookieBanner p {line-height:1.35 !important;margin:0 !important}
  #cookieBanner[data-choice="pending"] #consentStatutTexte {display:none}
  #cookieBanner button {min-height:44px}
}
</style>`;
const preferencesLink = '<p style="text-align:center"><a href="/politique-confidentialite#cookies" onclick="return ouvrirGestionCookies()">Gérer mes cookies</a></p>';

// The deferred script can finish loading after the inline consent widget.
const metricoolStart = `  if (window.demarrerMetricool) {
    window.demarrerMetricool();
  } else {
    document.addEventListener('DOMContentLoaded', function () {
      if (lireConsentement()?.choice === 'accepted') window.demarrerMetricool?.();
    }, { once: true });
  }`;
const consentStatus = `function majInterfaceConsentement() {
  var panneau = document.getElementById('cookieBanner');
  if (panneau) panneau.dataset.choice = lireConsentement()?.choice || 'pending';`;

export function ajouterMetricool(html, consentTemplate) {
  if (html.includes(headScript)) return html;
  const alreadyConfigured = html.includes(legacyHeadScript);
  html = html.replace(legacyHeadScript, '');
  const addConsentAssets = source => source.replace(
    /<\/head>/i, compactCookieStyles + '\n' + headScript + '\n</head>',
  );
  if (alreadyConfigured) {
    return addConsentAssets(html)
      .replace('  window.demarrerMetricool();', metricoolStart)
      .replaceAll('window.arreterMetricool();', 'window.arreterMetricool?.();')
      .replace('function majInterfaceConsentement() {', consentStatus);
  }
  if (!html.includes('id="cookieBanner"')) {
    const metricoolOnly = consentTemplate.replace(/var GA4_MEASUREMENT_ID = '[^']*';/, "var GA4_MEASUREMENT_ID = '';");
    html = html.replace(/<\/body>/i, preferencesLink + '\n' + metricoolOnly + '\n</body>');
  }
  return addConsentAssets(html)
    .replace('function majInterfaceConsentement() {', consentStatus)
    .replace(
      "Ce site utilise Google Analytics 4, un outil de mesure d'audience, uniquement si vous l'acceptez. Vos coordonnées personnelles ne sont jamais transmises à cet outil.",
      "Ce site utilise Google Analytics 4 et Metricool pour mesurer son audience, uniquement si vous l’acceptez.",
    )
    .replace(
      /^(\s*var data = JSON\.parse\(brut\);)$/m,
      "$1\n    if (data && data.choice === 'accepted' && data.version !== 2) return null;",
    )
    .replace('var data = { choice: choice,', 'var data = { version: 2, choice: choice,')
    .replace(/  if \(!GA4_MEASUREMENT_ID\) \{\n    elStatut[\s\S]*?  \} else if \(data/, '  if (data')
    .replace('else if (!data && GA4_MEASUREMENT_ID)', 'else if (!data)')
    .replace('function loadGA4() {', 'function loadGA4() {\n' + metricoolStart)
    .replace(/^( +)supprimerCookiesAnalytics\(\);$/gm, '$1window.arreterMetricool?.();\n$1supprimerCookiesAnalytics();');
}
