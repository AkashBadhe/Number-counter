/* How many?: see a group of pictures, pick how many there are (2 choices).
   A wrong answer counts the pictures together out loud, then asks again. */
(function () {
  'use strict';

  App.register({
    id: 'howmany',
    title: 'How many?',
    emoji: '🦆',
    mount: function (view, ctx) {
      var el = App.el;
      var lastN = 0;
      var lastThing = null;

      function round() {
        var n;
        do { n = App.rand(1, 5); } while (n === lastN);
        lastN = n;
        var thing;
        do { thing = App.pick(App.things); } while (thing === lastThing);
        lastThing = thing;
        var other;
        do { other = App.rand(1, 5); } while (other === n);
        var choices = App.shuffle([n, other]);
        var locked = false;
        var ask = 'How many ' + thing.many + '?';

        view.innerHTML = '';
        var game = el('div', 'game');
        var row = el('div', 'prompt-row');
        row.appendChild(el('p', 'prompt', ask));
        var again = el('button', 'speak-btn', '🔊');
        again.setAttribute('aria-label', 'Hear again');
        again.addEventListener('click', function () { if (!locked) App.speech.speak(ask); });
        row.appendChild(again);

        var items = el('div', 'items');
        var pics = [];
        for (var i = 0; i < n; i++) {
          var p = el('span', 'item still');
          p.appendChild(el('span', 'pic', thing.e));
          var badge = el('span', 'badge');
          badge.hidden = true;
          p.appendChild(badge);
          items.appendChild(p);
          pics.push(p);
        }

        var box = el('div', 'choices two');
        choices.forEach(function (c) {
          var b = el('button', 'choice', String(c));
          b.style.color = App.color(c);
          b.setAttribute('aria-label', String(c));
          b.addEventListener('click', function () {
            if (locked) return;
            if (c === n) {
              locked = true;
              b.classList.add('correct');
              App.sound.yay();
              App.speech.speak('Yes! ' + App.named(thing, n) + '!');
              App.celebrate();
              ctx.timeout(round, 2600);
            } else {
              App.replay(b, 'wiggle');
              App.sound.boop();
              countTogether();
            }
          });
          box.appendChild(b);
        });

        function countTogether() {
          locked = true;
          App.speech.speak("Let's count together!");
          var start = 1600;
          var step = 1000;
          pics.forEach(function (p, i) {
            ctx.timeout(function () {
              var badge = p.querySelector('.badge');
              badge.textContent = i + 1;
              badge.style.background = App.color(i + 1);
              badge.hidden = false;
              App.replay(p, 'bounce');
              App.sound.pop();
              App.speech.speak(i + 1);
            }, start + i * step);
          });
          ctx.timeout(function () {
            pics.forEach(function (p) { p.querySelector('.badge').hidden = true; });
            locked = false;
            App.speech.speak(ask);
          }, start + n * step + 600);
        }

        game.appendChild(row);
        game.appendChild(items);
        game.appendChild(box);
        view.appendChild(game);
        App.speech.speak(ask);
      }

      round();
    }
  });
})();
