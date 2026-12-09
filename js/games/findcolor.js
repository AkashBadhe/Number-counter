/* Find the color: "Find the red balloon!" among 3 objects of different colours. */
(function () {
  'use strict';
  var P = App.paint;

  App.register({
    id: 'findcolor',
    title: 'Find the color',
    emoji: '🌈',
    section: 'colors',
    mount: function (view, ctx) {
      var el = App.el;
      var last = null;

      function round() {
        var colors = App.shuffle(P.palette).slice(0, 3);
        var target = colors[App.rand(0, 2)];
        if (last && target.name === last) { target = colors[(colors.indexOf(target) + 1) % 3]; }
        last = target.name;
        var shape = App.pick(P.shapes);
        var locked = false;
        var ask = 'Find the ' + target.name + ' ' + shape.one + '!';

        view.innerHTML = '';
        var game = el('div', 'game');
        var row = el('div', 'prompt-row');
        var prompt = el('p', 'prompt', 'Find ');
        var word = el('span', 'prompt-num color-word', target.name);
        word.style.color = target.hex;
        prompt.appendChild(word);
        row.appendChild(prompt);
        var again = P.iconBtn('🔊', 'Hear again');
        again.addEventListener('click', function () { App.speech.speak(ask); });
        row.appendChild(again);

        var box = el('div', 'choices');
        colors.forEach(function (c) {
          var b = el('button', 'choice shape-choice');
          b.setAttribute('aria-label', c.name + ' ' + shape.one);
          b.appendChild(P.drawShape(shape, c.hex).svg);
          b.addEventListener('click', function () {
            if (locked) return;
            if (c === target) {
              locked = true;
              b.classList.add('correct');
              App.sound.yay();
              App.speech.speak('Yes! ' + c.name + '!');
              App.celebrate();
              ctx.timeout(round, 2200);
            } else {
              App.replay(b, 'wiggle');
              App.sound.boop();
              App.speech.speak('That is ' + c.name + '. ' + ask);
            }
          });
          box.appendChild(b);
        });

        game.appendChild(row);
        game.appendChild(box);
        view.appendChild(game);
        App.speech.speak(ask);
      }

      round();
    }
  });
})();
