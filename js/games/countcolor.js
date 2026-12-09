/* Count and color: "Color 4 apples!" Each tap colours one picture and counts it. */
(function () {
  'use strict';
  var P = App.paint;

  App.register({
    id: 'countcolor',
    title: 'Count and color',
    emoji: '🍎',
    section: 'colors',
    mount: function (view, ctx) {
      var el = App.el;
      var lastN = 0;

      function round() {
        var n;
        do { n = App.rand(1, 5); } while (n === lastN);
        lastN = n;
        var total = Math.min(6, n + App.rand(1, 2));
        var shape = App.pick(P.shapes);
        var color = App.pick(P.palette.filter(function (c) { return c.name !== 'brown'; }));
        var done = 0;
        var locked = false;
        var ask = 'Color ' + n + ' ' + (n === 1 ? shape.one : shape.many) + ' ' + color.name + '!';

        view.innerHTML = '';
        var game = el('div', 'game');
        var row = el('div', 'prompt-row');
        var prompt = el('p', 'prompt', 'Color ');
        var num = el('span', 'prompt-num', String(n));
        num.style.color = color.hex;
        prompt.appendChild(num);
        prompt.appendChild(document.createTextNode(' ' + (n === 1 ? shape.one : shape.many) + '!'));
        row.appendChild(prompt);
        var again = P.iconBtn('🔊', 'Hear again');
        again.addEventListener('click', function () { App.speech.speak(ask); });
        row.appendChild(again);

        var items = el('div', 'items shapes');
        for (var i = 0; i < total; i++) {
          (function () {
            var b = el('button', 'item shape-btn');
            b.setAttribute('aria-label', shape.one);
            var s = P.drawShape(shape);
            b.appendChild(s.svg);
            var badge = el('span', 'badge');
            badge.hidden = true;
            b.appendChild(badge);
            b.addEventListener('click', function () {
              App.replay(b, 'bounce');
              if (locked || b.classList.contains('done')) { App.sound.pop(); return; }
              done++;
              b.classList.add('done');
              s.body.setAttribute('fill', color.hex);
              badge.textContent = done;
              badge.style.background = App.color(done);
              badge.hidden = false;
              App.sound.pop();
              App.speech.speak(done);
              if (done === n) {
                locked = true;
                ctx.timeout(function () {
                  prompt.textContent = n + ' ' + color.name + ' ' + (n === 1 ? shape.one : shape.many) + '!';
                  App.sound.yay();
                  App.speech.speak('Yes! ' + n + ' ' + color.name + ' ' + (n === 1 ? shape.one : shape.many) + '!');
                  App.celebrate();
                  nextBtn.hidden = false;
                }, 700);
              }
            });
            items.appendChild(b);
          })();
        }
        var nextBtn = el('button', 'next-btn', 'Again ▶');
        nextBtn.hidden = true;
        nextBtn.addEventListener('click', round);

        game.appendChild(row);
        game.appendChild(items);
        game.appendChild(nextBtn);
        view.appendChild(game);
        App.speech.speak(ask);
      }

      round();
    }
  });
})();
