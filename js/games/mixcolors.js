/* Mix colors: tap two paint pots (red, yellow, blue) and see what colour they make. */
(function () {
  'use strict';
  var P = App.paint;
  var MIX = {
    'red+yellow': 'orange',
    'blue+red': 'purple',
    'blue+yellow': 'green'
  };

  App.register({
    id: 'mixcolors',
    title: 'Mix colors',
    emoji: '🧪',
    section: 'colors',
    mount: function (view, ctx) {
      var el = App.el;
      var pots = ['red', 'yellow', 'blue'].map(function (n) { return { name: n, hex: P.hex(n) }; });
      var picked = [];
      var busy = false;

      view.innerHTML = '';
      var game = el('div', 'game');
      var prompt = el('p', 'prompt', 'Tap two colors!');
      var row = el('div', 'pots');
      var buttons = pots.map(function (c) {
        var b = el('button', 'pot');
        b.style.setProperty('--pot', c.hex);
        b.setAttribute('aria-label', c.name);
        b.appendChild(el('span', 'pot-name', c.name));
        b.addEventListener('click', function () { pick(c, b); });
        row.appendChild(b);
        return b;
      });
      var bowl = el('div', 'bowl');
      bowl.setAttribute('aria-live', 'polite');
      var sum = el('p', 'prompt small mix-sum', ' ');

      function pick(c, b) {
        if (busy) return;
        picked.push(c);
        b.classList.add('picked');
        App.replay(b, 'bounce');
        App.sound.pop();
        if (picked.length === 1) {
          bowl.style.background = c.hex;
          bowl.className = 'bowl half';
          sum.textContent = c.name + ' + ?';
          App.speech.speak(c.name + '!');
          return;
        }
        busy = true;
        var a = picked[0].name, z = picked[1].name;
        var key = [a, z].sort().join('+');
        var result = a === z ? a : MIX[key];
        bowl.className = 'bowl';
        bowl.style.background = 'linear-gradient(90deg, ' + P.hex(a) + ' 50%, ' + P.hex(z) + ' 50%)';
        sum.textContent = a + ' + ' + z + ' = ?';
        ctx.timeout(function () {
          bowl.style.background = P.hex(result);
          App.replay(bowl, 'swirl');
          sum.textContent = a + ' + ' + z + ' = ' + result;
          sum.style.color = P.hex(result);
          App.sound.yay();
          App.speech.speak(a === z ? a + ' and ' + z + ' stay ' + result + '!' : a + ' and ' + z + ' make ' + result + '!');
          if (a !== z) App.celebrate();
        }, 700);
        ctx.timeout(function () {
          picked = [];
          busy = false;
          buttons.forEach(function (x) { x.classList.remove('picked'); });
        }, 2600);
      }

      game.appendChild(prompt);
      game.appendChild(row);
      game.appendChild(bowl);
      game.appendChild(sum);
      view.appendChild(game);
      App.speech.speak("Let's mix colors! Tap two colors.");
    }
  });
})();
