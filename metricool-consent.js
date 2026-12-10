(function () {
  'use strict';

  let loaded = false;
  window.demarrerMetricool = function () {
    if (loaded) return;
    loaded = true;
    function loadScript(a){var b=document.getElementsByTagName("head")[0],c=document.createElement("script");c.type="text/javascript",c.src="https://tracker.metricool.com/resources/be.js",c.onreadystatechange=a,c.onload=a,b.appendChild(c)}loadScript(function(){beTracker.t({hash:"88692f8522d29d74281ad100dcf29c8f"})});
  };

  window.arreterMetricool = function () {
    if (!loaded) return;
    const script = document.querySelector('script[src="https://tracker.metricool.com/resources/be.js"]');
    if (!script) return;
    if (!window.beTracker) {
      script.remove();
      loaded = false;
    }
    script.onload = null;
    script.onreadystatechange = null;
  };
})();
