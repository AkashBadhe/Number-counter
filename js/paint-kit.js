/*
 * Shared pieces for the coloring games: the colour palette, the pictures (drawn as SVG
 * shapes, no image files), small object shapes, and helpers to draw them.
 *
 * Picture format: 200 x 200 viewBox. Each region has
 *   s: SVG markup for the shape (one element; several shapes can share one <path>)
 *   c: the "real" colour name (used by Color by number)
 *   l: [x, y] where its number label goes (must be on a visible part of the region)
 * Regions are drawn in order, so later ones sit on top. `deco` is drawn on top and
 * can't be tapped (eyes, stems, lines).
 */
(function () {
  'use strict';

  var palette = [
    { name: 'red', hex: '#e53935' },
    { name: 'orange', hex: '#fb8c00' },
    { name: 'yellow', hex: '#fdd835' },
    { name: 'green', hex: '#43a047' },
    { name: 'blue', hex: '#1e88e5' },
    { name: 'purple', hex: '#8e24aa' },
    { name: 'pink', hex: '#f06292' },
    { name: 'brown', hex: '#8d6e63' }
  ];
  function hex(name) {
    for (var i = 0; i < palette.length; i++) if (palette[i].name === name) return palette[i].hex;
    return '#ffffff';
  }

  function circle(cx, cy, r) {
    return 'M' + (cx - r) + ' ' + cy + ' a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0 a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0 ';
  }
  var petals = '';
  [[124, 70], [112, 90.8], [88, 90.8], [76, 70], [88, 49.2], [112, 49.2]].forEach(function (p) { petals += circle(p[0], p[1], 18); });

  var pictures = [
    {
      id: 'sun', title: 'sun',
      regions: [
        { s: '<rect x="0" y="0" width="200" height="150"/>', c: 'blue', l: [22, 24] },
        { s: '<rect x="0" y="150" width="200" height="50"/>', c: 'green', l: [100, 178] },
        { s: '<path d="M164 78 L140.7 94.8 L145.3 123.3 L116.8 118.7 L100 142 L83.2 118.7 L54.7 123.3 L59.3 94.8 L36 78 L59.3 61.2 L54.7 32.7 L83.2 37.3 L100 14 L116.8 37.3 L145.3 32.7 L140.7 61.2 Z"/>', c: 'orange', l: [151, 78] },
        { s: '<circle cx="100" cy="78" r="40"/>', c: 'yellow', l: [100, 66] }
      ],
      deco: '<circle cx="86" cy="74" r="4" fill="#333"/><circle cx="114" cy="74" r="4" fill="#333"/>' +
            '<path d="M84 90 Q100 104 116 90" fill="none" stroke="#333" stroke-width="3" stroke-linecap="round"/>'
    },
    {
      id: 'house', title: 'house',
      regions: [
        { s: '<rect x="0" y="0" width="200" height="140"/>', c: 'blue', l: [22, 24] },
        { s: '<rect x="0" y="140" width="200" height="60"/>', c: 'green', l: [28, 180] },
        { s: '<rect x="45" y="90" width="110" height="75"/>', c: 'yellow', l: [68, 150] },
        { s: '<polygon points="35,92 100,40 165,92"/>', c: 'red', l: [100, 76] },
        { s: '<rect x="88" y="120" width="24" height="45"/>', c: 'brown', l: [100, 146] },
        { s: '<rect x="54" y="102" width="26" height="22"/>', c: 'blue', l: [67, 114] },
        { s: '<rect x="120" y="102" width="26" height="22"/>', c: 'blue', l: [133, 114] }
      ],
      deco: '<circle cx="106" cy="144" r="2" fill="#333"/>'
    },
    {
      id: 'fish', title: 'fish',
      regions: [
        { s: '<rect x="0" y="0" width="200" height="200"/>', c: 'blue', l: [22, 24] },
        { s: '<path d="M10 200 Q0 150 25 120 Q50 150 40 200 Z M160 200 Q150 145 178 115 Q200 150 192 200 Z"/>', c: 'green', l: [25, 168] },
        { s: '<polygon points="58,100 20,68 20,132"/>', c: 'yellow', l: [32, 100] },
        { s: '<path d="M88 72 Q105 38 132 72 Z"/>', c: 'yellow', l: [110, 62] },
        { s: '<ellipse cx="105" cy="100" rx="55" ry="35"/>', c: 'orange', l: [108, 108] }
      ],
      deco: '<circle cx="140" cy="92" r="7" fill="#fff" stroke="#333" stroke-width="2"/><circle cx="142" cy="92" r="3" fill="#333"/>' +
            '<path d="M150 108 Q144 114 138 110" fill="none" stroke="#333" stroke-width="2.5" stroke-linecap="round"/>'
    },
    {
      id: 'car', title: 'car',
      regions: [
        { s: '<rect x="0" y="0" width="200" height="145"/>', c: 'blue', l: [22, 24] },
        { s: '<rect x="0" y="145" width="200" height="55"/>', c: 'green', l: [100, 180] },
        { s: '<path d="M25 140 L25 108 Q28 96 45 95 L65 95 L82 62 L128 62 L148 95 L165 95 Q178 97 178 112 L178 140 Z"/>', c: 'red', l: [44, 122] },
        { s: '<polygon points="76,92 88,70 122,70 136,92"/>', c: 'blue', l: [106, 82] },
        { s: '<path d="' + circle(60, 140, 18) + circle(145, 140, 18) + '"/>', c: 'brown', l: [60, 141] }
      ],
      deco: '<circle cx="172" cy="112" r="5" fill="#fff59d" stroke="#333" stroke-width="2"/>' +
            '<circle cx="60" cy="140" r="5" fill="#ddd" stroke="#333" stroke-width="2"/><circle cx="145" cy="140" r="5" fill="#ddd" stroke="#333" stroke-width="2"/>'
    },
    {
      id: 'butterfly', title: 'butterfly',
      regions: [
        { s: '<rect x="0" y="0" width="200" height="200"/>', c: 'green', l: [22, 24] },
        { s: '<path d="M98 95 C60 30 10 40 25 90 C35 115 75 110 98 100 Z"/>', c: 'purple', l: [55, 80] },
        { s: '<path d="M102 95 C140 30 190 40 175 90 C165 115 125 110 102 100 Z"/>', c: 'purple', l: [145, 80] },
        { s: '<path d="M98 105 C70 110 40 130 55 160 C70 180 95 150 98 115 Z"/>', c: 'pink', l: [74, 138] },
        { s: '<path d="M102 105 C130 110 160 130 145 160 C130 180 105 150 102 115 Z"/>', c: 'pink', l: [126, 138] },
        { s: '<ellipse cx="100" cy="110" rx="9" ry="42"/>', c: 'brown', l: [100, 116] }
      ],
      deco: '<path d="M96 70 Q85 45 75 40 M104 70 Q115 45 125 40" fill="none" stroke="#333" stroke-width="3" stroke-linecap="round"/>' +
            '<circle cx="75" cy="40" r="4" fill="#333"/><circle cx="125" cy="40" r="4" fill="#333"/>'
    },
    {
      id: 'flower', title: 'flower',
      regions: [
        { s: '<rect x="0" y="0" width="200" height="150"/>', c: 'blue', l: [22, 24] },
        { s: '<rect x="0" y="150" width="200" height="50"/>', c: 'green', l: [24, 180] },
        { s: '<path d="M97 95 L103 95 L103 160 L97 160 Z M103 130 Q130 110 140 125 Q125 140 103 138 Z"/>', c: 'green', l: [122, 127] },
        { s: '<path d="M70 150 L130 150 L122 190 L78 190 Z"/>', c: 'brown', l: [100, 172] },
        { s: '<path d="' + petals + '"/>', c: 'pink', l: [132, 70] },
        { s: '<circle cx="100" cy="70" r="16"/>', c: 'yellow', l: [100, 70] }
      ],
      deco: ''
    }
  ];

  // Small objects for Count and color / Find the color (100 x 100 viewBox).
  var shapes = [
    { one: 'apple', many: 'apples',
      body: '<path d="M50 30 C35 15 10 25 12 50 C14 80 35 95 50 85 C65 95 86 80 88 50 C90 25 65 15 50 30 Z"/>',
      deco: '<path d="M50 30 Q52 16 60 10" fill="none" stroke="#5d4037" stroke-width="5" stroke-linecap="round"/><path d="M54 20 Q66 8 76 16 Q66 26 54 20 Z" fill="#66bb6a" stroke="#333" stroke-width="2"/>' },
    { one: 'star', many: 'stars',
      body: '<polygon points="50,6 61,37 94,37 67,57 78,90 50,70 22,90 33,57 6,37 39,37"/>', deco: '' },
    { one: 'heart', many: 'hearts',
      body: '<path d="M50 88 C20 65 5 45 15 28 C25 12 45 15 50 30 C55 15 75 12 85 28 C95 45 80 65 50 88 Z"/>', deco: '' },
    { one: 'balloon', many: 'balloons',
      body: '<ellipse cx="50" cy="40" rx="30" ry="35"/>',
      deco: '<path d="M50 75 Q44 86 52 98" fill="none" stroke="#777" stroke-width="2"/><path d="M45 76 L55 76 L50 70 Z" fill="#777"/>' }
  ];

  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(viewBox, cls) {
    var s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', viewBox);
    if (cls) s.setAttribute('class', cls);
    return s;
  }

  // Draw a picture. Returns { svg, regions: [element], labels: [element] }.
  // opts.numbers: array of numbers (one per region) to show as labels.
  function drawPicture(pic, opts) {
    opts = opts || {};
    var s = svgEl('0 0 200 200', 'picture');
    s.innerHTML = pic.regions.map(function (r) { return r.s; }).join('');
    var regions = Array.prototype.slice.call(s.children);
    regions.forEach(function (node, i) {
      node.setAttribute('class', 'region');
      node.setAttribute('data-r', i);
      node.setAttribute('fill', '#ffffff');
    });
    var deco = document.createElementNS(SVGNS, 'g');
    deco.setAttribute('class', 'deco');
    deco.innerHTML = pic.deco || '';
    s.appendChild(deco);
    var labels = [];
    if (opts.numbers) {
      var g = document.createElementNS(SVGNS, 'g');
      g.setAttribute('class', 'labels');
      pic.regions.forEach(function (r, i) {
        var t = document.createElementNS(SVGNS, 'text');
        t.setAttribute('x', r.l[0]);
        t.setAttribute('y', r.l[1]);
        t.textContent = String(opts.numbers[i]);
        g.appendChild(t);
        labels.push(t);
      });
      s.appendChild(g);
    }
    return { svg: s, regions: regions, labels: labels };
  }

  function drawShape(shape, fill) {
    var s = svgEl('0 0 100 100', 'shape');
    s.innerHTML = shape.body + (shape.deco || '');
    var body = s.firstElementChild;
    body.setAttribute('class', 'region');
    body.setAttribute('fill', fill || '#ffffff');
    return { svg: s, body: body };
  }

  // Big colour swatches. `colors` is a list of palette entries; opts.numbers adds a
  // number to each swatch. onPick(entry, index) runs when one is tapped.
  function makePalette(colors, onPick, opts) {
    opts = opts || {};
    var box = App.el('div', 'palette' + (colors.length > 5 ? ' many' : ''));
    var buttons = colors.map(function (c, i) {
      var b = App.el('button', 'swatch', opts.numbers ? String(opts.numbers[i]) : '');
      b.style.background = c.hex;
      b.setAttribute('aria-label', (opts.numbers ? opts.numbers[i] + ' ' : '') + c.name);
      b.addEventListener('click', function () { select(i); onPick(c, i); });
      box.appendChild(b);
      return b;
    });
    function select(i) {
      buttons.forEach(function (b, j) {
        b.classList.toggle('selected', i === j);
        b.setAttribute('aria-pressed', i === j ? 'true' : 'false');
      });
    }
    return { el: box, select: select, buttons: buttons };
  }

  // A small round icon button (used in game headers).
  function iconBtn(text, label) {
    var b = App.el('button', 'speak-btn', text);
    b.setAttribute('aria-label', label);
    return b;
  }

  App.paint = {
    palette: palette,
    hex: hex,
    pictures: pictures,
    shapes: shapes,
    drawPicture: drawPicture,
    drawShape: drawShape,
    makePalette: makePalette,
    iconBtn: iconBtn,
    svgEl: svgEl
  };
})();
