/* Color by number: each part shows a number, each colour has a number. Pick the colour,
   tap the parts with its number. A wrong colour wiggles and the voice explains. */
(function () {
  'use strict';
  var P = App.paint;

  App.register({
    id: 'bynumber',
    title: 'Color by number',
    emoji: '🎨',
    section: 'colors',
    mount: function (view, ctx) {
      var el = App.el;
      var picIndex = 0;

      function show() {
        var pic = P.pictures[picIndex];
        // Number the picture's colours 1, 2, 3 ... in the order they first appear.
        var names = [];
        pic.regions.forEach(function (r) { if (names.indexOf(r.c) < 0) names.push(r.c); });
        var colors = names.map(function (n) { return { name: n, hex: P.hex(n) }; });
        var numbers = pic.regions.map(function (r) { return names.indexOf(r.c) + 1; });
        var current = 0;
        var left = pic.regions.length;

        view.innerHTML = '';
        var game = el('div', 'game fill paint-game');
        var head = el('div', 'prompt-row');
        var title = el('p', 'prompt', 'Color by number!');
        var next = P.iconBtn('▶', 'Next picture');
        head.appendChild(title);
        head.appendChild(next);

        var wrap = el('div', 'pic-wrap');
        var drawn = P.drawPicture(pic, { numbers: numbers });
        wrap.appendChild(drawn.svg);

        var pal = P.makePalette(colors, function (c, i) {
          current = i;
          App.sound.pop();
          App.speech.speak((i + 1) + ' is ' + c.name + '!');
        }, { numbers: colors.map(function (_, i) { return i + 1; }) });
        pal.select(0);

        drawn.svg.addEventListener('click', function (e) {
          var r = e.target.closest('.region');
          if (!r || r.classList.contains('done')) return;
          var i = +r.getAttribute('data-r');
          var need = numbers[i] - 1;
          if (need !== current) {
            App.replay(r, 'wiggle');
            App.sound.boop();
            App.speech.speak('This one is ' + (need + 1) + '. ' + (need + 1) + ' is ' + colors[need].name + '!');
            return;
          }
          r.setAttribute('fill', colors[need].hex);
          r.classList.add('done');
          drawn.labels[i].classList.add('done');
          App.replay(r, 'bounce');
          App.sound.pop();
          left--;
          if (left === 0) {
            title.textContent = 'You did it!';
            App.sound.yay();
            App.speech.speak('You did it! A ' + pic.title + '!');
            App.celebrate();
            App.replay(next, 'bounce');
          }
        });
        next.addEventListener('click', function () { picIndex = (picIndex + 1) % P.pictures.length; show(); });

        game.appendChild(head);
        game.appendChild(wrap);
        game.appendChild(pal.el);
        view.appendChild(game);
        App.speech.speak('Pick a number color, then find that number!');
      }

      show();
    }
  });
})();
