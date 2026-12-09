/* Tap to color: pick a colour, tap a part of the picture to fill it. No right or wrong. */
(function () {
  'use strict';
  var P = App.paint;

  App.register({
    id: 'tapcolor',
    title: 'Tap to color',
    emoji: '🖍️',
    section: 'colors',
    mount: function (view, ctx) {
      var el = App.el;
      var picIndex = 0;
      var color = P.palette[0];

      function show() {
        var pic = P.pictures[picIndex];
        view.innerHTML = '';
        var game = el('div', 'game fill paint-game');

        var head = el('div', 'prompt-row');
        var prev = P.iconBtn('◀', 'Previous picture');
        var next = P.iconBtn('▶', 'Next picture');
        var clear = P.iconBtn('🧽', 'Clear');
        // Buttons only (no title text) so the row never wraps; the voice says the picture.
        head.classList.add('tools');
        head.setAttribute('aria-label', 'Color the ' + pic.title);
        head.appendChild(prev);
        head.appendChild(clear);
        head.appendChild(next);

        var wrap = el('div', 'pic-wrap');
        var drawn = P.drawPicture(pic);
        wrap.appendChild(drawn.svg);

        var pal = P.makePalette(P.palette, function (c) {
          color = c;
          App.sound.pop();
          App.speech.speak(c.name + '!');
        });
        pal.select(P.palette.indexOf(color));

        drawn.svg.addEventListener('click', function (e) {
          var r = e.target.closest('.region');
          if (!r) return;
          r.setAttribute('fill', color.hex);
          App.replay(r, 'bounce');
          App.sound.pop();
        });
        prev.addEventListener('click', function () { picIndex = (picIndex + P.pictures.length - 1) % P.pictures.length; show(); });
        next.addEventListener('click', function () { picIndex = (picIndex + 1) % P.pictures.length; show(); });
        clear.addEventListener('click', function () {
          drawn.regions.forEach(function (r) { r.setAttribute('fill', '#ffffff'); });
          App.sound.boop();
        });

        game.appendChild(head);
        game.appendChild(wrap);
        game.appendChild(pal.el);
        view.appendChild(game);
        App.speech.speak('Color the ' + pic.title + '! Pick a color, then tap.');
      }

      show();
    }
  });
})();
