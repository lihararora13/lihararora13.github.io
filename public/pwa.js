/* vegan.place PWA: service worker registration, install banner, install tracking.
 *
 * INSTALL TRACKING — to enable real counts, create a free GoatCounter site
 * (goatcounter.com) or a Plausible site, then set TRACK_ENDPOINT below:
 *   GoatCounter: 'https://YOURCODE.goatcounter.com/count'
 *   Plausible:   'https://plausible.io/api/event' (needs domain in payload)
 * Until then events are counted only in this browser's localStorage
 * (key 'vp-pwa-events') and no network request is made.
 * Events are names only. No PII, no fingerprinting, no cookies. */
(function () {
  'use strict';
  var TRACK_ENDPOINT = ''; // <-- one-line config: paste counting endpoint here
  var DISMISS_KEY = 'vp-install-dismissed';
  var EVENTS_KEY = 'vp-pwa-events';
  var STANDALONE_KEY = 'vp-standalone-seen';
  var RESHOW_AFTER_MS = 30 * 24 * 60 * 60 * 1000;

  function track(name) {
    try {
      var counts = JSON.parse(localStorage.getItem(EVENTS_KEY) || '{}');
      counts[name] = (counts[name] || 0) + 1;
      localStorage.setItem(EVENTS_KEY, JSON.stringify(counts));
    } catch (e) { /* private mode etc: counting is best-effort */ }
    if (TRACK_ENDPOINT && navigator.sendBeacon) {
      try {
        var body = new URLSearchParams({ p: '/pwa/' + name, e: '1', t: name });
        navigator.sendBeacon(TRACK_ENDPOINT, body);
      } catch (e) { /* never break the page for analytics */ }
    }
  }

  var standalone = window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  if (standalone) {
    var firstLaunch = false;
    try {
      firstLaunch = !localStorage.getItem(STANDALONE_KEY);
      if (firstLaunch) localStorage.setItem(STANDALONE_KEY, String(Date.now()));
    } catch (e) { /* ignore */ }
    if (firstLaunch) track('standalone-first-launch');
  }

  window.addEventListener('appinstalled', function () { track('appinstalled'); });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {});
    });
  }

  var button = document.getElementById('install-app');
  function retire() {
    if (button) button.hidden = true;
    var banner = document.querySelector('.pwa-banner');
    if (banner) banner.remove();
  }
  if (standalone) { retire(); return; } // already the app; never nag
  window.addEventListener('appinstalled', retire);

  // Keep the browser's install prompt for whichever is pressed first, the button or the banner.
  var deferredPrompt = null;
  function install(source) {
    var prompt = deferredPrompt;
    deferredPrompt = null; // a prompt can only be used once
    // If the browser refuses to ask, show the steps instead of doing nothing.
    var asked = new Promise(function (done) { done(prompt.prompt()); });
    return asked.then(function () { return prompt.userChoice; }).then(function (choice) {
      var yes = !!choice && choice.outcome === 'accepted';
      track('install-' + source + (yes ? '-accepted' : '-dismissed'));
      if (yes) retire();
      return yes;
    }, function () { help(); return false; });
  }
  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
  });

  var ua = window.navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isSafari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|EdgiOS|Android/.test(ua);

  function steps() {
    if (isIOS) return ['Tap the Share button', 'Choose <b>Add to Home Screen</b>', 'Tap Add'];
    if (isSafari) return ['Open the <b>File</b> menu', 'Choose <b>Add to Dock</b>'];
    if (/Android/.test(ua)) return ['Open your browser menu', 'Choose <b>Install</b> or <b>Add to Home screen</b>'];
    if (/Firefox/.test(ua)) return ['Open vegan.place in Chrome, Edge or Safari', 'Press <b>Install app</b> there'];
    return ['Open your browser menu', 'Look for <b>Install vegan.place</b>'];
  }
  function closeHelp(refocus) {
    var open = document.querySelector('.install-help');
    if (!open) return false;
    open.remove();
    if (refocus) button.focus();
    return true;
  }
  function help() {
    if (closeHelp(false)) return;
    var box = document.createElement('div');
    box.className = 'install-help';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'How to install vegan.place');
    box.innerHTML = '<button class="pwa-close" type="button" aria-label="Close">&times;</button>' +
      '<strong>Keep vegan.place handy</strong><ol><li>' + steps().join('</li><li>') + '</li></ol>' +
      (isIOS ? '' : '<p>Already installed? Open it from your apps.</p>');
    document.body.appendChild(box);
    var close = box.querySelector('.pwa-close');
    close.addEventListener('click', function () { closeHelp(true); });
    close.focus();
    track('install-help-shown');
  }
  if (button) {
    button.addEventListener('click', function () { if (deferredPrompt) install('button'); else help(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeHelp(true); });
    document.addEventListener('click', function (e) {
      if (!button.contains(e.target) && !e.target.closest('.install-help')) closeHelp(false);
    });
  }

  function recentlyDismissed() {
    try {
      var at = Number(localStorage.getItem(DISMISS_KEY) || 0);
      return at && (Date.now() - at) < RESHOW_AFTER_MS;
    } catch (e) { return false; }
  }
  if (recentlyDismissed()) return;

  function dismiss(banner) {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) {}
    track('install-banner-dismissed');
    banner.remove();
  }

  // Wait until somebody reaches the end of the page, so the banner never covers the map.
  function showBanner(html, onAction) {
    var foot = document.querySelector('footer');
    if (!foot || !('IntersectionObserver' in window)) return place(html, onAction);
    new IntersectionObserver(function (seen, watch) {
      if (!seen[0].isIntersecting) return;
      watch.disconnect();
      place(html, onAction);
    }).observe(foot);
  }

  function place(html, onAction) {
    if (document.querySelector('.pwa-banner')) return;
    var banner = document.createElement('div');
    banner.className = 'pwa-banner';
    banner.setAttribute('role', 'complementary');
    banner.setAttribute('aria-label', 'Install vegan.place');
    banner.innerHTML = html;
    document.body.appendChild(banner);
    track('install-banner-shown');
    var close = banner.querySelector('.pwa-close');
    if (close) close.addEventListener('click', function () { dismiss(banner); });
    var action = banner.querySelector('.pwa-action');
    if (action && onAction) action.addEventListener('click', function () { onAction(banner); });
  }

  var ICON = '<img src="/icons/icon-192.png" alt="" width="44" height="44"/>';
  var CLOSE = '<button class="pwa-close" type="button" aria-label="Dismiss">&times;</button>';

  // Android / Chrome: real install prompt.
  window.addEventListener('beforeinstallprompt', function () {
    showBanner(
      ICON +
      '<div class="pwa-text"><strong>Take the field guide with you</strong>' +
      '<span>Install vegan.place for offline city guides and one-tap access.</span></div>' +
      '<button class="pwa-action" type="button">Install</button>' + CLOSE,
      function (banner) {
        if (!deferredPrompt) { banner.remove(); help(); return; }
        install('banner').then(function () { banner.remove(); });
      }
    );
  });

  // iOS Safari: no prompt API, explain the two taps.
  if (isIOS && isSafari) {
    // Small delay so it does not fight first paint; still this visit.
    setTimeout(function () {
      showBanner(
        ICON +
        '<div class="pwa-text"><strong>Take the field guide with you</strong>' +
        '<span>Tap Share, then <b>Add to Home Screen</b>, for offline city guides.</span></div>' +
        CLOSE,
        null
      );
    }, 2500);
  }
})();
