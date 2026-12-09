/* Count: one big number per screen, reel-style scrolling 1 to 100. */
(function () {
  'use strict';
  var MAX = 100;
  var PLAY_DELAY = 3000;

  App.register({
    id: 'count',
    title: 'Count to 100',
    emoji: '🔢',
    section: 'big',
    mount: function (view, ctx) {
      var speech = App.speech;
      var reel = App.el('div');
      reel.id = 'reel';
      reel.tabIndex = 0;
      reel.setAttribute('aria-label', 'Numbers. Scroll up or tap for the next number.');
      for (var i = 1; i <= MAX; i++) {
        reel.appendChild(App.el('section', 'slide' + (i >= 10 ? ' long' : ''), String(i)));
      }
      view.appendChild(reel);

      var lastSpoken = 0;
      var speakTimer = null;

      function currentNumber() {
        var h = reel.clientHeight || 1;
        return Math.max(1, Math.min(MAX, Math.round(reel.scrollTop / h) + 1));
      }
      function sayCurrent() {
        lastSpoken = currentNumber();
        speech.speak(lastSpoken);
      }
      function go(delta) {
        var h = reel.clientHeight;
        var idx = Math.max(0, Math.min(MAX - 1, Math.round(reel.scrollTop / h) + delta));
        reel.scrollTo({ top: idx * h, behavior: 'smooth' });
      }

      // Speak the number once scrolling settles.
      reel.addEventListener('scroll', function () {
        clearTimeout(speakTimer);
        speakTimer = ctx.timeout(function () {
          var n = currentNumber();
          if (n === lastSpoken) return;
          lastSpoken = n;
          speech.speak(n);
        }, 150);
      }, { passive: true });
      ctx.listen(window, 'app:unlocked', sayCurrent);
      ctx.listen(window, 'app:voice', function (e) { if (e.detail) sayCurrent(); });

      // Tap (or click) a number to go to the next one.
      reel.addEventListener('click', function () { if (!App.isDrawerOpen()) go(1); });
      ctx.listen(document, 'keydown', function (e) {
        if (App.isDrawerOpen()) return;
        if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); go(1); }
        else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
      });

      // ---- Play mode (slideshow): next number every PLAY_DELAY ms, stops at MAX. ----
      var playSwitch = document.getElementById('play-switch');
      var playTimer = null;
      function isPlaying() { return playSwitch.getAttribute('aria-checked') === 'true'; }
      function schedulePlay() {
        clearTimeout(playTimer);
        playTimer = ctx.timeout(function () {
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
      setPlaying(false);
      ctx.listen(playSwitch, 'click', function () {
        var on = !isPlaying();
        if (on && currentNumber() >= MAX) { reel.scrollTo({ top: 0 }); lastSpoken = 0; }
        setPlaying(on);
        if (on) App.closeDrawer(false);
      });

      // ---- Go to number: 0 (default) resets to 1, 1..MAX jumps there. ----
      var resetBtn = document.getElementById('reset-btn');
      var resetInput = document.getElementById('reset-value');
      function jumpToInput() {
        var v = parseInt(resetInput.value, 10);
        if (isNaN(v) || v < 0) v = 0;
        if (v > MAX) v = MAX;
        resetInput.value = v;
        var target = v === 0 ? 1 : v;
        App.closeDrawer(false);
        // Instant jump: smooth-scrolling across many slides is slow and fights scroll-snap.
        reel.scrollTo({ top: (target - 1) * reel.clientHeight, behavior: 'auto' });
        clearTimeout(speakTimer);
        lastSpoken = target;
        speech.speak(target);
        if (isPlaying()) schedulePlay();
      }
      ctx.listen(resetBtn, 'click', jumpToInput);
      ctx.listen(resetInput, 'keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); jumpToInput(); }
      });

      if (speech.unlocked) sayCurrent();
      reel.focus();

      return function () { setPlaying(false); };
    }
  });
})();
