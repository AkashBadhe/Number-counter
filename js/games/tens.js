/* Count by tens: each tap adds a carriage of 10 dots, and the voice counts 10, 20 ... 100. */
(function () {
  'use strict';

  App.register({
    id: 'tens',
    title: 'Count by tens',
    emoji: '🚂',
    section: 'big',
    mount: function (view, ctx) {
      var el = App.el;

      function start() {
        var tens = 0;
        view.innerHTML = '';
        var game = el('div', 'game fill');
        var total = el('div', 'total d2', '0');
        total.setAttribute('aria-live', 'polite');
        var label = el('p', 'prompt small', 'Tap +10 to add ten!');
        var yard = el('div', 'yard');
        var cars = [];
        for (var i = 0; i < 10; i++) {
          var c = el('span', 'carriage empty');
          c.style.setProperty('--dot', App.color(i + 1));
          yard.appendChild(c);
          cars.push(c);
        }
        var add = el('button', 'next-btn', '+10');
        add.setAttribute('aria-label', 'Add ten');

        function addTen() {
          if (tens >= 10) return;
          var car = cars[tens];
          tens++;
          car.classList.remove('empty');
          App.replay(car, 'pulse');
          total.textContent = String(tens * 10);
          total.className = 'total ' + App.digits(tens * 10);
          total.style.color = App.color(tens);
          App.replay(total, 'bounce');
          label.textContent = tens === 1 ? '1 ten' : tens + ' tens';
          App.sound.pop();
          if (tens < 10) {
            App.speech.speak(tens * 10);
          } else {
            add.textContent = 'Again ▶';
            label.textContent = '10 tens make 100!';
            App.sound.yay();
            App.speech.speak('100! 10 tens make 100!');
            App.celebrate();
          }
        }

        add.addEventListener('click', function () { if (tens >= 10) start(); else addTen(); });
        yard.addEventListener('click', addTen);

        game.appendChild(total);
        game.appendChild(label);
        game.appendChild(yard);
        game.appendChild(add);
        view.appendChild(game);
        App.speech.speak("Let's count by tens!");
      }

      start();
    }
  });
})();
