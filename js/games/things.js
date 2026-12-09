/* Count the things: tap each picture to count it, then see and hear the total. */
(function () {
  'use strict';

  App.register({
    id: 'things',
    title: 'Count the things',
    emoji: '🍎',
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

        var counted = 0;
        view.innerHTML = '';
        var game = el('div', 'game');
        var prompt = el('p', 'prompt', 'Tap each ' + thing.one + ' to count!');
        var items = el('div', 'items');
        var result = el('div', 'result');
        result.hidden = true;

        for (var i = 0; i < n; i++) items.appendChild(makeItem());

        function makeItem() {
          var b = el('button', 'item');
          b.setAttribute('aria-label', thing.one);
          b.appendChild(el('span', 'pic', thing.e));
          var badge = el('span', 'badge');
          badge.hidden = true;
          b.appendChild(badge);
          b.addEventListener('click', function () {
            App.replay(b, 'bounce');
            if (b.classList.contains('done')) { App.sound.pop(); return; }
            counted++;
            b.classList.add('done');
            badge.textContent = counted;
            badge.style.background = App.color(counted);
            badge.hidden = false;
            App.sound.pop();
            App.speech.speak(counted);
            if (counted === n) ctx.timeout(finish, 800);
          });
          return b;
        }

        function finish() {
          prompt.textContent = App.named(thing, n) + '!';
          var num = el('span', 'big-num', String(n));
          num.style.color = App.color(n);
          result.appendChild(num);
          var next = el('button', 'next-btn', 'Again ▶');
          next.addEventListener('click', round);
          result.appendChild(next);
          result.hidden = false;
          App.sound.yay();
          App.speech.speak(App.named(thing, n) + '!');
          App.celebrate();
        }

        game.appendChild(prompt);
        game.appendChild(items);
        game.appendChild(result);
        view.appendChild(game);
        App.speech.speak("Let's count the " + thing.many + '!');
      }

      round();
    }
  });
})();
