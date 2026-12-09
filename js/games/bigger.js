/* Which is bigger?: tap the bigger of two numbers. Half the rounds use the same digits
   swapped (38 / 83). A wrong tap shows both as tens and ones blocks. */
(function () {
  'use strict';

  App.register({
    id: 'bigger',
    title: 'Which is bigger?',
    emoji: '🐘',
    section: 'big',
    mount: function (view, ctx) {
      var el = App.el;

      function pair() {
        var a, b;
        if (Math.random() < 0.5) {
          var t, o;
          do { t = App.rand(1, 9); o = App.rand(1, 9); } while (t === o);
          a = t * 10 + o;
          b = o * 10 + t;
        } else {
          do { a = App.rand(10, 99); b = App.rand(10, 99); } while (a === b);
        }
        return App.shuffle([a, b]);
      }
      function tensWord(n) { var t = Math.floor(n / 10); return t === 1 ? '1 ten' : t + ' tens'; }

      function round() {
        var nums = pair();
        var big = Math.max(nums[0], nums[1]);
        var small = Math.min(nums[0], nums[1]);
        var locked = false;
        var ask = 'Which is bigger? ' + nums[0] + ' or ' + nums[1] + '?';

        view.innerHTML = '';
        var game = el('div', 'game');
        var row = el('div', 'prompt-row');
        row.appendChild(el('p', 'prompt', 'Which is bigger?'));
        var again = el('button', 'speak-btn', '🔊');
        again.setAttribute('aria-label', 'Hear again');
        again.addEventListener('click', function () { App.speech.speak(ask); });
        row.appendChild(again);

        var compare = el('div', 'compare');
        var pictures = [];
        nums.forEach(function (n) {
          var side = el('div', 'side');
          var b = el('button', 'choice ' + App.digits(n), String(n));
          b.style.color = App.color(n);
          b.setAttribute('aria-label', String(n));
          var pic = App.blocks(n);
          pic.hidden = true;
          pictures.push(pic);
          side.appendChild(b);
          side.appendChild(pic);
          compare.appendChild(side);
          b.addEventListener('click', function () {
            if (locked) return;
            if (n === big) {
              locked = true;
              b.classList.add('correct');
              pictures.forEach(function (p) { p.hidden = false; });
              App.sound.yay();
              App.speech.speak('Yes! ' + big + ' is bigger than ' + small + '!');
              App.celebrate();
              ctx.timeout(round, 3200);
            } else {
              App.replay(b, 'wiggle');
              App.sound.boop();
              pictures.forEach(function (p) { p.hidden = false; });
              var tip = Math.floor(big / 10) === Math.floor(small / 10)
                ? big + ' has more ones.'
                : big + ' has ' + tensWord(big) + '. ' + small + ' has ' + tensWord(small) + '.';
              App.speech.speak('Look! ' + tip + ' Which is bigger?');
            }
          });
        });

        game.appendChild(row);
        game.appendChild(compare);
        view.appendChild(game);
        App.speech.speak(ask);
      }

      round();
    }
  });
})();
