const headScript = '<script src="/metricool-consent.js"></script>';
const preferencesLink = '<p style="text-align:center"><a href="/politique-confidentialite#cookies" onclick="return ouvrirGestionCookies()">Gérer mes cookies</a></p>';

export function ajouterMetricool(html, consentTemplate) {
  if (html.includes(headScript)) return html;
  if (!html.includes('id="cookieBanner"')) {
    const metricoolOnly = consentTemplate.replace(/var GA4_MEASUREMENT_ID = '[^']*';/, "var GA4_MEASUREMENT_ID = '';");
    html = html.replace(/<\/body>/i, preferencesLink + '\n' + metricoolOnly + '\n</body>');
  }
  return html
    .replace(/<\/head>/i, headScript + '\n</head>')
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
    .replace('function loadGA4() {', 'function loadGA4() {\n  window.demarrerMetricool();')
    .replace(/^( +)supprimerCookiesAnalytics\(\);$/gm, '$1window.arreterMetricool();\n$1supprimerCookiesAnalytics();');
}
