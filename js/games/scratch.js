/* Scratch to reveal: rub the grey layer away to find a hidden number (with that many
   stars under it). When most of it is gone, the number is said out loud. */
(function () {
  'use strict';
  var REVEAL_AT = 0.5;

  App.register({
    id: 'scratch',
    title: 'Scratch to reveal',
    emoji: '🎁',
    section: 'colors',
    mount: function (view, ctx) {
      var el = App.el;
      var last = 0;

      function round() {
        var n;
        do { n = App.rand(1, 10); } while (n === last);
        last = n;
        var revealed = false;

        view.innerHTML = '';
        var game = el('div', 'game fill');
        var prompt = el('p', 'prompt', 'Rub to find the number!');
        var wrap = el('div', 'scratch-wrap');
        var hidden = el('div', 'hidden-card');
        var num = el('span', 'hidden-num', String(n));
        num.style.color = App.color(n);
        hidden.appendChild(num);
        // Stars in rows of up to 5 (like a ten-frame), so 9 or 10 never run off the card.
        var stars = el('span', 'hidden-stars');
        stars.setAttribute('aria-label', n + (n === 1 ? ' star' : ' stars'));
        for (var s = 0; s < n; s++) stars.appendChild(el('span', 'star', '⭐'));
        hidden.appendChild(stars);
        var canvas = el('canvas', 'scratch-cover');
        canvas.setAttribute('aria-label', 'Rub here');
        wrap.appendChild(hidden);
        wrap.appendChild(canvas);
        var next = el('button', 'next-btn', 'Again ▶');
        next.hidden = true;
        next.addEventListener('click', round);
        game.appendChild(prompt);
        game.appendChild(wrap);
        game.appendChild(next);
        view.appendChild(game);

        var c2d = canvas.getContext('2d', { willReadFrequently: true });
        var w = 0, h = 0, dpr = 1, lastPt = null, moves = 0;

        function cover() {
          var r = wrap.getBoundingClientRect();
          dpr = window.devicePixelRatio || 1;
          w = canvas.width = Math.max(1, Math.round(r.width * dpr));
          h = canvas.height = Math.max(1, Math.round(r.height * dpr));
          c2d.globalCompositeOperation = 'source-over';
          c2d.fillStyle = '#9fb3c8';
          c2d.fillRect(0, 0, w, h);
          c2d.fillStyle = 'rgba(255,255,255,.55)';
          c2d.font = Math.round(Math.min(w, h) * 0.09) + 'px sans-serif';
          c2d.textAlign = 'center';
          c2d.textBaseline = 'middle';
          for (var y = 0.15; y < 1; y += 0.24) {
            for (var x = 0.15; x < 1; x += 0.24) c2d.fillText('✦', x * w, y * h);
          }
        }
        function rub(e) {
          var r = canvas.getBoundingClientRect();
          var p = [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr];
          c2d.globalCompositeOperation = 'destination-out';
          c2d.lineWidth = Math.min(w, h) * 0.16;
          c2d.lineCap = 'round';
          c2d.beginPath();
          c2d.moveTo((lastPt || p)[0], (lastPt || p)[1]);
          c2d.lineTo(p[0] + 0.1, p[1]);
          c2d.stroke();
          lastPt = p;
          if (++moves % 6 === 0) check();
        }
        function check() {
          if (revealed) return;
          var data = c2d.getImageData(0, 0, w, h).data;
          var step = Math.max(4, Math.round(Math.min(w, h) / 40));
          var clear = 0, total = 0;
          for (var y = 0; y < h; y += step) {
            for (var x = 0; x < w; x += step) {
              total++;
              if (data[(y * w + x) * 4 + 3] < 40) clear++;
            }
          }
          if (clear / total >= REVEAL_AT) reveal();
        }
        function reveal() {
          revealed = true;
          canvas.classList.add('gone');
          prompt.textContent = "It's " + n + '!';
          App.replay(num, 'bounce');
          App.sound.yay();
          App.speech.speak("It's " + n + '! ' + n + (n === 1 ? ' star!' : ' stars!'));
          App.celebrate();
          next.hidden = false;
        }

        canvas.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          canvas.setPointerCapture(e.pointerId);
          lastPt = null;
          rub(e);
        });
        canvas.addEventListener('pointermove', function (e) { if (lastPt) rub(e); });
        canvas.addEventListener('pointerup', function () { lastPt = null; check(); });
        canvas.addEventListener('pointercancel', function () { lastPt = null; });

        cover();
        App.speech.speak('Rub, rub, rub! What number is hiding?');
      }

      round();
    }
  });
})();
