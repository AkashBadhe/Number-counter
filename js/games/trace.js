/* Trace the number: follow the dotted number with a finger, starting at the green dot.
   When most of it has been traced, it fills in with colour and is said out loud. */
(function () {
  'use strict';
  var P = App.paint;
  var SVGNS = 'http://www.w3.org/2000/svg';
  // One-stroke shapes for each digit in a 100 x 140 box.
  var DIGITS = {
    1: 'M35 38 L56 20 L56 122',
    2: 'M24 46 C24 14 76 14 76 46 C76 72 26 94 24 122 L80 122',
    3: 'M24 32 C38 10 78 16 74 44 C71 63 48 68 46 68 C80 68 84 108 58 120 C42 127 28 120 22 110',
    4: 'M64 122 L64 20 L20 90 L84 90',
    5: 'M76 22 L33 22 L29 62 C46 50 80 56 78 89 C76 122 40 128 22 108',
    6: 'M72 26 C52 14 28 34 26 76 C24 110 44 122 56 122 C78 122 84 98 78 84 C70 64 40 64 28 86',
    7: 'M22 22 L80 22 L42 122',
    8: 'M50 68 C22 60 22 22 50 22 C78 22 78 60 50 68 C16 76 18 122 50 122 C82 122 84 76 50 68',
    9: 'M74 50 C74 20 26 20 26 50 C26 80 74 80 74 50 L72 122',
    0: 'M50 20 C14 20 14 122 50 122 C86 122 86 20 50 20'
  };
  var ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  var STEP = 7;      // checkpoint spacing along the number
  var HIT = 13;      // how close the finger must pass to a checkpoint
  var DONE_AT = 0.85;

  App.register({
    id: 'trace',
    title: 'Trace the number',
    emoji: '✏️',
    section: 'colors',
    mount: function (view, ctx) {
      var el = App.el;
      var idx = 0;

      function round() {
        var digit = ORDER[idx];
        var color = App.color(digit === 0 ? 10 : digit);
        var finished = false;

        view.innerHTML = '';
        var game = el('div', 'game fill');
        var head = el('div', 'prompt-row');
        var prompt = el('p', 'prompt', 'Trace ');
        var num = el('span', 'prompt-num', String(digit));
        num.style.color = color;
        prompt.appendChild(num);
        var clear = P.iconBtn('🧽', 'Try again');
        var next = P.iconBtn('▶', 'Next number');
        head.appendChild(prompt);
        head.appendChild(clear);
        head.appendChild(next);

        var wrap = el('div', 'trace-wrap');
        var svg = P.svgEl('0 0 100 140', 'trace');
        svg.innerHTML =
          '<path class="trace-guide" d="' + DIGITS[digit] + '"/>' +
          '<path class="trace-dots" d="' + DIGITS[digit] + '"/>' +
          '<g class="trace-ink"></g>' +
          '<path class="trace-done" d="' + DIGITS[digit] + '"/>';
        var guide = svg.querySelector('.trace-guide');
        var ink = svg.querySelector('.trace-ink');
        var doneP = svg.querySelector('.trace-done');
        doneP.style.stroke = color;
        wrap.appendChild(svg);
        game.appendChild(head);
        game.appendChild(wrap);
        view.appendChild(game);

        // Checkpoints along the number; the start dot marks the first one.
        var len = guide.getTotalLength();
        var pts = [];
        for (var d = 0; d <= len; d += STEP) {
          var p = guide.getPointAtLength(d);
          pts.push({ x: p.x, y: p.y, hit: false });
        }
        var start = document.createElementNS(SVGNS, 'circle');
        start.setAttribute('class', 'trace-start');
        start.setAttribute('cx', pts[0].x);
        start.setAttribute('cy', pts[0].y);
        start.setAttribute('r', 6);
        svg.insertBefore(start, ink);
        var hits = 0;
        var line = null;

        function toSvg(e) {
          var m = svg.getScreenCTM();
          if (!m) return null;
          var pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
          return pt;
        }
        function addPoint(p) {
          if (!p) return;
          var attr = line.getAttribute('points');
          line.setAttribute('points', (attr ? attr + ' ' : '') + p.x.toFixed(1) + ',' + p.y.toFixed(1));
          for (var i = 0; i < pts.length; i++) {
            var c = pts[i];
            if (!c.hit && Math.abs(c.x - p.x) < HIT && Math.abs(c.y - p.y) < HIT &&
                (c.x - p.x) * (c.x - p.x) + (c.y - p.y) * (c.y - p.y) < HIT * HIT) {
              c.hit = true;
              hits++;
            }
          }
          if (!finished && hits / pts.length >= DONE_AT) finish();
        }
        function finish() {
          finished = true;
          svg.classList.add('finished');
          App.sound.yay();
          App.speech.speak('You wrote ' + digit + '!');
          App.celebrate();
          App.replay(next, 'bounce');
        }
        function reset() {
          ink.innerHTML = '';
          pts.forEach(function (c) { c.hit = false; });
          hits = 0;
          finished = false;
          svg.classList.remove('finished');
        }

        svg.addEventListener('pointerdown', function (e) {
          if (finished) return;
          e.preventDefault();
          svg.setPointerCapture(e.pointerId);
          line = document.createElementNS(SVGNS, 'polyline');
          line.setAttribute('class', 'ink-line');
          line.style.stroke = color;
          ink.appendChild(line);
          addPoint(toSvg(e));
        });
        svg.addEventListener('pointermove', function (e) {
          if (!line || finished) return;
          var events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
          events.forEach(function (ev) { addPoint(toSvg(ev)); });
        });
        function end() { line = null; }
        svg.addEventListener('pointerup', end);
        svg.addEventListener('pointercancel', end);
        clear.addEventListener('click', function () { reset(); App.sound.boop(); });
        next.addEventListener('click', function () { idx = (idx + 1) % ORDER.length; round(); });

        App.speech.speak('Trace the number ' + digit + '. Start at the green dot!');
      }

      round();
    }
  });
})();
