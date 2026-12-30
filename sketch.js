const SK = {
  ink: '#2b2b2b', red: '#c97b6b', blue: '#7fa6bf',
  gold: '#d9b26a', grey: '#bdb8af', paper: '#ffffff',
  NS: 'http://www.w3.org/2000/svg',

  el(tag, attrs) {
    const e = document.createElementNS(SK.NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  },

  _j(i, seed, amt) {
    let n = (i * 73 + seed * 179 + 31) | 0;
    n = (n ^ (n << 13)) | 0;
    n = (n ^ (n >> 17)) | 0;
    n = (n * 5 + 11) | 0;
    n = n & 0x7fffffff;
    return ((n % 1000) / 1000 - 0.5) * amt;
  },

  line(g, x1, y1, x2, y2, c, w, j) {
    c = c || SK.ink; w = w || 3; j = (j === undefined) ? 1 : j;
    const seed = ((x1 * 7 + y1 * 13 + x2 * 17 + y2 * 19) | 0);
    const steps = 5;
    let d = '';
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t + ((i > 0 && i < steps) ? SK._j(i, seed, j * 2) : 0);
      const py = y1 + (y2 - y1) * t + ((i > 0 && i < steps) ? SK._j(i + 100, seed, j * 2) : 0);
      d += (i === 0 ? 'M' : 'L') + px.toFixed(1) + ' ' + py.toFixed(1) + ' ';
    }
    g.appendChild(SK.el('path', {
      d, fill: 'none', stroke: c, 'stroke-width': w,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }));
  },

  rect(g, x, y, w, h, c, lw, j) {
    c = c || SK.ink; lw = lw || 3; j = (j === undefined) ? 1.5 : j;
    const jf = (s) => SK._j(s, ((x + y) | 0), j);
    const pts = [
      [x + jf(1), y + jf(2)],
      [x + w + jf(3), y + jf(4)],
      [x + w + jf(5), y + h + jf(6)],
      [x + jf(7), y + h + jf(8)],
    ];
    let d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1) + ' ';
    for (let i = 1; i < 4; i++) d += 'L' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1) + ' ';
    d += 'Z';
    g.appendChild(SK.el('path', {
      d, fill: 'none', stroke: c, 'stroke-width': lw,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }));
  },

  rectFill(g, x, y, w, h, c) {
    g.appendChild(SK.el('rect', { x, y, width: w, height: h, fill: c }));
  },

  circle(g, cx, cy, r, c, lw) {
    c = c || SK.ink; lw = lw || 3;
    g.appendChild(SK.el('ellipse', {
      cx, cy, rx: (r * 1.03).toFixed(1), ry: (r * 0.97).toFixed(1),
      fill: 'none', stroke: c, 'stroke-width': lw
    }));
  },

  text(g, txt, x, y, s, c, align) {
    s = s || 28; c = c || SK.ink; align = align || 'center';
    const t = SK.el('text', {
      x, y, fill: c, 'font-size': s,
      'font-family': "'Gaegu', cursive",
      'text-anchor': align === 'left' ? 'start' : (align === 'right' ? 'end' : 'middle'),
      'dominant-baseline': 'middle'
    });
    t.textContent = String(txt);
    g.appendChild(t);
  },

  wrap(g, txt, x, y, maxW, s, c, lineH) {
    s = s || 20; c = c || SK.ink; lineH = lineH || s + 6;
    const words = String(txt).split(' ');
    const lines = [];
    let line = '';
    const measure = SK.el('text', { 'font-size': s, 'font-family': "'Gaegu', cursive" });
    g.appendChild(measure);
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      measure.textContent = test;
      if (measure.getComputedTextLength() > maxW && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    g.removeChild(measure);
    lines.forEach((ln, i) => SK.text(g, ln, x, y + i * lineH, s, c, 'left'));
    return lines.length * lineH;
  },

  dot(g, x, y, r, c) {
    g.appendChild(SK.el('circle', { cx: x, cy: y, r, fill: c || SK.ink }));
  },

  star(g, x, y, size, c) {
    size = size || 20;
    let d = '';
    for (let i = 0; i < 10; i++) {
      const r = (i % 2 === 0) ? size : size * 0.45;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      d += (i === 0 ? 'M' : 'L') + px.toFixed(1) + ' ' + py.toFixed(1) + ' ';
    }
    d += 'Z';
    g.appendChild(SK.el('path', {
      d, fill: 'none', stroke: c || SK.gold, 'stroke-width': 3,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }));
  },

  heart(g, x, y, size, hollow) {
    size = size || 20;
    const s = size / 18;
    const d = `M${x} ${y + 8 * s} ` +
      `C${x - 12 * s} ${y - 4 * s}, ${x - 6 * s} ${y - 12 * s}, ${x} ${y - 5 * s} ` +
      `C${x + 6 * s} ${y - 12 * s}, ${x + 12 * s} ${y - 4 * s}, ${x} ${y + 8 * s}`;
    g.appendChild(SK.el('path', {
      d, fill: 'none', stroke: hollow ? SK.grey : SK.red, 'stroke-width': 3,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }));
  },

  /* ---------------- ITEM DOODLES ---------------- */

  item(g, kind) {
    const wrap = SK.el('g', { transform: 'translate(0,0)' });
    g.appendChild(wrap);

    if (kind === 'textbook') {
      SK.rectFill(wrap, 20, 50, 110, 130, '#f4efe6');
      SK.rect(wrap, 20, 50, 110, 130, SK.ink, 3);
      SK.rectFill(wrap, 130, 50, 110, 130, '#f4efe6');
      SK.rect(wrap, 130, 50, 110, 130, SK.ink, 3);
      SK.line(wrap, 130, 50, 130, 180, SK.ink, 3, 0.4);
      SK.line(wrap, 40, 80, 110, 80, SK.grey, 2, 0.6);
      SK.line(wrap, 40, 100, 110, 100, SK.grey, 2, 0.6);
      SK.line(wrap, 40, 120, 100, 120, SK.grey, 2, 0.6);
      SK.line(wrap, 150, 80, 220, 80, SK.grey, 2, 0.6);
      SK.line(wrap, 150, 100, 220, 100, SK.grey, 2, 0.6);
      SK.line(wrap, 150, 120, 210, 120, SK.grey, 2, 0.6);
      SK.text(wrap, '2026', 185, 160, 22, SK.ink);
    } else if (kind === 'boardingpass') {
      SK.rectFill(wrap, 15, 55, 230, 110, '#f4efe6');
      SK.rect(wrap, 15, 55, 230, 110, SK.ink, 3);
      SK.line(wrap, 165, 55, 165, 165, SK.ink, 2, 0.5);
      for (let i = 0; i < 6; i++) SK.line(wrap, 175 + i * 8, 80, 175 + i * 8, 140, SK.ink, 2 + (i % 2), 0);
      SK.text(wrap, 'BOARDING', 85, 85, 20, SK.blue);
      SK.text(wrap, 'HKG → ???', 85, 120, 24);
      SK.line(wrap, 40, 145, 130, 145, SK.grey, 2, 0.6);
    } else if (kind === 'letter') {
      SK.rectFill(wrap, 25, 70, 210, 120, '#f4efe6');
      SK.rect(wrap, 25, 70, 210, 120, SK.ink, 3);
      const d = 'M25 70 L130 20 L235 70';
      wrap.appendChild(SK.el('path', { d, fill: '#f4efe6', stroke: SK.ink, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
      SK.rectFill(wrap, 60, 40, 140, 90, '#ffffff');
      SK.rect(wrap, 60, 40, 140, 90, SK.ink, 2);
      SK.line(wrap, 75, 70, 185, 70, SK.grey, 2, 0.6);
      SK.line(wrap, 75, 88, 185, 88, SK.grey, 2, 0.6);
      SK.line(wrap, 75, 106, 150, 106, SK.grey, 2, 0.6);
      SK.rect(wrap, 150, 80, 20, 24, SK.ink, 2);
    } else if (kind === 'mug') {
      SK.circle(wrap, 190, 130, 30, SK.ink, 3);
      SK.rectFill(wrap, 60, 70, 120, 120, '#f4efe6');
      SK.rect(wrap, 60, 70, 120, 120, SK.ink, 3);
      SK.line(wrap, 60, 95, 180, 95, SK.ink, 2, 0.5);
      SK.text(wrap, 'work', 120, 140, 26);
      SK.line(wrap, 95, 55, 105, 40, SK.grey, 2, 0.6);
      SK.line(wrap, 125, 55, 135, 40, SK.grey, 2, 0.6);
      SK.line(wrap, 155, 55, 165, 40, SK.grey, 2, 0.6);
    } else if (kind === 'calendar') {
      SK.text(wrap, 'to Sydney', 130, 22, 20, SK.blue);
      SK.rectFill(wrap, 35, 40, 190, 150, '#f4efe6');
      SK.rect(wrap, 35, 40, 190, 150, SK.ink, 3);
      SK.line(wrap, 35, 75, 225, 75, SK.ink, 2, 0.5);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
        SK.line(wrap, 55 + c * 34, 95 + r * 30, 75 + c * 34, 95 + r * 30, SK.grey, 2, 0.4);
      }
      SK.circle(wrap, 170, 125, 12, SK.red, 3);
      SK.text(wrap, '8 Feb 2027', 130, 210, 16, SK.red);
      SK.rectFill(wrap, 195, 20, 55, 26, '#f4efe6');
      SK.rect(wrap, 195, 20, 55, 26, SK.ink, 2);
      SK.text(wrap, '2027', 222, 34, 14);
      SK.circle(wrap, 195, 33, 5, SK.ink, 2);
    } else if (kind === 'plane') {
      SK.text(wrap, 'To 2027', 130, 30, 22, SK.ink);
      const d = 'M30 120 L230 70 L150 130 L140 180 L110 140 Z';
      wrap.appendChild(SK.el('path', { d, fill: '#f4efe6', stroke: SK.ink, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
      SK.line(wrap, 30, 120, 140, 180, SK.ink, 2, 0.5);
      SK.line(wrap, 150, 130, 230, 70, SK.ink, 2, 0.5);
      SK.line(wrap, 70, 115, 150, 95, SK.grey, 2, 0.6);
      SK.line(wrap, 80, 130, 160, 110, SK.grey, 2, 0.6);
    }
  },
};
