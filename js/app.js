/*
 * Core of the app: storage, speech and sound adapters, settings drawer, celebration
 * effect and a hash router. Each game lives in js/games/<id>.js and calls App.register().
 *
 * Portability rules (so the same files can later be wrapped for Play Store / App Store):
 * - No build step, no external network requests, relative paths only.
 * - Hash routes (#/find) work on GitHub Pages, from file://, and inside app wrappers.
 * - Platform features (speech, storage) are only used through the adapters below, so a
 *   native plugin can replace them in one place.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  function $(id) { return document.getElementById(id); }

  // ---- Storage adapter ----
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // ---- Speech adapter (Web Speech API) ----
  var synth = ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) ? window.speechSynthesis : null;
  var speech = {
    supported: !!synth,
    enabled: store.get('voice') !== 'off',
    // Browsers block audio until the first real tap/click/key press.
    unlocked: false,
    speak: function (text) {
      if (!synth || !speech.enabled || !speech.unlocked) return;
      try {
        synth.cancel();
        var u = new SpeechSynthesisUtterance(String(text));
        u.lang = 'en-US';
        u.rate = 0.8;
        u.pitch = 1.3;
        synth.speak(u);
      } catch (e) {}
    },
    cancel: function () {
      if (synth) { try { synth.cancel(); } catch (e) {} }
    }
  };

  // ---- Sound effects (generated with Web Audio, no audio files) ----
  var audioCtx = null;
  function ensureAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) { return null; }
    return audioCtx;
  }
  function tones(freqs, step, type, vol) {
    if (!speech.enabled || !speech.unlocked) return;
    var ac = ensureAudio();
    if (!ac) return;
    try {
      var t = ac.currentTime;
      freqs.forEach(function (f, i) {
        var o = ac.createOscillator();
        var g = ac.createGain();
        var start = t + i * step;
        o.type = type || 'triangle';
        o.frequency.setValueAtTime(f, start);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(vol || 0.2, start + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, start + step + 0.08);
        o.connect(g);
        g.connect(ac.destination);
        o.start(start);
        o.stop(start + step + 0.1);
      });
    } catch (e) {}
  }
  var sound = {
    pop: function () { tones([700, 1050], 0.05); },
    yay: function () { tones([523, 659, 784, 1047], 0.11); },
    boop: function () { tones([392, 330], 0.12, 'sine', 0.15); },
    whoosh: function () { tones([220, 277, 330, 415, 523, 659, 831], 0.06, 'sine', 0.15); }
  };

  // ---- Vibration adapter (Vibration API) ----
  // Works on Android phones in Chrome/Edge/Firefox. iPhones and most desktops have no
  // web vibration, so the setting is hidden there. For a store app, swap the body of
  // buzz() for a native haptics plugin (e.g. @capacitor/haptics) to get iPhone support.
  // Desktop Chrome also has navigator.vibrate but no motor, so require a touch screen too.
  var canVibrate = typeof navigator.vibrate === 'function' &&
    (navigator.maxTouchPoints > 0 || 'ontouchstart' in window);
  var haptics = {
    supported: canVibrate,
    enabled: store.get('vibrate') !== 'off',
    buzz: function (pattern) {
      if (!canVibrate || !haptics.enabled) return;
      try { navigator.vibrate(pattern); } catch (e) {}
    },
    // Named feels so games share the same vocabulary. The web can't set vibration
    // strength, only how long it lasts; many phone motors don't respond to anything
    // under ~20 ms, so these are long enough to feel clearly. Patterns are
    // [buzz, pause, buzz, ...] in milliseconds.
    press: function () { haptics.buzz(30); },                         // finger pushes in
    pop: function () { haptics.buzz(60); },                           // the bubble snaps
    success: function () { haptics.buzz([150, 80, 150, 80, 300]); },  // all done
    flip: function () { haptics.buzz([80, 60, 80]); }
  };

  function unlock() {
    if (speech.unlocked) return;
    speech.unlocked = true;
    // iOS needs a first utterance inside the gesture to allow later speech.
    if (synth) {
      try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) {}
    }
    ensureAudio();
    var hint = $('sound-hint');
    if (hint) hint.hidden = true;
    window.dispatchEvent(new CustomEvent('app:unlocked'));
  }
  ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, unlock, { capture: true, passive: true });
  });

  // ---- Small helpers for games ----
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (tag === 'button') e.type = 'button';
    return e;
  }
  function rand(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  // Restart a CSS animation class (e.g. wiggle) even if it is already applied, and remove
  // it when done so any other animation on the element (e.g. a bob) resumes.
  // Animation names in style.css match the class names.
  function replay(node, cls) {
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
    node.addEventListener('animationend', function done(e) {
      if (e.target !== node || e.animationName !== cls) return;
      node.classList.remove(cls);
      node.removeEventListener('animationend', done);
    });
  }
  // Font-size class for 2- and 3-digit numbers so they fit the same box.
  function digits(n) { return n >= 100 ? 'd3' : n >= 10 ? 'd2' : 'd1'; }
  function swapDigits(n) { return (n % 10) * 10 + Math.floor(n / 10); }
  // Tens-and-ones picture of a number: one bar per ten, one cube per one.
  function blocks(n) {
    var wrap = el('div', 'blocks');
    wrap.setAttribute('aria-label', Math.floor(n / 10) + ' tens and ' + (n % 10) + ' ones');
    var tens = el('div', 'tens-group');
    for (var i = 0; i < Math.floor(n / 10); i++) tens.appendChild(el('span', 'bar'));
    var ones = el('div', 'ones-group');
    for (var j = 0; j < n % 10; j++) ones.appendChild(el('span', 'cube'));
    wrap.appendChild(tens);
    wrap.appendChild(ones);
    return wrap;
  }
  // Colour for a number, matching the Count reel (5 rotating colours).
  function color(n) { return 'var(--c' + ((n - 1) % 5) + ')'; }

  var things = [
    { e: '🍎', one: 'apple', many: 'apples' },
    { e: '🦆', one: 'duck', many: 'ducks' },
    { e: '⭐', one: 'star', many: 'stars' },
    { e: '🐶', one: 'puppy', many: 'puppies' },
    { e: '🍌', one: 'banana', many: 'bananas' },
    { e: '🐟', one: 'fish', many: 'fish' },
    { e: '🚗', one: 'car', many: 'cars' },
    { e: '🌸', one: 'flower', many: 'flowers' },
    { e: '🐱', one: 'kitty', many: 'kitties' },
    { e: '🍓', one: 'strawberry', many: 'strawberries' }
  ];
  function named(thing, n) { return n + ' ' + (n === 1 ? thing.one : thing.many); }

  function celebrate() {
    var layer = el('div', 'confetti');
    layer.setAttribute('aria-hidden', 'true');
    var bits = ['⭐', '🎉', '✨', '🌟', '🎈'];
    for (var i = 0; i < 18; i++) {
      var s = el('span', null, bits[i % bits.length]);
      s.style.left = rand(0, 95) + '%';
      s.style.animationDelay = (Math.random() * 0.4).toFixed(2) + 's';
      s.style.fontSize = (1.5 + Math.random() * 2).toFixed(2) + 'rem';
      layer.appendChild(s);
    }
    document.body.appendChild(layer);
    setTimeout(function () { layer.remove(); }, 2600);
  }

  // Reliable taps on fixed buttons: some mobile browsers drop the click on a fixed
  // button over a scrolling area, so also act on touchend. Deduped so one tap acts once.
  function onTap(btn, fn) {
    var last = 0;
    function handler(e) {
      var now = Date.now();
      if (now - last < 500) return;
      last = now;
      if (e.type !== 'click' && e.cancelable) e.preventDefault();
      fn(e);
    }
    btn.addEventListener('touchend', handler);
    btn.addEventListener('click', handler);
  }

  // ---- Theme ----
  var themeSwitch = $('theme-switch');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    themeSwitch.setAttribute('aria-checked', t === 'dark' ? 'true' : 'false');
    if (themeMeta) themeMeta.setAttribute('content', t === 'dark' ? '#12122a' : '#fff8e1');
  }
  applyTheme(store.get('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeSwitch.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    store.set('theme', next);
  });

  // ---- Voice and sounds ----
  var voiceSwitch = $('voice-switch');
  function applyVoice() { voiceSwitch.setAttribute('aria-checked', speech.enabled ? 'true' : 'false'); }
  applyVoice();
  if (!speech.enabled) $('sound-hint').hidden = true;
  voiceSwitch.addEventListener('click', function () {
    speech.enabled = !speech.enabled;
    applyVoice();
    store.set('voice', speech.enabled ? 'on' : 'off');
    if (!speech.enabled) { speech.cancel(); $('sound-hint').hidden = true; }
    window.dispatchEvent(new CustomEvent('app:voice', { detail: speech.enabled }));
  });

  // ---- Vibration ----
  var vibrateRow = $('vibrate-row');
  var vibrateSwitch = $('vibrate-switch');
  if (!haptics.supported) {
    vibrateRow.hidden = true;
  } else {
    vibrateSwitch.setAttribute('aria-checked', haptics.enabled ? 'true' : 'false');
    vibrateSwitch.addEventListener('click', function () {
      haptics.enabled = !haptics.enabled;
      vibrateSwitch.setAttribute('aria-checked', haptics.enabled ? 'true' : 'false');
      store.set('vibrate', haptics.enabled ? 'on' : 'off');
      haptics.pop();
    });
  }

  // ---- Settings drawer ----
  var settingsBtn = $('settings-btn');
  var drawer = $('drawer');
  var backdrop = $('backdrop');
  var closeBtn = $('drawer-close');
  var hideTimer = null;
  function isDrawerOpen() { return drawer.classList.contains('open'); }
  function openDrawer() {
    clearTimeout(hideTimer);
    backdrop.hidden = false;
    drawer.removeAttribute('inert');
    drawer.setAttribute('aria-hidden', 'false');
    settingsBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
    void drawer.offsetWidth;
    drawer.classList.add('open');
    backdrop.classList.add('open');
    closeBtn.focus();
  }
  function closeDrawer(restoreFocus) {
    if (!isDrawerOpen()) return;
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('inert', '');
    settingsBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    hideTimer = setTimeout(function () { backdrop.hidden = true; }, 250);
    if (restoreFocus) settingsBtn.focus();
    else if (document.activeElement && drawer.contains(document.activeElement)) document.activeElement.blur();
  }
  onTap(settingsBtn, function () { if (isDrawerOpen()) closeDrawer(true); else openDrawer(); });
  closeBtn.addEventListener('click', function () { closeDrawer(true); });
  backdrop.addEventListener('click', function () { closeDrawer(true); });
  document.addEventListener('keydown', function (e) {
    if (!isDrawerOpen()) return;
    if (e.key === 'Escape') { closeDrawer(true); return; }
    if (e.key === 'Tab') {
      var f = Array.prototype.filter.call(drawer.querySelectorAll('button, input, select'), function (x) {
        return x.offsetParent !== null;
      });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // ---- Router ----
  var games = {};
  var order = [];
  var current = null;
  var ctx = null;
  var homeEl = $('home');
  var viewEl = $('view');
  var homeBtn = $('home-btn');
  var cameFromHome = false;

  function register(game) {
    games[game.id] = game;
    order.push(game);
  }

  // Per-game context: listeners on shared objects (window, document, drawer controls) and
  // timers registered here are removed automatically when the player leaves the game.
  function makeCtx() {
    var listeners = [];
    var timers = [];
    return {
      listen: function (target, type, fn, opts) {
        target.addEventListener(type, fn, opts);
        listeners.push([target, type, fn, opts]);
      },
      timeout: function (fn, ms) {
        var id = setTimeout(function () {
          var i = timers.indexOf(id);
          if (i >= 0) timers.splice(i, 1);
          fn();
        }, ms);
        timers.push(id);
        return id;
      },
      interval: function (fn, ms) {
        var id = setInterval(fn, ms);
        timers.push(id);
        return id;
      },
      cleanup: function () {
        listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); });
        timers.forEach(function (id) { clearTimeout(id); clearInterval(id); });
        listeners = [];
        timers = [];
      }
    };
  }

  // Home sections, in display order. Games pick one with `section` (default 'small').
  var SECTIONS = [
    { id: 'small', title: 'Numbers 1 to 10' },
    { id: 'big', title: 'Numbers up to 100' },
    { id: 'colors', title: 'Colors' }
  ];
  function buildHome() {
    var host = $('sections');
    var tileNo = 0;
    SECTIONS.forEach(function (sec) {
      var list = order.filter(function (g) { return (g.section || 'small') === sec.id; });
      if (!list.length) return;
      var section = el('section', 'home-section');
      var h = el('h2', 'section-title', sec.title);
      h.id = 'sec-' + sec.id;
      section.appendChild(h);
      var grid = el('nav', 'tiles');
      grid.setAttribute('aria-labelledby', h.id);
      list.forEach(function (g) {
        tileNo++;
        var a = el('a', 'tile');
        a.href = '#/' + g.id;
        a.style.setProperty('--tile', color(tileNo));
        a.appendChild(el('span', 'tile-emoji', g.emoji)).setAttribute('aria-hidden', 'true');
        a.appendChild(el('span', 'tile-label', g.title));
        grid.appendChild(a);
      });
      section.appendChild(grid);
      host.appendChild(section);
    });
  }

  var cleanupFn = null;
  function route() {
    var m = location.hash.match(/^#\/([\w-]+)/);
    var next = (m && games[m[1]]) || null;
    if (current) {
      if (cleanupFn) { try { cleanupFn(); } catch (e) {} }
      ctx.cleanup();
      speech.cancel();
      viewEl.innerHTML = '';
    }
    cameFromHome = !current && !!next && document.body.getAttribute('data-route') === 'home';
    current = next;
    cleanupFn = null;
    closeDrawer(false);
    document.body.setAttribute('data-route', next ? next.id : 'home');
    homeEl.hidden = !!next;
    viewEl.hidden = !next;
    homeBtn.hidden = !next;
    // Settings rows marked data-game="<id>" only show inside that game.
    Array.prototype.forEach.call(drawer.querySelectorAll('[data-game]'), function (row) {
      row.hidden = !next || row.getAttribute('data-game') !== next.id;
    });
    document.title = next ? next.title + ' · Count with me!' : 'Count with me!';
    if (next) {
      ctx = makeCtx();
      var r = next.mount(viewEl, ctx);
      if (typeof r === 'function') cleanupFn = r;
    }
  }

  onTap(homeBtn, function () {
    // Go back in history when we came from home, so the phone's Back button stays sensible.
    if (cameFromHome) history.back();
    else location.hash = '#/';
  });

  window.addEventListener('hashchange', route);
  document.addEventListener('DOMContentLoaded', function () {
    buildHome();
    route();
  });

  // Offline support + installability. Service workers need https (GitHub Pages) or localhost.
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  window.App = {
    register: register,
    store: store,
    speech: speech,
    sound: sound,
    haptics: haptics,
    celebrate: celebrate,
    isDrawerOpen: isDrawerOpen,
    closeDrawer: closeDrawer,
    el: el,
    rand: rand,
    pick: pick,
    shuffle: shuffle,
    replay: replay,
    color: color,
    digits: digits,
    swapDigits: swapDigits,
    blocks: blocks,
    things: things,
    named: named
  };
})();
