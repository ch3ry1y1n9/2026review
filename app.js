const NS = 'http://www.w3.org/2000/svg';
const scene = document.getElementById('scene');

const G = {
  screen: 'cover',      // cover | suitcase | section | closing
  sectionId: null,
  visited: {},
  opening: 0,
  closing: 0,
  buttons: [],
  itemPos: [],
};

function clearScene() {
  while (scene.firstChild) scene.removeChild(scene.firstChild);
  G.buttons = [];
  G.itemPos = [];
}

function addClick(x, y, w, h, action) {
  G.buttons.push({ x, y, w, h, action });
}

/* ---------------- COVER ---------------- */

function drawSuitcaseShell(g, open) {
  // body
  SK.rectFill(g, 390, 250, 500, 300, '#f4efe6');
  SK.rect(g, 390, 250, 500, 300, SK.ink, 4);
  // handle
  SK.line(g, 590, 250, 590, 220, SK.ink, 4, 0.4);
  SK.line(g, 590, 220, 690, 220, SK.ink, 4, 0.4);
  SK.line(g, 690, 220, 690, 250, SK.ink, 4, 0.4);
  // latches
  SK.rect(g, 470, 250, 40, 22, SK.ink, 3);
  SK.rect(g, 770, 250, 40, 22, SK.ink, 3);
  // corner protectors
  SK.line(g, 390, 250, 420, 280, SK.ink, 3, 0.4);
  SK.line(g, 890, 250, 860, 280, SK.ink, 3, 0.4);
  SK.line(g, 390, 550, 420, 520, SK.ink, 3, 0.4);
  SK.line(g, 890, 550, 860, 520, SK.ink, 3, 0.4);
  // stickers
  SK.star(g, 460, 330, 16);
  SK.heart(g, 820, 330, 16);
  SK.circle(g, 460, 480, 18, SK.blue, 3);
  SK.text(g, 'FRAGILE', 760, 490, 16, SK.red);
  // tag string
  SK.line(g, 890, 300, 980, 330, SK.ink, 2, 0.6);
}

function renderCover() {
  clearScene();
  const t = performance.now() / 1000;
  const bob = Math.sin(t * 1.2) * 6;

  const g = SK.el('g', { transform: `translate(0,${bob})` });
  scene.appendChild(g);

  drawSuitcaseShell(g, false);

  // luggage tag
  SK.rectFill(g, 960, 320, 170, 90, '#f4efe6');
  SK.rect(g, 960, 320, 170, 90, SK.ink, 3);
  SK.circle(g, 980, 345, 8, SK.ink, 3);
  SK.text(g, CONTENT.cover.tag, 1045, 362, 26);
  SK.text(g, CONTENT.cover.subtitle, 1045, 392, 16, SK.grey);

  SK.text(g, 'Dear 2026', 640, 120, 64);
  SK.text(g, CONTENT.cover.subtitle, 640, 175, 28, SK.grey);
  SK.text(g, CONTENT.cover.hint, 640, 640, 22, SK.grey);

  addClick(300, 150, 680, 500, () => { G.screen = 'suitcase'; });
}

/* ---------------- SUITCASE OPEN ---------------- */

function renderSuitcase() {
  clearScene();

  // lid (inside packing list)
  SK.rectFill(scene, 390, 80, 500, 150, '#f4efe6');
  SK.rect(scene, 390, 80, 500, 150, SK.ink, 4);
  SK.text(scene, 'packing list', 640, 105, 22, SK.ink);
  const cols = 2;
  CONTENT.sections.forEach((s, i) => {
    const cx = 430 + (i % cols) * 220;
    const cy = 135 + Math.floor(i / cols) * 30;
    const checked = G.visited[s.id];
    SK.line(scene, cx, cy, cx + 14, cy + 10, checked ? SK.gold : SK.ink, 3, 0.4);
    SK.line(scene, cx + 14, cy + 10, cx + 28, cy - 8, checked ? SK.gold : SK.ink, 3, 0.4);
    SK.text(scene, s.label, cx + 40, cy, 18, checked ? SK.gold : SK.ink, 'left');
  });

  // bottom half
  SK.rectFill(scene, 390, 250, 500, 300, '#f4efe6');
  SK.rect(scene, 390, 250, 500, 300, SK.ink, 4);

  // items in a flat-lay, 3 columns x 2 rows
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

    // invisible click zone in scene coords
    addClick(x - 10, y - 10, 150, 140, () => {
      G.sectionId = s.id;
      G.visited[s.id] = true;
      G.screen = 'section';
    });

    if (G.visited[s.id]) SK.star(scene, x + 125, y + 10, 10);
  });

  SK.text(scene, 'click an item to unpack', 640, 600, 22, SK.grey);

  // repack button
  SK.text(scene, 'repack', 640, 660, 26);
  SK.line(scene, 590, 678, 690, 678, SK.ink, 2, 0.6);
  addClick(540, 635, 200, 60, () => { G.screen = 'closing'; });
}

/* ---------------- SECTION ---------------- */

function renderSection() {
  clearScene();
  const s = CONTENT.sections.find(x => x.id === G.sectionId);
  if (!s) return;

  // big item as header/frame
  const g = SK.el('g', { transform: 'translate(40,40) scale(0.9)' });
  scene.appendChild(g);
  SK.item(g, s.item);

  // title and intro
  SK.text(scene, s.title, 420, 70, 46, SK.ink, 'left');
  SK.text(scene, s.intro, 420, 110, 24, SK.grey, 'left');
  SK.text(scene, s.highlight, 420, 145, 22, SK.gold, 'left');

  // photo placeholders 3 across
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

  // body text
  SK.text(scene, s.body, 420, 420, 20, SK.ink, 'left');

  // extras for to2027
  if (s.resolutions) {
    SK.text(scene, 'resolutions', 420, 470, 22, SK.red, 'left');
    s.resolutions.forEach((r, i) => SK.text(scene, '· ' + r, 420, 500 + i * 26, 18, SK.ink, 'left'));
    SK.text(scene, 'wishlist', 820, 470, 22, SK.blue, 'left');
    s.wishlist.forEach((w, i) => SK.text(scene, '· ' + w, 820, 500 + i * 26, 18, SK.ink, 'left'));
  }

  // back
  SK.text(scene, 'repack', 60, 660, 26);
  SK.line(scene, 30, 678, 120, 678, SK.ink, 2, 0.6);
  addClick(20, 635, 140, 60, () => { G.screen = 'suitcase'; });
}

/* ---------------- CLOSING ---------------- */

function renderClosing() {
  clearScene();
  const g = SK.el('g', { transform: 'translate(0,0)' });
  scene.appendChild(g);
  drawSuitcaseShell(g, false);

  SK.rectFill(g, 960, 320, 170, 90, '#f4efe6');
  SK.rect(g, 960, 320, 170, 90, SK.ink, 3);
  SK.circle(g, 980, 345, 8, SK.ink, 3);
  SK.text(g, CONTENT.cover.closingTag, 1045, 362, 24);
  SK.text(g, 'a year in one bag', 1045, 392, 14, SK.grey);

  SK.text(g, CONTENT.cover.closingLine, 640, 620, 30);
  SK.text(g, 'back to cover', 640, 680, 20, SK.grey);
  addClick(540, 655, 200, 50, () => {
    G.visited = {};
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
    else if (G.screen === 'suitcase') G.screen = 'closing';
    else if (G.screen === 'closing') { G.visited = {}; G.screen = 'cover'; }
  } else if (e.code === 'ArrowLeft' || e.code === 'Escape') {
    e.preventDefault();
    if (G.screen === 'section') G.screen = 'suitcase';
    else if (G.screen === 'closing') G.screen = 'suitcase';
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
