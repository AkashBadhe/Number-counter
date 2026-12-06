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

  // Counter: 0 (default) resets to the start (number 1); 1..MAX jumps to that number.
  var resetInput = document.getElementById('reset-value');
  function jumpToInput() {
    var v = parseInt(resetInput.value, 10);
    if (isNaN(v) || v < 0) v = 0;
    if (v > MAX) v = MAX;
    resetInput.value = v;
    var target = v === 0 ? 1 : v;
    closeDrawer(false);
    // Instant jump: smooth-scrolling across many slides is slow and fights scroll-snap.
    reel.scrollTo({ top: (target - 1) * reel.clientHeight, behavior: 'auto' });
    if (synth && voiceOn) { clearTimeout(speakTimer); lastSpoken = target; speak(target); }
  }
  resetBtn.addEventListener('click', jumpToInput);
  resetInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); resetBtn.click(); }
  });

  function go(delta) {
    var h = reel.clientHeight;
    var idx = Math.round(reel.scrollTop / h) + delta;
    idx = Math.max(0, Math.min(MAX - 1, idx));
    reel.scrollTo({ top: idx * h, behavior: 'smooth' });
  }

  // ---- Play mode (slideshow) ----
  // Moves to the next number every PLAY_DELAY ms. Voice (if on) speaks each number via the
  // normal scroll handler. Stops at the last number. Not saved: always off on page load.
  var PLAY_DELAY = 3000;
  var playSwitch = document.getElementById('play-switch');
  var playTimer = null;
  function isPlaying() { return playSwitch.getAttribute('aria-checked') === 'true'; }
  function schedulePlay() {
    clearTimeout(playTimer);
    playTimer = setTimeout(function () {
      if (!isPlaying()) return;
      if (currentNumber() >= MAX) { setPlaying(false); return; }
      go(1);
      schedulePlay();
    }, PLAY_DELAY);
  }
  function setPlaying(on) {
    playSwitch.setAttribute('aria-checked', on ? 'true' : 'false');
    clearTimeout(playTimer);
    if (on) schedulePlay();
  }
  playSwitch.addEventListener('click', function () {
    var on = !isPlaying();
    if (on && currentNumber() >= MAX) { reel.scrollTo({ top: 0 }); lastSpoken = 0; }
    setPlaying(on);
    if (on) closeDrawer(false);
  });
  // Restart the timer after a reset so 1 stays on screen for the full delay.
  resetBtn.addEventListener('click', function () { if (isPlaying()) schedulePlay(); });

  // Tap (or click) on a number to move to the next one.
  reel.addEventListener('click', function () {
    if (!isOpen()) go(1);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) { closeDrawer(true); return; }
    if (isOpen()) {
      if (e.key === 'Tab') {
        var f = drawer.querySelectorAll('button, input');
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

  // Offline support + installability. Service workers need https (GitHub Pages) or localhost.
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
