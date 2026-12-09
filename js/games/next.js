/* What comes next?: "27, 28, ?" pick from 3 choices. Half the rounds land on a ten
   (29, 30) because that's where kids usually get stuck. */
(function () {
  'use strict';

  App.register({
    id: 'next',
    title: 'What comes next?',
    emoji: '➡️',
    section: 'big',
    mount: function (view, ctx) {
      var el = App.el;
      var last = 0;

      function round() {
        var ans;
        do {
          ans = Math.random() < 0.5 ? App.rand(1, 10) * 10 : App.rand(3, 100);
        } while (ans === last);
        last = ans;
        var seq = [ans - 2, ans - 1];
        var pool = [ans + 1, ans + 10, ans - 10, ans + 2, ans - 9];
        // Swapped digits (34 / 43) only when it's still a 2-digit number (not 90 -> 9).
        if (ans > 10 && ans < 100 && ans % 10 !== 0) pool.push(App.swapDigits(ans));
        var wrong = App.shuffle(pool.filter(function (x, i, a) {
          return x >= 1 && x <= 100 && x !== ans && seq.indexOf(x) < 0 && a.indexOf(x) === i;
        })).slice(0, 2);
        var choices = App.shuffle([ans].concat(wrong));
        var misses = 0;
        var locked = false;
        var say = seq.join(', ') + '. What comes next?';

        view.innerHTML = '';
        var game = el('div', 'game');
        var row = el('div', 'prompt-row');
        row.appendChild(el('p', 'prompt', 'What comes next?'));
        var again = el('button', 'speak-btn', '🔊');
        again.setAttribute('aria-label', 'Hear again');
        again.addEventListener('click', function () { App.speech.speak(say); });
        row.appendChild(again);

        var line = el('div', 'sequence');
        seq.forEach(function (n) {
          var s = el('span', 'seq-card ' + App.digits(n), String(n));
          s.style.color = App.color(n);
          line.appendChild(s);
        });
        var blank = el('span', 'seq-card blank d1', '?');
        line.appendChild(blank);

        var box = el('div', 'choices');
        var buttons = [];
        choices.forEach(function (n) {
          var b = el('button', 'choice ' + App.digits(n), String(n));
          b.style.color = App.color(n);
          b.setAttribute('aria-label', String(n));
          buttons.push(b);
          b.addEventListener('click', function () {
            if (locked) return;
            if (n === ans) {
              locked = true;
              b.classList.add('correct');
              blank.textContent = String(ans);
              blank.className = 'seq-card filled ' + App.digits(ans);
              blank.style.color = App.color(ans);
              App.sound.yay();
              App.speech.speak('Yes! ' + seq.join(', ') + ', ' + ans + '!');
              App.celebrate();
              ctx.timeout(round, 2800);
            } else {
              misses++;
              App.replay(b, 'wiggle');
              App.sound.boop();
              if (misses >= 2) buttons[choices.indexOf(ans)].classList.add('hint');
              App.speech.speak("Let's count. " + seq.join(', ') + '...');
            }
          });
          box.appendChild(b);
        });

        game.appendChild(row);
        game.appendChild(line);
        game.appendChild(box);
        view.appendChild(game);
        App.speech.speak(say);
      }

      round();
    }
  });
})();
