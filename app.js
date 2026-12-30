const NS = 'http://www.w3.org/2000/svg';
const scene = document.getElementById('scene');

const G = {
  screen: 'cover',
  sectionId: null,
  visited: {},
  buttons: [],
};

function clearScene() {
  while (scene.firstChild) scene.removeChild(scene.firstChild);
  G.buttons = [];
}

function addClick(x, y, w, h, action) {
  G.buttons.push({ x, y, w, h, action });
}

function allReviewed() {
  return CONTENT.sections.every(s => G.visited[s.id]);
}

/* ---------------- COVER ---------------- */

function drawSuitcaseShell(g) {
  SK.rectFill(g, 390, 250, 500, 300, '#f4efe6');
  SK.rect(g, 390, 250, 500, 300, SK.ink, 4);

  SK.line(g, 590, 250, 590, 220, SK.ink, 4, 0.4);
  SK.line(g, 590, 220, 690, 220, SK.ink, 4, 0.4);
  SK.line(g, 690, 220, 690, 250, SK.ink, 4, 0.4);

  SK.rect(g, 470, 250, 40, 22, SK.ink, 3);
  SK.rect(g, 770, 250, 40, 22, SK.ink, 3);

  SK.line(g, 390, 250, 420, 280, SK.ink, 3, 0.4);
  SK.line(g, 890, 250, 860, 280, SK.ink, 3, 0.4);
  SK.line(g, 390, 550, 420, 520, SK.ink, 3, 0.4);
  SK.line(g, 890, 550, 860, 520, SK.ink, 3, 0.4);
}

function renderCover() {
  clearScene();
  const t = performance.now() / 1000;
  const bob = Math.sin(t * 1.2) * 6;

  const g = SK.el('g', { transform: `translate(0,${bob})` });
  scene.appendChild(g);

  drawSuitcaseShell(g);

  SK.text(g, 'Dear 2026', 640, 120, 64);
  SK.text(g, CONTENT.cover.subtitle, 640, 175, 28, SK.grey);
  SK.text(g, CONTENT.cover.hint, 640, 640, 22, SK.grey);

  addClick(300, 150, 680, 500, () => { G.screen = 'suitcase'; });
}

/* ---------------- SUITCASE OPEN ---------------- */

function renderSuitcase() {
  clearScene();

  SK.rectFill(scene, 390, 80, 500, 150, '#f4efe6');
  SK.rect(scene, 390, 80, 500, 150, SK.ink, 4);
  SK.text(scene, 'packing list', 640, 105, 22, SK.ink);

  const listCols = 2;
  CONTENT.sections.forEach((s, i) => {
    const cx = 430 + (i % listCols) * 220;
    const cy = 135 + Math.floor(i / listCols) * 30;
    const checked = G.visited[s.id];
    SK.line(scene, cx, cy, cx + 14, cy + 10, checked ? SK.gold : SK.ink, 3, 0.4);
    SK.line(scene, cx + 14, cy + 10, cx + 28, cy - 8, checked ? SK.gold : SK.ink, 3, 0.4);
    SK.text(scene, s.label, cx + 40, cy, 18, checked ? SK.gold : SK.ink, 'left');
  });

  SK.rectFill(scene, 390, 250, 500, 300, '#f4efe6');
  SK.rect(scene, 390, 250, 500, 300, SK.ink, 4);

  const itemCols = 3;
  CONTENT.sections.forEach((s, i) => {
    const col = i % itemCols;
    const row = Math.floor(i / itemCols);
    const x = 415 + col * 155;
    const y = 265 + row * 145;
    const tilt = (i % 2 === 0 ? -4 : 5) + (i % 3) * 1.5;

    const g = SK.el('g', { transform: `translate(${x},${y}) rotate(${tilt}) scale(0.55)` });
    scene.appendChild(g);
    SK.item(g, s.item);

    addClick(x - 10, y - 10, 150, 140, () => {
      G.sectionId = s.id;
      G.visited[s.id] = true;
      G.screen = 'section';
    });
  });

  SK.text(scene, 'click an item to unpack', 640, 600, 22, SK.grey);

  if (allReviewed()) {
    SK.text(scene, 'all reviewed', 646, 660, 26);
    SK.line(scene, 590, 678, 690, 678, SK.ink, 2, 0.6);
    addClick(540, 635, 200, 60, () => { G.screen = 'closing'; });
  }

  SK.text(scene, 'back to landing', 120, 660, 22, SK.grey);
  addClick(40, 635, 170, 60, () => {
    G.visited = {};
    G.sectionId = null;
    G.screen = 'cover';
  });
}

/* ---------------- SECTION ---------------- */

function renderSection() {
  clearScene();
  const s = CONTENT.sections.find(x => x.id === G.sectionId);
  if (!s) return;

  const g = SK.el('g', { transform: 'translate(40,40) scale(0.9)' });
  scene.appendChild(g);
  SK.item(g, s.item);

  SK.text(scene, s.title, 420, 70, 46, SK.ink, 'left');
  SK.wrap(scene, s.intro, 420, 110, 800, 24, SK.grey, 30);
  SK.wrap(scene, s.highlight, 420, 145, 800, 22, SK.gold, 28);

  const n = s.photos.length;
  const pw = 230, ph = 180;
  const gap = 20;
  const totalW = n * pw + (n - 1) * gap;
  const startX = 420 + (820 - totalW) / 2;
  const py = 190;
  s.photos.forEach((p, i) => {
    const px = startX + i * (pw + gap);
    SK.rectFill(scene, px, py, pw, ph, '#fbf8f2');
    SK.rect(scene, px, py, pw, ph, SK.ink, 3);
    if (p.src) {
      const img = SK.el('image', {
        href: p.src, x: px + 8, y: py + 8,
        width: pw - 16, height: ph - 40,
        preserveAspectRatio: 'xMidYMid slice'
      });
      scene.appendChild(img);
    } else {
      SK.text(scene, 'photo here', px + pw / 2, py + ph / 2 - 10, 20, SK.grey);
    }
    SK.text(scene, p.caption, px + pw / 2, py + ph - 16, 16, SK.ink);
  });

  SK.wrap(scene, s.body, 420, 420, 800, 20, SK.ink, 26);

  if (s.resolutions) {
    SK.text(scene, 'resolutions', 420, 470, 22, SK.red, 'left');
    s.resolutions.forEach((r, i) => SK.text(scene, '· ' + r, 420, 500 + i * 26, 18, SK.ink, 'left'));
    SK.text(scene, 'wishlist', 820, 470, 22, SK.blue, 'left');
    s.wishlist.forEach((w, i) => SK.text(scene, '· ' + w, 820, 500 + i * 26, 18, SK.ink, 'left'));
  }

  SK.text(scene, 'review others', 80, 660, 24);
  SK.line(scene, 20, 678, 150, 678, SK.ink, 2, 0.6);
  addClick(10, 635, 170, 60, () => { G.screen = 'suitcase'; });
}

/* ---------------- CLOSING ---------------- */

function renderClosing() {
  clearScene();
  const g = SK.el('g', { transform: 'translate(0,-60)' });
  scene.appendChild(g);
  drawSuitcaseShell(g);

  SK.text(g, CONTENT.cover.closingLine, 640, 600, 30);

  SK.text(scene, 'back to cover', 640, 680, 20, SK.grey);
  addClick(540, 650, 200, 60, () => {
    G.visited = {};
    G.sectionId = null;
    G.screen = 'cover';
  });
}

/* ---------------- RENDER + INPUT ---------------- */

function render() {
  if (G.screen === 'cover') renderCover();
  else if (G.screen === 'suitcase') renderSuitcase();
  else if (G.screen === 'section') renderSection();
  else if (G.screen === 'closing') renderClosing();
}

function toLogical(clientX, clientY) {
  const r = scene.getBoundingClientRect();
  return [
    (clientX - r.left) * 1280 / r.width,
    (clientY - r.top) * 720 / r.height
  ];
}

function handleClick(lx, ly) {
  for (const b of G.buttons) {
    if (lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h) {
      b.action();
      return;
    }
  }
}

scene.addEventListener('pointerdown', e => {
  e.preventDefault();
  const [x, y] = toLogical(e.clientX, e.clientY);
  handleClick(x, y);
});

window.addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code === 'ArrowRight') {
    e.preventDefault();
    if (G.screen === 'cover') G.screen = 'suitcase';
    else if (G.screen === 'section') G.screen = 'suitcase';
    else if (G.screen === 'suitcase' && allReviewed()) G.screen = 'closing';
  } else if (e.code === 'ArrowLeft' || e.code === 'Escape') {
    e.preventDefault();
    if (G.screen === 'section') G.screen = 'suitcase';
    else if (G.screen === 'closing') { G.visited = {}; G.screen = 'cover'; }
  }
});

let last = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000);
  last = ts;
  render();
  requestAnimationFrame(loop);
}

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => requestAnimationFrame(loop));
} else {
  requestAnimationFrame(loop);
}
