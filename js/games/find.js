/* Find the number: the voice asks for a number, tap it among 3 choices.
   Settings: "Numbers up to" 5 / 10 / 20 / 50 / 100 (saved). */
(function () {
  'use strict';
  var RANGES = [5, 10, 20, 50, 100];

  function getMax() {
    var v = parseInt(App.store.get('findMax'), 10);
    return RANGES.indexOf(v) >= 0 ? v : 5;
  }

  // Wrong answers: random for small ranges; for bigger numbers, the easy mix-ups
  // (one more/less, ten more/less, swapped digits) so the child has to really read it.
  function distractors(t, max) {
    var pool;
    if (max <= 10) {
      pool = [];
      for (var i = 1; i <= max; i++) pool.push(i);
    } else {
      pool = [t + 1, t - 1, t + 10, t - 10];
      if (t > 10 && t < 100 && t % 10 !== 0) pool.push(App.swapDigits(t));
    }
    var picks = App.shuffle(pool.filter(function (x, i, a) {
      return x >= 1 && x <= max && x !== t && a.indexOf(x) === i;
    })).slice(0, 2);
    while (picks.length < 2) {
      var r = App.rand(1, max);
      if (r !== t && picks.indexOf(r) < 0) picks.push(r);
    }
    return picks;
  }

  App.register({
    id: 'find',
    title: 'Find the number',
    emoji: '🔍',
    mount: function (view, ctx) {
      var el = App.el;
      var last = 0;
      var select = document.getElementById('find-max');
      select.value = String(getMax());
      ctx.listen(select, 'change', function () {
        App.store.set('findMax', select.value);
        App.closeDrawer(false);
        round();
      });

      function round() {
        var max = getMax();
        var target;
        do { target = App.rand(1, max); } while (target === last);
        last = target;
        var choices = App.shuffle([target].concat(distractors(target, max)));
        var locked = false;
        var ask = 'Find ' + target + '!';

        view.innerHTML = '';
        var game = el('div', 'game');
        var row = el('div', 'prompt-row');
        var prompt = el('p', 'prompt', 'Find ');
        var shown = el('span', 'prompt-num', String(target));
        shown.style.color = App.color(target);
        prompt.appendChild(shown);
        var again = el('button', 'speak-btn', '🔊');
        again.setAttribute('aria-label', 'Hear again');
        again.addEventListener('click', function () { App.speech.speak(ask); });
        row.appendChild(prompt);
        row.appendChild(again);

        var box = el('div', 'choices');
        choices.forEach(function (n) {
          var b = el('button', 'choice ' + App.digits(n), String(n));
          b.style.color = App.color(n);
          b.setAttribute('aria-label', String(n));
          b.addEventListener('click', function () {
            if (locked) return;
            if (n === target) {
              locked = true;
              b.classList.add('correct');
              App.sound.yay();
              App.speech.speak('Yes! That is ' + n + '!');
              App.celebrate();
              ctx.timeout(round, 2400);
            } else {
              App.replay(b, 'wiggle');
              App.sound.boop();
              App.speech.speak('That is ' + n + '. ' + ask);
            }
          });
          box.appendChild(b);
        });

        game.appendChild(row);
        game.appendChild(box);
        view.appendChild(game);
        App.speech.speak(ask);
      }

      round();
    }
  });
})();
