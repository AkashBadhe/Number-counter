/* Balloons in order: 10 numbered balloons (e.g. 25 to 34), pop them in counting order.
   Most rounds cross a ten (27 ... 36). */
(function () {
  'use strict';
  var COUNT = 10;

  App.register({
    id: 'order',
    title: 'Balloons in order',
    emoji: '🎈',
    section: 'big',
    mount: function (view, ctx) {
      var el = App.el;

      function start() {
        var first;
        if (Math.random() < 0.7) first = App.rand(2, 9) * 10 - App.rand(2, 7);
        else first = App.rand(1, 100 - COUNT + 1);
        first = Math.max(1, Math.min(100 - COUNT + 1, first));
        var lastN = first + COUNT - 1;
        var want = first;

        view.innerHTML = '';
        var game = el('div', 'game fill');
        var row = el('div', 'prompt-row');
        var prompt = el('p', 'prompt', 'Pop ');
        var shown = el('span', 'prompt-num', String(want));
        shown.style.color = App.color(want);
        prompt.appendChild(shown);
        row.appendChild(prompt);
        var again = el('button', 'speak-btn', '🔊');
        again.setAttribute('aria-label', 'Hear again');
        again.addEventListener('click', function () { App.speech.speak('Pop ' + want + '!'); });
        row.appendChild(again);

        // 12 grid spots, 10 used, so balloons look scattered.
        var field = el('div', 'field');
        var spots = App.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, COUNT);
        var slots = [];
        for (var s = 0; s < 12; s++) { var slot = el('div', 'spot'); field.appendChild(slot); slots.push(slot); }
        App.shuffle(Array.from({ length: COUNT }, function (_, i) { return first + i; })).forEach(function (n, i) {
          var b = el('button', 'balloon still', String(n));
          b.setAttribute('aria-label', 'Balloon ' + n);
          b.style.setProperty('--hue', (n * 37) % 360);
          b.style.animationDelay = (-Math.random() * 2).toFixed(2) + 's';
          var popped = false;
          b.addEventListener('click', function () {
            if (popped) return;
            if (n !== want) {
              App.replay(b, 'wiggle');
              App.sound.boop();
              App.speech.speak('That is ' + n + '. Find ' + want + '!');
              return;
            }
            popped = true;
            b.style.transform = getComputedStyle(b).transform;
            b.classList.add('popped');
            App.sound.pop();
            App.speech.speak(n);
            want++;
            if (want > lastN) {
              prompt.textContent = 'You did it!';
              ctx.timeout(finish, 900);
            } else {
              shown.textContent = String(want);
              shown.style.color = App.color(want);
            }
          });
          slots[spots[i]].appendChild(b);
        });

        function finish() {
          var panel = el('div', 'result-panel');
          panel.appendChild(el('p', 'prompt', first + ' to ' + lastN + '!'));
          var more = el('button', 'next-btn', 'Again ▶');
          more.addEventListener('click', start);
          panel.appendChild(more);
          view.appendChild(panel);
          App.sound.yay();
          App.speech.speak('You counted from ' + first + ' to ' + lastN + '!');
          App.celebrate();
        }

        game.appendChild(row);
        game.appendChild(field);
        view.appendChild(game);
        App.speech.speak('Pop the balloons in order. Start with ' + first + '!');
      }

      start();
    }
  });
})();
