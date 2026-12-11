/* DP12-FIX-P0 (2026-11-30): all 13 page bundles changed (H1 signedIn gates + M5) and were renamed to content-true hash names; SITE_CACHE / PU_CACHE bumped to fresh asset-versioning identities (cache tags: since PA2-PORTAL the tag is the first 12 hex of sha256 of the whole portal HTML — the formula the PU_CACHE line below and build-stamps use; the rename-map formula named in this note's original DP12 text is superseded — do NOT re-derive the tag from it) so every pre-existing site-* and portal-* cache is deleted on activation and no stale bundle can survive. */
 
 
var PU_CACHE = 'portal-av-d7534624fdeb'; // JOINT LIVE-06+06b gate fold, portal composition on head14 (2026-12-11): bumped for the joint section-7.1 portal change (LIVE-06 sdcDealNotApplied helper + dfSave applied:false branch + LIVE-06b past-client applied:false check, honest not-confirmed copy; the gatefold sdcPatchBuild toast is superseded by GW-14's landed settle handling) (supersedes the previous bump) -- tag = first 12 hex of sha256(build portal), PA2-PORTAL convention; every pre-existing portal-* cache retires on activate.
var SITE_CACHE = 'site-av-d7534624fdeb'; // bumped in lockstep with PU_CACHE (shared content-derived tag).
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
var PORTAL_DOC_TTL_MS = 900000; // P1 A-01: a cached portal document older than 15 min is network-first, not stale-while-revalidate; it remains only as the offline fallback.
var PORTAL_OFFLINE_MAX_MS = 86400000; // P2 RD-09: the OFFLINE document fallback is age-capped at 24 h — older shells are never served.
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
/* P1 A-11: admin-status cache entries are keyed by a short hash of the
   Authorization header, so a different token never reads another
   token's cached status. Assets keep the plain request key. */
async function adminCacheKey(req) {
  var a = ''; try { a = req.headers.get('Authorization') || ''; } catch (err) {}
  if (!a) return req;
  try {
    var dg = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(a));
    var hx = Array.from(new Uint8Array(dg)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('').slice(0, 16);
    return new Request(req.url + (req.url.indexOf('?') >= 0 ? '&' : '?') + '__auth=' + hx, { method: 'GET' });
  } catch (err) { return null; } // P2 RD-09: NO unkeyed fallback — if the auth hash cannot be computed, the status response is not cached at all (an unkeyed entry could be served to a different token)
}

self.addEventListener('fetch', function (e) {
  var url;
  try { url = new URL(e.request.url); } catch (err) { return; }
  if (e.request.method !== 'GET') return; // network default
  if (!PORTAL_PATH) { try { portalPath(); } catch (err) {} } // Fix SB-0: warm the learned portal path
  var isPortalDoc = url.pathname === PORTAL_PATH;
  // P2 RD-08 + P2-fix D-1: the portal-document exclusion must NOT depend on
  // the learned path (empty on a cold first-ever visit — the R1 guard only
  // bit from the second visit). A portal DOCUMENT path is recognised
  // unconditionally, routed to the portal branch (PU_CACHE only, never
  // SITE_CACHE) and learned immediately. ONLY the document qualifies: the
  // slug segment excludes dots ([^\/\.]+), so the only matching shapes are
  // /portal-<slug> and /portal-<slug>.html — /portal-sw.js,
  // /portal-icon-*.png and /portal-manifest.*.webmanifest can NOT match
  // (the pre-fix [^\/]+ consumed their dots and corrupted PORTAL_PATH).
  // Belt and braces: the match is also gated on a navigation request —
  // real document loads are always navigations, so a subresource fetch of
  // even a document-shaped URL can neither learn nor route as the document.
  var isPortalLike = e.request.mode === 'navigate' && /^\/portal-[^\/\.]+(?:\.html)?$/.test(url.pathname);
  if (isPortalLike && !isPortalDoc) { isPortalDoc = true; PORTAL_PATH = url.pathname; try { learnPortalPath(url.pathname); } catch (err) {} }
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
      var pAt = pHit ? Number(pHit.headers.get('x-pu-cached-at') || 0) : 0;
      if (pHit && pAt && (Date.now() - pAt) <= PORTAL_DOC_TTL_MS) {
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
        if (hit2) {
          var hAt = Number(hit2.headers.get('x-pu-cached-at') || 0);
          if (hAt && (Date.now() - hAt) <= PORTAL_OFFLINE_MAX_MS) return hit2; // P2 RD-09: within the 24 h cap
          return new Response('<!doctype html><meta charset="utf-8"><title>Offline</title><body style="font-family:system-ui;background:#0B0B0B;color:#F5F1E8;padding:24px"><h1>You are offline</h1><p>The saved copy of this page is over 24 hours old, so it was not shown. Reconnect and reload to get the current portal.</p></body>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }
        throw err;
      }
    })());
    return;
  }
  if (isAsset || (isAdminGet && adminCacheable(url.pathname))) {
    e.respondWith((async function () {
      var akey = isAdminGet ? await adminCacheKey(e.request) : e.request;
      if (isAdminGet && !akey) return fetch(e.request); // P2 RD-09: unkeyable — network-only, never cached
      try {
        var res = await fetch(e.request);
        if (res && res.ok) { // R3-P-06: assets (portal manifest + icons) are cached too — previously this put was gated on isAdminGet, so manifest/icons were fetched and dropped on every cold load and failed outright offline
          try {
            var cache = await caches.open(PU_CACHE);
            var h = new Headers(res.headers);
            h.set('x-pu-cached-at', String(Date.now()));
            var stamped = new Response(await res.clone().blob(), { status: res.status, statusText: res.statusText, headers: h });
            await cache.put(akey, stamped);
          } catch (err) {}
        }
        return res;
      } catch (err) {
        var cache2 = await caches.open(PU_CACHE);
        var hit = await cache2.match(akey);
        if (hit) {
          var at = Number(hit.headers.get('x-pu-cached-at') || 0);
          if (at && (Date.now() - at) <= ADMIN_TTL_MS) return hit;
          try { await cache2.delete(akey); } catch (err2) {}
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
      var ppPath = await portalPath();
      if (ppPath && url.pathname === ppPath) { return await fetch(e.request); } // P1 A-10: the portal shell is never stored in SITE_CACHE as a public page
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

 
