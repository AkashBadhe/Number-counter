/* Pop it: rainbow "pop it" fidget toys in several shapes. Press a bubble and it pops in,
   with a pop sound and the count said out loud. When every bubble is in, the toy flips
   over and all the bubbles stand up again. ◀ ▶ change the shape (remembered). */
(function () {
  'use strict';
  // 1 = bubble, 0 = empty. Each row gets its own rainbow colour, red at the top.
  var SHAPES = [
    { name: 'bear', grid: [
      '10001',
      '11111',
      '01110',
      '11111',
      '11111',
      '11111'] },
    { name: 'heart', grid: [
      '0110110',
      '1111111',
      '1111111',
      '0111110',
      '0011100',
      '0001000'] },
    { name: 'star', grid: [
      '0001000',
      '0011100',
      '1111111',
      '0111110',
      '0011100',
      '0110110',
      '1100011'] },
    // Cat face: pointed ears, gaps for the eyes and nose.
    { name: 'cat', grid: [
      '1000001',
      '1100011',
      '1111111',
      '1101011',
      '1111111',
      '1110111',
      '0111110'] },
    // Butterfly: two wings each side of a body.
    { name: 'butterfly', grid: [
      '1100011',
      '1110111',
      '1111111',
      '0111110',
      '1111111',
      '1110111',
      '1100011'] },
    { name: 'circle', grid: [
      '011110',
      '111111',
      '111111',
      '111111',
      '111111',
      '011110'] },
    { name: 'square', grid: [
      '11111',
      '11111',
      '11111',
      '11111',
      '11111'] }
  ];
  var RED = 2, PURPLE = 275;

  App.register({
    id: 'popit',
    title: 'Pop it!',
    emoji: '🫧',
    section: 'big',
    mount: function (view, ctx) {
      var el = App.el;
      var shapeNo = Math.max(0, SHAPES.map(function (s) { return s.name; }).indexOf(App.store.get('popitShape')));
      var count = 0, total = 0;
      var flipping = false;
      var bubbles = [];

      view.innerHTML = '';
      var game = el('div', 'game fill popit-game');
      var head = el('div', 'prompt-row');
      var prev = el('button', 'speak-btn', '◀');
      prev.setAttribute('aria-label', 'Previous shape');
      var counter = el('span', 'popit-count', '0');
      counter.setAttribute('aria-live', 'polite');
      var next = el('button', 'speak-btn', '▶');
      next.setAttribute('aria-label', 'Next shape');
      var flip = el('button', 'speak-btn', '🔄');
      flip.setAttribute('aria-label', 'Flip it over');
      head.appendChild(prev);
      head.appendChild(counter);
      head.appendChild(next);
      head.appendChild(flip);
      var wrap = el('div', 'popit-wrap');
      var board = el('div', 'popit');
      wrap.appendChild(board);
      game.appendChild(head);
      game.appendChild(wrap);
      view.appendChild(game);

      function build() {
        var shape = SHAPES[shapeNo];
        var g = shape.grid;
        var rows = g.length, cols = g[0].length;
        var on = function (r, c) { return r >= 0 && r < rows && c >= 0 && c < cols && g[r][c] === '1'; };
        board.innerHTML = '';
        board.style.setProperty('--cols', cols);
        board.style.setProperty('--rows', rows);
        board.setAttribute('aria-label', shape.name + ' pop it');
        bubbles = [];
        for (var r = 0; r < rows; r++) {
          var hue = Math.round(RED + (PURPLE - RED) * (rows === 1 ? 0 : r / (rows - 1)));
          for (var c = 0; c < cols; c++) {
            if (!on(r, c)) { board.appendChild(el('div', 'gap')); continue; }
            var cell = el('div', 'tray');
            cell.style.setProperty('--h', hue);
            // Round the outside corners so the outline looks moulded, not tiled.
            var up = on(r - 1, c), down = on(r + 1, c), left = on(r, c - 1), right = on(r, c + 1);
            var R = '42%';
            cell.style.borderRadius = [
              !up && !left ? R : 0, !up && !right ? R : 0,
              !down && !right ? R : 0, !down && !left ? R : 0
            ].join(' ');
            cell.appendChild(makeBubble());
            board.appendChild(cell);
          }
        }
        total = bubbles.length;
        reset();
      }

      function makeBubble() {
        var b = el('button', 'bubble');
        b.setAttribute('aria-label', 'Bubble');
        // Sink on touch-down for an instant feel; count on the tap (click) so the
        // browser allows speech even on the very first press.
        // Two-stage feel like the real toy: a light tick as the finger pushes in, then a
        // sharper snap when the bubble pops through.
        b.addEventListener('pointerdown', function () {
          if (flipping || b.classList.contains('in')) return;
          b.classList.add('down');
          App.haptics.press();
        });
        b.addEventListener('pointerleave', function () { b.classList.remove('down'); });
        b.addEventListener('click', function () { b.classList.remove('down'); press(b); });
        bubbles.push(b);
        return b;
      }

      function reset() {
        bubbles.forEach(function (b) { b.classList.remove('in'); b.setAttribute('aria-pressed', 'false'); });
        count = 0;
        counter.textContent = '0';
        counter.style.color = '';
      }

      function press(b) {
        if (flipping || b.classList.contains('in')) return;
        b.classList.add('in');
        b.setAttribute('aria-pressed', 'true');
        count++;
        counter.textContent = String(count);
        counter.style.color = App.color(count);
        App.replay(counter, 'bounce');
        App.sound.pop();
        App.haptics.pop();
        if (count === total) {
          ctx.timeout(App.haptics.success, 120);
          App.sound.yay();
          App.speech.speak(count + '! You popped them all! Flip it over!');
          App.celebrate();
          ctx.timeout(doFlip, 2200);
        } else {
          App.speech.speak(count);
        }
      }

      function doFlip() {
        if (flipping) return;
        flipping = true;
        App.replay(board, 'flip');
        App.sound.whoosh();
        App.haptics.flip();
        // Halfway through the turn, all bubbles stand up again and the count restarts.
        ctx.timeout(reset, 350);
        ctx.timeout(function () { flipping = false; App.speech.speak("Let's pop again!"); }, 750);
      }

      function change(step) {
        if (flipping) return;
        shapeNo = (shapeNo + step + SHAPES.length) % SHAPES.length;
        App.store.set('popitShape', SHAPES[shapeNo].name);
        build();
        App.replay(board, 'fadein');
        App.sound.pop();
        App.speech.speak('A ' + SHAPES[shapeNo].name + '!');
      }

      flip.addEventListener('click', doFlip);
      prev.addEventListener('click', function () { change(-1); });
      next.addEventListener('click', function () { change(1); });

      build();
      App.speech.speak('A ' + SHAPES[shapeNo].name + '! Press the bubbles and count them!');
    }
  });
})();
