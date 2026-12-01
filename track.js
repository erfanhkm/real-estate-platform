/* EH Realty first-party traffic beacon (PORTAL-ANALYTICS, 2026-11-30).
   No cookies, no fingerprinting, no third-party requests: one beacon
   to our own worker per page load (Academy) plus one session-entry
   source record per visit, so the owner can see where visits come
   from. Pageviews on the main site are already counted by the page
   bundles; this file adds only the source record there. */
(function () {
  try {
    if (navigator.webdriver) return;
    var host = location.hostname || '';
    var isAcademy = host === 'academy.ehrealtybc.com';
    var isSite = host === 'ehrealtybc.com' || host === 'www.ehrealtybc.com';
    if (!isAcademy && !isSite) return;
    var ENDPOINT = isAcademy
      ? 'https://advisor-academy.erfanbcrealestate.workers.dev/api/track'
      : 'https://api.ehrealtybc.com/api/track';
    function send(obj) {
      try {
        var body = JSON.stringify(obj);
        if (navigator.sendBeacon) {
          navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'text/plain' }));
        } else if (window.fetch) {
          fetch(ENDPOINT, { method: 'POST', body: body, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(function () {});
        }
      } catch (e) {}
    }
    if (isAcademy) {
      send({ type: 'pageview', page: location.pathname || '/', lang: (document.documentElement.lang || 'en').slice(0, 5) });
    }
    /* Session-entry source: captured once per session from the
       LANDING page's referrer + UTM params; a later URL carrying a
       fresh utm_source re-attributes the session. */
    var KEY = 'eh_src';
    var stored = null;
    try { stored = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
    var qs = new URLSearchParams(location.search || '');
    var utm = {
      s: (qs.get('utm_source') || '').slice(0, 60),
      m: (qs.get('utm_medium') || '').slice(0, 60),
      c: (qs.get('utm_campaign') || '').slice(0, 60)
    };
    if (!stored || (utm.s && stored.u !== utm.s)) {
      var refHost = '';
      try { if (document.referrer) refHost = new URL(document.referrer).hostname; } catch (e) {}
      /* Same-property referrers are navigation, not a source (QC N3:
         apex <-> www counts too). The SIBLING property stays a
         referral — cross-promo between the two sites is real signal. */
      var ownHosts = isAcademy ? ['academy.ehrealtybc.com'] : ['ehrealtybc.com', 'www.ehrealtybc.com'];
      if (ownHosts.indexOf(refHost) >= 0) refHost = '';
      stored = { r: refHost, u: utm.s, m: utm.m, c: utm.c };
      try { sessionStorage.setItem(KEY, JSON.stringify(stored)); } catch (e) {}
      send({ type: 'source', ref: stored.r, utm_source: stored.u, utm_medium: stored.m, utm_campaign: stored.c });
    }
  } catch (e) {}
})();
