/* Hundred chart hunt: find the spoken number on a 1-100 grid.
   Wrong tap: the right row lights up. Third wrong tap: the number itself glows. */
(function () {
  'use strict';

  App.register({
    id: 'chart',
    title: 'Hundred chart',
    emoji: '💯',
    section: 'big',
    mount: function (view, ctx) {
      var el = App.el;
      var last = 0;

      view.innerHTML = '';
      var game = el('div', 'game fill');
      var row = el('div', 'prompt-row');
      var prompt = el('p', 'prompt', 'Find ');
      var shown = el('span', 'prompt-num');
      prompt.appendChild(shown);
      var again = el('button', 'speak-btn', '🔊');
      again.setAttribute('aria-label', 'Hear again');
      row.appendChild(prompt);
      row.appendChild(again);
      var wrap = el('div', 'chart-wrap');
      var chart = el('div', 'chart');
      var cells = [];
      for (var n = 1; n <= 100; n++) {
        var c = el('button', 'cell', String(n));
        c.style.color = App.color(Math.ceil(n / 10));
        c.setAttribute('data-n', n);
        chart.appendChild(c);
        cells.push(c);
      }
      wrap.appendChild(chart);
      game.appendChild(row);
      game.appendChild(wrap);
      view.appendChild(game);

      var target = 0;
      var misses = 0;
      var locked = false;
      function ask() { App.speech.speak('Find ' + target + '!'); }
      again.addEventListener('click', ask);

      function round() {
        cells.forEach(function (c) { c.classList.remove('row-hint', 'hint', 'correct'); });
        do { target = App.rand(1, 100); } while (target === last);
        last = target;
        misses = 0;
        locked = false;
        shown.textContent = String(target);
        shown.style.color = App.color(Math.ceil(target / 10));
        ask();
      }

      chart.addEventListener('click', function (e) {
        var c = e.target.closest('.cell');
        if (!c || locked) return;
        var n = parseInt(c.getAttribute('data-n'), 10);
        if (n === target) {
          locked = true;
          c.classList.add('correct');
          App.sound.yay();
          App.speech.speak('Yes! ' + n + '!');
          App.celebrate();
          ctx.timeout(round, 2400);
          return;
        }
        misses++;
        App.replay(c, 'wiggle');
        App.sound.boop();
        var r = Math.ceil(target / 10);
        cells.forEach(function (x, i) { x.classList.toggle('row-hint', Math.ceil((i + 1) / 10) === r); });
        if (misses >= 3) {
          cells[target - 1].classList.add('hint');
          App.speech.speak('Here it is! Find ' + target + '!');
        } else {
          App.speech.speak('That is ' + n + '. ' + target + ' is in this row!');
        }
      });

      round();
    }
  });
})();
