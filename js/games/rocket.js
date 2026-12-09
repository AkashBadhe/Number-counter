/* Rocket countdown: count down out loud, then the rocket blasts off.
   Two modes: 5 to 1, or 100 to 10 by tens. */
(function () {
  'use strict';
  var STEP_MS = 1100;
  var MODES = {
    five: { label: '5 to 1 🚀', seq: [5, 4, 3, 2, 1] },
    tens: { label: '100 by tens 🚀', seq: [100, 90, 80, 70, 60, 50, 40, 30, 20, 10] }
  };

  App.register({
    id: 'rocket',
    title: 'Rocket countdown',
    emoji: '🚀',
    mount: function (view, ctx) {
      var el = App.el;
      var running = false;

      view.innerHTML = '';
      var game = el('div', 'game rocket-game');
      var display = el('div', 'countdown words', 'Ready?');
      display.setAttribute('aria-live', 'polite');
      var rocket = el('div', 'rocket');
      rocket.setAttribute('aria-hidden', 'true');
      rocket.appendChild(el('span', 'rocket-ship', '🚀'));
      rocket.appendChild(el('span', 'flame', '🔥'));
      var buttons = el('div', 'btn-row');
      Object.keys(MODES).forEach(function (key) {
        var b = el('button', 'next-btn', MODES[key].label);
        b.setAttribute('data-mode', key);
        b.addEventListener('click', function () { start(MODES[key].seq); });
        buttons.appendChild(b);
      });
      game.appendChild(display);
      game.appendChild(rocket);
      game.appendChild(buttons);
      view.appendChild(game);

      function show(n) {
        display.classList.remove('words');
        display.textContent = String(n);
        display.style.color = App.color(n % 10 === 0 ? n / 10 : n);
        App.replay(display, 'pulse');
        App.sound.pop();
        App.speech.speak(n);
      }

      function start(seq) {
        if (running) return;
        running = true;
        buttons.hidden = true;
        seq.forEach(function (n, i) {
          ctx.timeout(function () { show(n); }, i * STEP_MS);
        });
        var end = seq.length * STEP_MS;
        ctx.timeout(function () {
          display.classList.add('words');
          display.style.color = '';
          display.textContent = 'Blast off!';
          App.replay(display, 'pulse');
          App.speech.speak('Blast off!');
          App.sound.whoosh();
          rocket.classList.add('launch');
          App.celebrate();
        }, end);
        ctx.timeout(function () {
          rocket.classList.remove('launch');
          display.textContent = 'Again?';
          buttons.hidden = false;
          running = false;
        }, end + 2800);
      }

      App.speech.speak('Ready? Pick a countdown!');
    }
  });
})();
