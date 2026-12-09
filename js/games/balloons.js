/* Pop the balloons: balloons float up, each pop is counted out loud, up to GOAL. */
(function () {
  'use strict';
  var GOAL = 10;
  var SPAWN_MS = 1000;

  App.register({
    id: 'balloons',
    title: 'Pop the balloons',
    emoji: '🎈',
    mount: function (view, ctx) {
      var el = App.el;

      function start() {
        var count = 0;
        var done = false;
        view.innerHTML = '';
        var sky = el('div', 'sky');
        var counter = el('div', 'pop-count', 'Pop the balloons!');
        counter.setAttribute('aria-live', 'polite');
        sky.appendChild(counter);
        view.appendChild(sky);

        function spawn() {
          if (done) return;
          var b = el('button', 'balloon');
          b.setAttribute('aria-label', 'Balloon');
          b.style.left = App.rand(4, 74) + '%';
          b.style.setProperty('--hue', App.rand(0, 359));
          b.style.setProperty('--dur', (App.rand(55, 80) / 10) + 's');
          var popped = false;
          function pop(e) {
            if (e && e.cancelable) e.preventDefault();
            if (popped || done) return;
            popped = true;
            count++;
            // Freeze the balloon where it is, then burst it and show the count on it.
            b.style.transform = getComputedStyle(b).transform;
            b.classList.add('popped');
            b.textContent = count;
            counter.textContent = String(count);
            counter.style.color = App.color(count);
            App.replay(counter, 'bounce');
            App.sound.pop();
            App.speech.speak(count);
            setTimeout(function () { b.remove(); }, 450);
            if (count >= GOAL) { done = true; ctx.timeout(finish, 900); }
          }
          b.addEventListener('pointerdown', pop);
          b.addEventListener('click', pop);
          b.addEventListener('animationend', function () { if (!popped) b.remove(); });
          sky.appendChild(b);
        }

        function finish() {
          clearInterval(spawner);
          sky.classList.add('finished');
          var panel = el('div', 'result-panel');
          var num = el('span', 'big-num', String(GOAL));
          num.style.color = App.color(GOAL);
          panel.appendChild(num);
          panel.appendChild(el('p', 'prompt', 'You popped ' + GOAL + ' balloons!'));
          var again = el('button', 'next-btn', 'Again ▶');
          again.addEventListener('click', start);
          panel.appendChild(again);
          sky.appendChild(panel);
          App.sound.yay();
          App.speech.speak('You popped ' + GOAL + ' balloons!');
          App.celebrate();
        }

        spawn();
        var spawner = ctx.interval(spawn, SPAWN_MS);
        App.speech.speak('Pop the balloons!');
      }

      start();
    }
  });
})();
