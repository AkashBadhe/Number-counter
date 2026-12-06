(function () {
  var MAX = 100;
  var reel = document.getElementById('reel');
  var themeSwitch = document.getElementById('theme-switch');
  var settingsBtn = document.getElementById('settings-btn');
  var drawer = document.getElementById('drawer');
  var backdrop = document.getElementById('backdrop');
  var closeBtn = document.getElementById('drawer-close');
  var resetBtn = document.getElementById('reset-btn');
  var root = document.documentElement;

  for (var i = 1; i <= MAX; i++) {
    var s = document.createElement('section');
    s.className = 'slide' + (i >= 10 ? ' long' : '');
    s.textContent = i;
    reel.appendChild(s);
  }

  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    themeSwitch.setAttribute('aria-checked', t === 'dark' ? 'true' : 'false');
  }

  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  applyTheme(saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  themeSwitch.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  var hideTimer = null;
  function isOpen() { return drawer.classList.contains('open'); }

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
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('inert', '');
    settingsBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    hideTimer = setTimeout(function () { backdrop.hidden = true; }, 250);
    if (restoreFocus) settingsBtn.focus(); else reel.focus();
  }

  // Handle the gear on pointerup/touchend as well as click: some mobile browsers drop the
  // synthetic click on a fixed button over a scroll-snap container. Dedupe so one tap toggles once.
  var lastToggle = 0;
  function toggleDrawer(e) {
    var now = Date.now();
    if (now - lastToggle < 500) return;
    lastToggle = now;
    if (e && e.type !== 'click' && e.cancelable) e.preventDefault();
    if (isOpen()) closeDrawer(true); else openDrawer();
  }
  settingsBtn.addEventListener('touchend', toggleDrawer);
  settingsBtn.addEventListener('click', toggleDrawer);
  closeBtn.addEventListener('click', function () { closeDrawer(true); });
  backdrop.addEventListener('click', function () { closeDrawer(true); });

  // ---- Voice ----
  var synth = ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) ? window.speechSynthesis : null;
  var voiceSwitch = document.getElementById('voice-switch');
  var voiceRow = document.getElementById('voice-row');
  var voiceOn = true;
  var interacted = false;
  var lastSpoken = 0;
  var speakTimer = null;

  try { if (localStorage.getItem('voice') === 'off') voiceOn = false; } catch (e) {}

  function applyVoice() {
    voiceSwitch.setAttribute('aria-checked', voiceOn ? 'true' : 'false');
  }

  function speak(n) {
    if (!synth || !voiceOn || !interacted) return;
    try {
      synth.cancel();
      var u = new SpeechSynthesisUtterance(String(n));
      u.lang = 'en-US';
      u.rate = 0.8;
      u.pitch = 1.3;
      synth.speak(u);
    } catch (e) {}
  }

  function stopSpeech() {
    clearTimeout(speakTimer);
    if (synth) { try { synth.cancel(); } catch (e) {} }
  }

  function currentNumber() {
    var h = reel.clientHeight || 1;
    return Math.max(1, Math.min(MAX, Math.round(reel.scrollTop / h) + 1));
  }

  if (!synth) {
    voiceRow.hidden = true;
  } else {
    applyVoice();
    // Browsers only allow speech after a real tap/click/key press (swiping alone does not count).
    var hint = document.getElementById('sound-hint');
    function unlock() {
      if (interacted) return;
      interacted = true;
      if (hint) hint.hidden = true;
      if (voiceOn) { lastSpoken = currentNumber(); speak(lastSpoken); }
    }
    ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, unlock, { capture: true, passive: true });
    });
    if (hint && !voiceOn) hint.hidden = true;
    reel.addEventListener('scroll', function () {
      clearTimeout(speakTimer);
      speakTimer = setTimeout(function () {
        var n = currentNumber();
        if (n === lastSpoken) return;
        lastSpoken = n;
        speak(n);
      }, 150);
    }, { passive: true });
    voiceSwitch.addEventListener('click', function () {
      voiceOn = !voiceOn;
      applyVoice();
      try { localStorage.setItem('voice', voiceOn ? 'on' : 'off'); } catch (e) {}
      var h = document.getElementById('sound-hint');
      if (voiceOn) { interacted = true; lastSpoken = currentNumber(); speak(lastSpoken); }
      else { stopSpeech(); if (h) h.hidden = true; }
    });
  }

  resetBtn.addEventListener('click', function () {
    closeDrawer(false);
    reel.scrollTo({ top: 0, behavior: 'smooth' });
    if (synth && voiceOn) { clearTimeout(speakTimer); lastSpoken = 1; speak(1); }
  });

  function go(delta) {
    var h = reel.clientHeight;
    var idx = Math.round(reel.scrollTop / h) + delta;
    idx = Math.max(0, Math.min(MAX - 1, idx));
    reel.scrollTo({ top: idx * h, behavior: 'smooth' });
  }

  // Tap (or click) on a number to move to the next one.
  reel.addEventListener('click', function () {
    if (!isOpen()) go(1);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) { closeDrawer(true); return; }
    if (isOpen()) {
      if (e.key === 'Tab') {
        var f = drawer.querySelectorAll('button');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
  });

  reel.focus();
})();
