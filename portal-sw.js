/* DP12-FIX-P0 (2026-11-30): all 13 page bundles changed (H1 signedIn gates + M5) and were renamed to content-true hash names; SITE_CACHE / PU_CACHE bumped to fresh asset-versioning identities (tag = sha256 of the canonical rename map + pre-bump portal-sw + _headers, first 12 hex — the SMALL-ASSET-VERSIONING formula) so every pre-existing site-* and portal-* cache is deleted on activation and no stale bundle can survive. */
 
 
var PU_CACHE = 'portal-av-c08ace4094c3'; // PA2-PORTAL: bumped for the SEC-202 admin-cache allowlist + 1 h TTL — every pre-existing portal-* cache retires on activate.
var SITE_CACHE = 'site-av-c08ace4094c3'; // PA2-PORTAL: bumped in lockstep with PU_CACHE (shared content-derived tag).
var PORTAL_PATH = ''; // Fix SB-0 (F-041): learned at runtime from the portal document — never a literal in this public file (see the header note)
var PORTAL_META_CACHE = 'sw-meta-v1';
async function learnPortalPath(p) {
  if (!p || p.charAt(0) !== '/') return;
  PORTAL_PATH = p;
  try { var c = await caches.open(PORTAL_META_CACHE); await c.put('/__portal_path', new Response(p, { headers: { 'Content-Type': 'text/plain' } })); } catch (err) {}
}
async function portalPath() {
  if (PORTAL_PATH) return PORTAL_PATH;
  try { var c = await caches.open(PORTAL_META_CACHE); var r = await c.match('/__portal_path'); if (r) PORTAL_PATH = await r.text(); } catch (err) {}
  return PORTAL_PATH;
}
self.addEventListener('message', function (e) {
  var d = e.data || {};
  if (d.type === 'eh-portal-path') { try { e.waitUntil(learnPortalPath(String(d.path || ''))); } catch (err) {} }
});

self.addEventListener('install', function (e) { self.skipWaiting(); });
var SITE_MAX_ENTRIES = 400;
async function trimSiteCache(cache) { try { var ks = await cache.keys(); if (ks.length > SITE_MAX_ENTRIES) { for (var i = 0; i < ks.length - SITE_MAX_ENTRIES; i++) await cache.delete(ks[i]); } } catch (err) {} }
self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try { if (self.registration.navigationPreload) await self.registration.navigationPreload.enable(); } catch (err) {}
    try {
      var keys = await caches.keys();
      await Promise.all(keys.map(function (k) {
        if (k.indexOf('site-') === 0 && k !== SITE_CACHE) return caches.delete(k);
        if (k.indexOf('portal-') === 0 && k !== PU_CACHE) return caches.delete(k); 
      }));
    } catch (err) {}
    await self.clients.claim();
  })());
});

/* PA2-PORTAL (SEC-202): only an allowlist of low-sensitivity admin GETs
   (config/status-style boolean endpoints) may be cached. Every other
   /api/admin/ response — leads, contacts, calls, CRM, students, deals,
   and anything unlisted — is network-only: never written to and never
   served from Cache Storage. A cached entry older than ADMIN_TTL_MS is
   deleted, never served. */
var ADMIN_TTL_MS = 3600000;
var ADMIN_CACHEABLE = [
  /^\/api\/admin\/academy\/(b2|r2|stripe|tutor|video)-status$/,
  /^\/api\/admin\/academy\/security-flags$/,
  /^\/api\/admin\/media\/status$/,
  /^\/api\/admin\/mail\/status$/,
  /^\/api\/admin\/push\/status$/,
  /^\/api\/admin\/eb\/braindoor\/status$/,
  /^\/api\/admin\/brain\/status$/
];
function adminCacheable(pathname) { for (var i = 0; i < ADMIN_CACHEABLE.length; i++) if (ADMIN_CACHEABLE[i].test(pathname)) return true; return false; }

self.addEventListener('fetch', function (e) {
  var url;
  try { url = new URL(e.request.url); } catch (err) { return; }
  if (e.request.method !== 'GET') return; // network default
  if (!PORTAL_PATH) { try { portalPath(); } catch (err) {} } // Fix SB-0: warm the learned portal path
  var isPortalDoc = url.pathname === PORTAL_PATH;
  var isAsset = url.pathname === '/portal-manifest.8cddc16b.webmanifest' || url.pathname.indexOf('/portal-icon-') === 0;
  var isAdminGet = url.pathname.indexOf('/api/admin/') === 0;
  if (isPortalDoc) {
    
    // document — a cached shell renders instantly on repeat opens and the
    // network copy lands in the cache for the NEXT open; with no cache
    // entry, fall back to the network-first behaviour below. Admin GETs
    // keep network-first (next branch).
    e.respondWith((async function () {
      var pcache = await caches.open(PU_CACHE);
      var pHit = await pcache.match(e.request);
      if (pHit) {
        e.waitUntil((async function () {
          try {
            var nres = await fetch(e.request);
            if (nres && nres.ok) {
              var nh = new Headers(nres.headers);
              nh.set('x-pu-cached-at', String(Date.now()));
              var nstamped = new Response(await nres.blob(), { status: nres.status, statusText: nres.statusText, headers: nh });
              await pcache.put(e.request, nstamped);
            }
          } catch (err) {}
        })());
        return pHit;
      }
      try {
        var res = await fetch(e.request);
        if (res && res.ok) {
          try {
            var h = new Headers(res.headers);
            h.set('x-pu-cached-at', String(Date.now()));
            var stamped = new Response(await res.clone().blob(), { status: res.status, statusText: res.statusText, headers: h });
            await pcache.put(e.request, stamped);
          } catch (err) {}
        }
        return res;
      } catch (err) {
        var hit2 = await pcache.match(e.request);
        if (hit2) return hit2;
        throw err;
      }
    })());
    return;
  }
  if (isAsset || (isAdminGet && adminCacheable(url.pathname))) {
    e.respondWith((async function () {
      try {
        var res = await fetch(e.request);
        if (res && res.ok && isAdminGet) {
          try {
            var cache = await caches.open(PU_CACHE);
            var h = new Headers(res.headers);
            h.set('x-pu-cached-at', String(Date.now()));
            var stamped = new Response(await res.clone().blob(), { status: res.status, statusText: res.statusText, headers: h });
            await cache.put(e.request, stamped);
          } catch (err) {}
        }
        return res;
      } catch (err) {
        var cache2 = await caches.open(PU_CACHE);
        var hit = await cache2.match(e.request);
        if (hit) {
          var at = Number(hit.headers.get('x-pu-cached-at') || 0);
          if (at && (Date.now() - at) <= ADMIN_TTL_MS) return hit;
          try { await cache2.delete(e.request); } catch (err2) {}
        }
        throw err;
      }
    })());
    return;
  }
  // ---- site branch (public pages) ----
  if (url.origin !== self.location.origin) return; // cross-origin (advisor APIs, Turnstile): never intercepted
  if (url.pathname.indexOf('/api/') === 0) return; // API responses are never cached
  if (url.pathname.indexOf('/cdn-cgi/') === 0) return; 
  var isStatic = /\.(?:css|js|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|webmanifest)$/i.test(url.pathname);
  var isPage = e.request.mode === 'navigate' || url.pathname === '/' || /\.html$/i.test(url.pathname);
  if (isStatic) {
    var hashed = /\.[a-f0-9]{8}\.[^.]+$/i.test(url.pathname);
    e.respondWith((async function () {
      var scache = await caches.open(SITE_CACHE);
      var sHit = await scache.match(e.request);
      if (hashed) {
        if (sHit) return sHit;
        var sres = await fetch(e.request);
        if (sres && sres.ok) { try { e.waitUntil(scache.put(e.request, sres.clone()).then(function () { return trimSiteCache(scache); }).catch(function () {})); } catch (err) {} }
        return sres;
      }
      // unhashed static: stale-while-revalidate (never silently stale)
      var fres = fetch(e.request).then(async function (r) { if (r && r.ok) { try { await scache.put(e.request, r.clone()); await trimSiteCache(scache); } catch (err) {} } return r; }).catch(function () { return null; });
      if (sHit) { e.waitUntil(fres); return sHit; }
      var nr = await fres;
      if (nr) return nr;
      throw new Error('offline and uncached: ' + url.pathname);
    })());
    return;
  }
  if (isPage) {
    e.respondWith((async function () {
      var pcache = await caches.open(SITE_CACHE);
      try {
        var pres = null;
        try { if (e.preloadResponse) pres = await e.preloadResponse; } catch (err) {}
        if (!pres) pres = await fetch(e.request);
        if (pres && pres.ok) { try { await pcache.put(e.request, pres.clone()); await trimSiteCache(pcache); } catch (err) {} } // Fix-pass D2: trim on the page path too — pre-fix only the static branch trimmed, so navigation puts could grow SITE_CACHE past the bound unbounded
        return pres;
      } catch (err) {
        var phit = await pcache.match(e.request);
        if (phit) return phit;
        
        // NAVIGATION only — a failed subresource .html fetch must fail
        // as itself, never silently return the home page's markup.
        // Fix SB-3 (F-111): the fallback is language-aware — a /fa-…
        // navigation falls back to the cached FA home page, not the
        // English '/' (the old code served English to every language).
        if (e.request.mode === 'navigate') {
          var lm = /^\/(fa|hi|zh|es)-/.exec(url.pathname);
          if (lm) { var lh = await pcache.match('/' + lm[1] + '-index.html'); if (lh) return lh; }
          var home = await pcache.match('/');
          if (home) return home;
          var ih = await pcache.match('/index.html');
          if (ih) return ih;
        }
        throw err;
      }
    })());
    return;
  }
});

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) {}
  var opts = {
    body: d.body || '',
    icon: '/portal-icon-192.39a8f34b.png',
    badge: '/portal-icon-192.39a8f34b.png',
    data: { url: d.url || PORTAL_PATH, callId: (d.data && d.data.callId) || '' }
  };
  
  // payload's one-tap outcome actions where the platform
  // supports them. Chrome caps the VISIBLE actions at
  // Notification.maxActions (2 on desktop today); the payload
  // carries all three and the UA shows the first maxActions.
  // iOS web push exposes NO actions at all — the plain pop and
  // its portal deep link are the iPhone path.
  try {
    if (Array.isArray(d.actions) && d.actions.length) {
      var maxA = 2;
      try { if (self.Notification && Notification.maxActions > 0) maxA = Notification.maxActions; } catch (err) {}
      var acts = d.actions.slice(0, maxA).map(function (a) { return { action: String((a && a.action) || ''), title: String((a && (a.title || a.action)) || '') }; }).filter(function (a) { return !!a.action; });
      if (acts.length) opts.actions = acts;
    }
  } catch (err) {}
  e.waitUntil((async function () {
    if (!d.url && !PORTAL_PATH) { try { opts.data.url = (await portalPath()) || '/'; } catch (err) { opts.data.url = '/'; } }
    await self.registration.showNotification(d.title || 'Site Admin', opts);
  })());
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var data = e.notification.data || {};
  var target = data.url || PORTAL_PATH;
  
  // click files the outcome with the worker and does NOT open
  // the portal. The POST is authenticated by this device's own
  // push-subscription identity — subId = sha256(endpoint)[..24],
  // the same derivation the worker's subscribe route mints —
  // and the worker fails closed on anything else.
  if (e.action && data.callId) {
    e.waitUntil((async function () {
      try {
        var sub = await self.registration.pushManager.getSubscription();
        if (!sub || !sub.endpoint) return;
        var digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sub.endpoint));
        var subId = Array.from(new Uint8Array(digest)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('').slice(0, 24);
        await fetch('https://api.ehrealtybc.com/api/calls/outcome', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subId: subId, callId: data.callId, outcome: e.action })
        });
      } catch (err) {}
    })());
    return;
  }
  e.waitUntil((async function () { if (!target) { try { target = (await portalPath()) || '/'; } catch (err) { target = '/'; } } return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf('portal-') !== -1) { list[i].focus(); if ('navigate' in list[i]) list[i].navigate(target); return; }
    }
    return self.clients.openWindow(target);
  }); })());
});

 
