/* Finger painting: draw freely with a finger. Colours, thin/thick brush, undo, clear. */
(function () {
  'use strict';
  var P = App.paint;

  App.register({
    id: 'fingerpaint',
    title: 'Finger painting',
    emoji: '🖐️',
    section: 'colors',
    mount: function (view, ctx) {
      var el = App.el;
      var color = P.palette[4];
      var thick = true;
      var strokes = [];
      var live = null;

      view.innerHTML = '';
      var game = el('div', 'game fill paint-game');
      var head = el('div', 'prompt-row tools');
      var undo = P.iconBtn('↩️', 'Undo');
      var clear = P.iconBtn('🧽', 'Clear');
      var brush = P.iconBtn('🖌️', 'Brush size');
      brush.classList.add('brush-thick');
      head.appendChild(undo);
      head.appendChild(brush);
      head.appendChild(clear);

      var wrap = el('div', 'canvas-wrap');
      var canvas = el('canvas', 'paper');
      canvas.setAttribute('aria-label', 'Drawing paper');
      wrap.appendChild(canvas);
      var c2d = canvas.getContext('2d');

      var pal = P.makePalette(P.palette, function (c) {
        color = c;
        App.sound.pop();
        App.speech.speak(c.name + '!');
      });
      pal.el.classList.add('one-row');
      pal.select(P.palette.indexOf(color));

      game.appendChild(head);
      game.appendChild(wrap);
      game.appendChild(pal.el);
      view.appendChild(game);

      // Strokes are stored in 0..1 coordinates so they survive a resize or rotation.
      function size() {
        var r = wrap.getBoundingClientRect();
        var dpr = window.devicePixelRatio || 1;
        canvas.width = Math.max(1, Math.round(r.width * dpr));
        canvas.height = Math.max(1, Math.round(r.height * dpr));
        canvas.style.width = r.width + 'px';
        canvas.style.height = r.height + 'px';
        redraw();
      }
      function drawStroke(s) {
        var w = canvas.width, h = canvas.height;
        c2d.strokeStyle = s.color;
        c2d.fillStyle = s.color;
        c2d.lineWidth = s.size * Math.min(w, h);
        c2d.lineCap = 'round';
        c2d.lineJoin = 'round';
        var p = s.points;
        if (p.length === 1) {
          c2d.beginPath();
          c2d.arc(p[0][0] * w, p[0][1] * h, c2d.lineWidth / 2, 0, Math.PI * 2);
          c2d.fill();
          return;
        }
        c2d.beginPath();
        c2d.moveTo(p[0][0] * w, p[0][1] * h);
        for (var i = 1; i < p.length; i++) c2d.lineTo(p[i][0] * w, p[i][1] * h);
        c2d.stroke();
      }
      function redraw() {
        c2d.fillStyle = '#ffffff';
        c2d.fillRect(0, 0, canvas.width, canvas.height);
        strokes.forEach(drawStroke);
      }
      function point(e) {
        var r = canvas.getBoundingClientRect();
        return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
      }

      canvas.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        canvas.setPointerCapture(e.pointerId);
        live = { color: color.hex, size: thick ? 0.045 : 0.018, points: [point(e)] };
        strokes.push(live);
        drawStroke(live);
      });
      canvas.addEventListener('pointermove', function (e) {
        if (!live) return;
        var events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
        events.forEach(function (ev) { live.points.push(point(ev)); });
        var p = live.points;
        var w = canvas.width, h = canvas.height;
        c2d.strokeStyle = live.color;
        c2d.lineWidth = live.size * Math.min(w, h);
        c2d.lineCap = 'round';
        c2d.lineJoin = 'round';
        c2d.beginPath();
        var from = Math.max(0, p.length - events.length - 1);
        c2d.moveTo(p[from][0] * w, p[from][1] * h);
        for (var i = from + 1; i < p.length; i++) c2d.lineTo(p[i][0] * w, p[i][1] * h);
        c2d.stroke();
      });
      function end() { live = null; }
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);

      undo.addEventListener('click', function () { strokes.pop(); redraw(); App.sound.boop(); });
      clear.addEventListener('click', function () { strokes = []; redraw(); App.sound.boop(); });
      brush.addEventListener('click', function () {
        thick = !thick;
        brush.classList.toggle('brush-thick', thick);
        App.sound.pop();
        App.speech.speak(thick ? 'Big brush!' : 'Small brush!');
      });

      var ro = new ResizeObserver(size);
      ro.observe(wrap);
      size();
      App.speech.speak("Let's paint! Draw with your finger.");
      return function () { ro.disconnect(); };
    }
  });
})();
