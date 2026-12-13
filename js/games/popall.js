/* Balloon popper (no limit): balloons keep coming and every pop is counted out loud,
   on past 10, 50, 100 ... Every ten gets a cheer, 100 gets a big celebration.
   The ↺ button starts the count again from 0. */
(function () {
  'use strict';
  var SPAWN_MS = 800;

  App.register({
    id: 'popall',
    title: 'Balloon popper',
    emoji: '🎈',
    section: 'big',
    mount: function (view, ctx) {
      var el = App.el;
      var count = 0;

      view.innerHTML = '';
      var sky = el('div', 'sky');
      var counter = el('div', 'pop-count', 'Pop, pop, pop!');
      counter.setAttribute('aria-live', 'polite');
      var restart = el('button', 'speak-btn sky-restart', '↺');
      restart.setAttribute('aria-label', 'Start counting again');
      restart.addEventListener('click', function () {
        count = 0;
        counter.textContent = '0';
        counter.style.color = '';
        App.replay(counter, 'bounce');
        App.sound.boop();
        App.speech.speak('Start again! Zero!');
      });
      sky.appendChild(counter);
      sky.appendChild(restart);
      view.appendChild(sky);

      function spawn() {
        var b = el('button', 'balloon');
        b.setAttribute('aria-label', 'Balloon');
        b.style.left = App.rand(4, 74) + '%';
        b.style.setProperty('--hue', App.rand(0, 359));
        b.style.setProperty('--dur', (App.rand(55, 80) / 10) + 's');
        var popped = false;
        function pop(e) {
          if (e && e.cancelable) e.preventDefault();
          if (popped) return;
          popped = true;
          count++;
          b.style.transform = getComputedStyle(b).transform;
          b.classList.add('popped');
          b.textContent = count;
          counter.textContent = String(count);
          counter.style.color = App.color(Math.ceil(count / 10));
          App.replay(counter, 'bounce');
          App.sound.pop();
          setTimeout(function () { b.remove(); }, 450);
          if (count % 100 === 0) {
            App.sound.yay();
            App.speech.speak(count + '! Wow, ' + count + ' balloons!');
            App.celebrate();
          } else if (count % 10 === 0) {
            App.sound.yay();
            App.speech.speak(count + '! Great!');
          } else {
            App.speech.speak(count);
          }
        }
        b.addEventListener('pointerdown', pop);
        b.addEventListener('click', pop);
        b.addEventListener('animationend', function () { if (!popped) b.remove(); });
        sky.appendChild(b);
      }

      spawn();
      ctx.interval(spawn, SPAWN_MS);
      App.speech.speak('Pop as many balloons as you can!');
    }
  });
})();
