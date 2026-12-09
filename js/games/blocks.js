/* Tens and ones: rounds alternate between
   - "How many?": read a tens-and-ones picture, pick from 2 numbers, and
   - "Make 34!": build the number with +10 and +1 buttons. */
(function () {
  'use strict';

  App.register({
    id: 'blocks',
    title: 'Tens and ones',
    emoji: '🧱',
    section: 'big',
    mount: function (view, ctx) {
      var el = App.el;
      var last = 0;
      var build = false;

      function pickNumber() {
        var n;
        do { n = App.rand(11, 99); } while (n === last);
        last = n;
        return n;
      }
      function describe(n) {
        var t = Math.floor(n / 10), o = n % 10;
        return (t === 1 ? '1 ten' : t + ' tens') + (o ? ' and ' + (o === 1 ? '1 one' : o + ' ones') : '');
      }
      function header(text, say) {
        var row = el('div', 'prompt-row');
        row.appendChild(el('p', 'prompt', text));
        var again = el('button', 'speak-btn', '🔊');
        again.setAttribute('aria-label', 'Hear again');
        again.addEventListener('click', function () { App.speech.speak(say()); });
        row.appendChild(again);
        return row;
      }
      function next() {
        build = !build;
        if (build) buildRound(); else readRound();
      }

      function readRound() {
        var n = pickNumber();
        var alt = App.swapDigits(n);
        if (n % 10 === 0 || alt === n || alt < 10) alt = n + 10 <= 99 ? n + 10 : n - 10;
        var choices = App.shuffle([n, alt]);
        var locked = false;
        var ask = 'How many?';

        view.innerHTML = '';
        var game = el('div', 'game');
        game.appendChild(header('How many?', function () { return ask; }));
        game.appendChild(App.blocks(n));
        var box = el('div', 'choices two');
        choices.forEach(function (c) {
          var b = el('button', 'choice ' + App.digits(c), String(c));
          b.style.color = App.color(c);
          b.setAttribute('aria-label', String(c));
          b.addEventListener('click', function () {
            if (locked) return;
            if (c === n) {
              locked = true;
              b.classList.add('correct');
              App.sound.yay();
              App.speech.speak('Yes! ' + describe(n) + ' make ' + n + '!');
              App.celebrate();
              ctx.timeout(next, 3000);
            } else {
              App.replay(b, 'wiggle');
              App.sound.boop();
              App.speech.speak('Look again. ' + describe(n) + '. How many?');
            }
          });
          box.appendChild(b);
        });
        game.appendChild(box);
        view.appendChild(game);
        App.speech.speak('How many blocks?');
      }

      function buildRound() {
        var target = pickNumber();
        var cur = 0;
        var locked = false;
        var say = 'Make ' + target + '!';

        view.innerHTML = '';
        var game = el('div', 'game');
        var head = header('Make ', function () { return say; });
        var num = el('span', 'prompt-num', String(target));
        num.style.color = App.color(target);
        head.firstChild.appendChild(num);
        game.appendChild(head);
        var now = el('p', 'prompt small', 'You have 0');
        var area = el('div', 'build-area');
        area.appendChild(App.blocks(0));
        var btns = el('div', 'btn-row');
        var plus10 = el('button', 'next-btn', '+10');
        var plus1 = el('button', 'next-btn alt', '+1');
        var reset = el('button', 'next-btn ghost', '↺');
        reset.setAttribute('aria-label', 'Start over');
        btns.appendChild(plus10);
        btns.appendChild(plus1);
        btns.appendChild(reset);

        function update() {
          area.innerHTML = '';
          area.appendChild(App.blocks(cur));
          now.textContent = 'You have ' + cur;
        }
        function add(k) {
          if (locked) return;
          cur += k;
          update();
          App.sound.pop();
          if (cur === target) {
            locked = true;
            App.sound.yay();
            App.speech.speak('Yes! ' + describe(target) + ' make ' + target + '!');
            App.celebrate();
            ctx.timeout(next, 3000);
          } else if (cur > target) {
            locked = true;
            App.speech.speak(cur + '. Oops, too many! Let\'s start over.');
            ctx.timeout(function () { cur = 0; update(); locked = false; }, 2200);
          } else {
            App.speech.speak(cur);
          }
        }
        plus10.addEventListener('click', function () { add(10); });
        plus1.addEventListener('click', function () { add(1); });
        reset.addEventListener('click', function () { if (!locked) { cur = 0; update(); App.speech.speak(say); } });

        game.appendChild(now);
        game.appendChild(area);
        game.appendChild(btns);
        view.appendChild(game);
        App.speech.speak(say);
      }

      readRound();
    }
  });
})();
