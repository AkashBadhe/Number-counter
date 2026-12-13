/* Count the things: tap each picture to count it, then see and hear the total.
   Settings: "Numbers up to" 5 / 10 / 20 (saved). More than 5 pictures are laid out in
   rows of 5 (like a ten-frame) so groups of five are easy to see. */
(function () {
  'use strict';
  var RANGES = [5, 10, 20];

  function getMax() {
    var v = parseInt(App.store.get('thingsMax'), 10);
    return RANGES.indexOf(v) >= 0 ? v : 5;
  }

  App.register({
    id: 'things',
    title: 'Count the things',
    emoji: '🍎',
    mount: function (view, ctx) {
      var el = App.el;
      var lastN = 0;
      var lastThing = null;
      var select = document.getElementById('things-max');
      select.value = String(getMax());
      ctx.listen(select, 'change', function () {
        App.store.set('thingsMax', select.value);
        App.closeDrawer(false);
        lastN = 0;
        round();
      });

      function round() {
        var max = getMax();
        // With a bigger range, mostly pick numbers above the previous range so the
        // new, bigger numbers actually come up (e.g. 11-20 most of the time for 20).
        var low = max === 20 && Math.random() < 0.7 ? 11 : max === 10 && Math.random() < 0.7 ? 6 : 1;
        var n;
        do { n = App.rand(low, max); } while (n === lastN);
        lastN = n;
        var thing;
        do { thing = App.pick(App.things); } while (thing === lastThing);
        lastThing = thing;

        var counted = 0;
        view.innerHTML = '';
        var game = el('div', 'game');
        var prompt = el('p', 'prompt', 'Tap each ' + thing.one + ' to count!');
        var items = el('div', 'items' + (n > 5 ? ' rows5' : '') + (n > 10 ? ' lots' : ''));
        var result = el('div', 'result' + (n > 10 ? ' side' : ''));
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
