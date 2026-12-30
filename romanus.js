// El romano: decide qué hace, elige frases y lo dibuja.
// Solo usa los dibujos originales (r/*.webp), sin retocar: las animaciones son el orden y el tiempo de cada uno.
{
const $ = s => document.querySelector(s);
const stage = $('#stage'), cv = $('#rom'), cx = cv.getContext('2d'), hit = $('#hit');
const box = $('#dictum'), done = $('#dictum .d'), rest = $('#dictum .r'), src = $('#dictum cite');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const { sin, abs, min, max, sign } = Math;
const rnd = (a, b) => a + Math.random() * (b - a), one = a => a[Math.random() * a.length | 0];
const bag = {};
const draw1 = k => { // baraja: no repite hasta agotar la lista
  const all = k === 'cita' ? CITAS : FRASES[k];
  if (!bag[k]?.length) bag[k] = all.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  return bag[k].pop();
};
const opt = { verba: true, iter: true };

let man, blob = {}, img = {}, used = [], S = 540, W = 0, H = 0, ground = 0, dpr = 1;
let x = 0, face = 1, fr = ['idle', 0], moving = '';
let t = 0, last = 0, id = 0, waits = [], out = false, busy = false, frights = [], paused = false, talk = null, lastKind = '';

// ---------- medidas ----------
const lim = () => min(W / 2, H * .36 + 8);
const clampX = v => max(lim(), min(W - lim(), v));
function size() {
  const was = W, h = stage.clientHeight; W = stage.clientWidth;
  const bar = $('#barra');
  H = max(150, min(h * .5, W * .84, 520));
  ground = h - bar.offsetHeight - parseFloat(getComputedStyle(bar).bottom) - max(18, h * .055) - h * .045;
  ground = min(ground, h / 2 + H * .57); // en pantallas altas (iPad) queda centrado
  if (W < 760 && h > 520) H = min(H, (ground - 210) / 1.09); // en el móvil deja sitio al logotipo y a la frase
  H = Math.round(H);
  dpr = min(3, devicePixelRatio || 1); // el iPhone tiene tres píxeles por punto
  cv.width = Math.round(H * 1.36 * dpr); cv.height = Math.round(H * 1.2 * dpr);
  cv.style.width = cv.width / dpr + 'px'; cv.style.height = cv.height / dpr + 'px';
  hit.style.width = H * .36 + 'px'; hit.style.height = H + 'px';
  $('#solum').style.top = ground - H * .07 + 'px';
  if (!out) x = clampX(was ? W / 2 + (x - W / 2) * W / was : W / 2); // al girar la tableta sigue en su sitio
}

// ---------- tiempo ----------
class Stop extends Error {}
const wait = ms => { const me = id; return new Promise((ok, no) => waits.push({ at: t + ms, me, ok, no })); };
const cancel = () => { id++; const w = waits; waits = []; w.forEach(v => v.no(new Stop())); };

// ---------- láminas: se descargan una vez y solo están abiertas las que hacen falta ----------
async function ready(...names) {
  for (const n of names) {
    used = used.filter(v => v !== n); used.push(n);
    if (!img[n]) img[n] = await decode(blob[n]);
  }
  const keep = ['idle', 'turn', 'walk', fr[0], ...names];
  for (const n of used.filter(v => !keep.includes(v)).slice(0, -2)) { img[n]?.close?.(); delete img[n]; used = used.filter(v => v !== n); }
}
const decode = b => window.createImageBitmap ? createImageBitmap(b) : new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(b); });

// ---------- posturas ----------
// play('write', [0, 1, [2, 400]], 150): enseña esos dibujos; cada uno dura lo suyo o el tiempo común
const show = (s, k) => { if (img[s]) fr = [s, k]; };
const play = async (s, list, ms = 130) => { await ready(s); for (const f of list) { const [k, d] = Array.isArray(f) ? f : [f, ms]; show(s, k); await wait(d); } };
const stand = () => show('idle', 0);

// ---------- palabras ----------
function say(text, cite = '') {
  const type = calm ? 0 : cite ? 62 : 40;
  if (opt.verba) { talk = { text, from: t, type, end: t + text.length * type + 2200 + text.length * 48, n: -1 }; src.textContent = cite; src.hidden = !cite; box.classList.add('on'); }
  return { typing: text.length * type, total: text.length * type + 2200 + text.length * 48 };
}
const hush = () => { talk = null; box.classList.remove('on'); };
function speech() {
  if (!talk) return;
  const n = talk.type ? min(talk.text.length, (t - talk.from) / talk.type | 0) : talk.text.length;
  if (n !== talk.n) { talk.n = n; done.textContent = talk.text.slice(0, n); rest.textContent = talk.text.slice(n); src.classList.toggle('on', n === talk.text.length); }
  if (t > talk.end) hush();
}

// ---------- moverse ----------
const CICLO = { walk: { f: [0, 4, 2, 1, 3, 6], paso: .078, v: .5 }, run: { f: [0, 2, 7, 3, 1, 0, 2, 7, 5, 6], paso: .118, v: 1.95 } }; // dibujos, distancia entre ellos y velocidad, en alturas
async function profile(d) { // de tres cuartos a perfil, con su lámina de giro
  if (d === face) await play('turn', [[1, 110], [0, 100]]); else await play('turn', [2, 3, 4, 5, 6, 7], 95);
  face = d;
}
const front = async () => { await play('turn', [[0, 110], [1, 120]]); stand(); };
async function go(tx, kind = 'walk') {
  await ready(kind); const d = sign(tx - x) || 1, c = CICLO[kind]; let far = 0, was = t; face = d; moving = kind;
  while ((tx - x) * d > 0) {
    show(kind, c.f[(far / (c.paso * H) | 0) % c.f.length]); await wait(0);
    const st = (t - was) / 1000 * c.v * H; was = t; far += st; x += d * min(st, (tx - x) * d + .01);
  }
  moving = '';
}
async function walk(tx) {
  if (calm || abs(tx - x) < 4) return;
  await profile(sign(tx - x)); await go(tx); await front();
}
async function lookIn() { // si se queda mirando la pared, se da la vuelta
  if ((face > 0 && x > W * .7) || (face < 0 && x < W * .3)) { await profile(-face); await front(); }
}

// ---------- actos ----------
async function converse(k = 'loqui') {
  await ready('talk'); show('talk', 0); await wait(130);
  const { typing, total } = say(draw1(k)), end = t + max(1200, typing + 400); let p = 0;
  while (t < end) { let n; do n = one([1, 2, 3, 4, 5]); while (n === p); p = n; show('talk', n); await wait(rnd(850, 1400)); }
  show('talk', 7); await wait(260); stand(); await wait(max(0, total - typing - 1400));
}
async function scribe() {
  await ready('write'); const [q, c] = draw1('cita');
  await play('write', [[0, 260], [1, 420], [2, 380]]);
  const { typing, total } = say(q, c), end = t + max(typing, 2200);
  while (t < end) await play('write', [3, 4, 5, 4], 190);
  await play('write', [[6, 850], [7, max(2400, total - typing - 1000)], [1, 260], [0, 220]]);
}
const greet = async () => {
  await ready('wave');
  const h = new Date().getHours(), k = Math.random() < .4 ? (h >= 6 && h < 12 ? 'mane' : h >= 22 || h < 6 ? 'nocte' : 'salve') : 'salve';
  say(draw1(k)); await play('wave', [[0, 130], [3, 190], [4, 190], [3, 190], [4, 190], [1, 420], [5, 420], [6, 200], [7, 300]]);
};
const ACTOS = {
  scribo: { w: 34, need: ['write'], do: scribe },
  loquor: { w: 24, need: ['talk'], do: () => converse() },
  ambulo: { w: 14, need: ['turn', 'walk'], do: async () => { // vive cerca del centro; a veces se da una vuelta
    const c = W / 2, near = () => clampX(c + rnd(-1, 1) * min(W * .1, H * .35));
    if (Math.random() < .3) say(draw1('ambulo'));
    if (abs(x - c) > H * .4) return walk(near());
    if (Math.random() < .45) {
      const d = one([-1, 1]), far = clampX(c + d * rnd(.6, 1) * min(W / 2 - lim(), H * 1.7));
      await walk(far); await wait(rnd(500, 1100)); await lookIn(); await wait(rnd(600, 1500)); await walk(near());
    } else { let n = 0, tx; do tx = near(); while (abs(tx - x) < H * .14 && n++ < 12); await walk(tx); }
  } },
  saluto: { w: 4, need: ['wave'], do: () => greet() },
  oscito: { w: 4, need: ['yawn'], do: async () => { await play('yawn', [0, 1, [2, 170], [3, 950], [4, 200], [5, 260], [6, 220]], 150); say(draw1('fessus')); await play('yawn', [[7, 2200]]); } },
  scalpo: { w: 5, need: ['scratch'], do: async () => { await play('scratch', [[0, 180], [1, 240], 2, 3, 2, 3, 2, 3], 140); say(draw1('dubito')); await play('scratch', [4, 5, 4, 5, 4, 5, [1, 260], [6, 1500], [7, 500]], 170); } },
  extendo: { w: 4, need: ['stretch'], do: async () => { await play('stretch', [[0, 120], [1, 240], [2, 170], [3, 950], [4, 420], [5, 170], [6, 170]]); say(draw1('corpus')); await play('stretch', [[7, 2200]]); } },
  lucerna: { w: 5, need: ['lampOn', 'lampOff'], do: async () => {
    await ready('lampOn', 'lampOff'); await play('lampOn', [[0, 180], [1, 300], [2, 380], [3, 260], [4, 300], [5, 240], [6, 380], [7, 520]]);
    say(draw1('lucerna')); await play('lampOff', [[0, 350], [1, 1700], [2, 1400], [3, 420], [4, 800], [5, 380], [6, 380], [7, 400]]);
  } },
  laurea: { w: 5, need: ['laurel'], do: async () => {
    await play('laurel', [[0, 200], [1, 280], [2, 450], [3, 650], [4, 320], [5, 420], [6, 800]]); say(draw1('laurea'));
    await play('laurel', [[7, 3000], [5, 260], [4, 220], [3, 240], [2, 240], [1, 200], [0, 180]]);
  } },
  superbio: { w: 4, need: ['proud'], do: async () => { await play('proud', [[0, 200], [1, 850], [2, 450], [3, 850]]); say(draw1('superbus')); await play('proud', [[4, 1000], [5, 900], [6, 1100], [5, 260], [7, 750], [0, 350]]); } },
  rideo: { w: 3, need: ['moods'], do: async () => { await play('moods', [[0, 180], [1, 420], [2, 320]]); say(draw1('risus')); await play('moods', [3, 2, 3, 2, 3, 2, [7, 1300]], 210); } },
};
async function idle(ms) {
  const end = t + ms; await ready('idle'); stand();
  while (t < end) { await wait(min(rnd(1500, 3800), max(60, end - t))); show('idle', 3); await wait(120); stand(); } // parpadeo
}
let before = '';
function choose() {
  const ok = Object.entries(ACTOS).filter(([k, v]) => k !== before && v.need.every(n => blob[n]) && !((calm || !opt.iter) && k === 'ambulo'));
  let r = Math.random() * ok.reduce((s, [, v]) => s + v.w, 0);
  for (const [k, v] of ok) if ((r -= v.w) < 0) return k;
  return ok[0]?.[0];
}
async function perform(k) { before = lastKind = k; await ready(...ACTOS[k].need); await ACTOS[k].do(); }
async function live(first) {
  const me = id; moving = '';
  try {
    if (first) await first(); else stand();
    for (;;) { await idle(rnd(4000, 8000)); const k = choose(); if (k) await perform(k); }
  } catch (e) { if (!(e instanceof Stop)) { console.error(e); if (me === id) setTimeout(() => me === id && live(), 1000); } }
}

// ---------- el susto ----------
function fright() {
  if (busy || paused || !blob.scare || !blob.run) return;
  busy = true; cancel(); hush();
  frights = frights.filter(v => t - v < 60000).concat(t);
  live(async () => {
    await ready('scare', 'run'); say(draw1('metus')); if (talk) talk.end = t + 1500;
    await play('scare', [[1, 360], [2, 240], [3, 380], [2, 130]]);
    const d = x > W / 2 ? 1 : -1; out = true;
    if (calm) cv.style.opacity = 0; else await go(d > 0 ? W + H * .75 : -H * .75, 'run');
    hush(); await wait(rnd(2200, 3800));
    const home = clampX(W / 2 - d * rnd(-.1, .1) * min(W, H * 2));
    if (calm) { x = home; cv.style.opacity = 1; } else { x = d > 0 ? W + H * .75 : -H * .75; await go(home); }
    out = false; busy = false; if (!calm) await front();
    await play('scare', [[5, 600], [6, 600]]);
    if (frights.length > 2 && blob.moods) { await ready('moods'); say(draw1('ira')); await play('moods', [[4, 2800], [0, 300]]); }
    else { say(draw1('redeo')); await play('scare', [[7, 1700], [0, 700]]); }
  });
}
hit.onclick = fright;

// ---------- dibujo ----------
function paint() {
  const [s, f] = fr, m = man.sheets[s], im = img[s]; if (!im) return;
  const [sx, sy, w, h, ax, by] = m.f[f], k = m.k;
  cx.drawImage(im, sx, sy, w, h, -ax * k, -by * k, w * k, h * k);
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = min(50, max(0, now - last)); last = now; if (paused || !img.idle) return;
  t += dt;
  const due = waits.filter(w => w.at <= t); if (due.length) { waits = waits.filter(w => w.at > t); due.forEach(w => w.ok()); }
  speech();
  const k = H / S * dpr;
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.imageSmoothingQuality = 'high';
  cx.setTransform(k * face, 0, 0, k, H * .68 * dpr, H * 1.14 * dpr);
  const run = moving === 'run';
  cx.fillStyle = 'rgba(176,84,20,.16)'; cx.beginPath(); cx.ellipse(run ? -10 : 0, -4, run ? 130 : 112, run ? 11 : 14, 0, 0, 7); cx.fill();
  if (!moving && !calm) cx.scale(1, 1 + sin(t / 620) * .003); // respira: toda la figura a la vez, sin deformarla
  paint();
  const px = v => Math.round(v * dpr) / dpr; // siempre sobre píxeles enteros, para que no se emborrone
  cv.style.transform = `translate3d(${px(x - H * .68)}px,${px(ground - H * 1.14)}px,0)`;
  hit.style.transform = `translate3d(${x - H * .18}px,${ground - H}px,0)`;
  if (talk) {
    const w = box.offsetWidth, by = ground - H * 1.09 - 6 - box.offsetHeight;
    let bx = max(16, min(W - w - 16, x - w / 2));
    if (by < 8) bx = x < W / 2 ? min(W - w - 8, x + H * .4) : max(8, x - H * .4 - w); // pantalla muy baja: al lado
    box.style.transform = `translate3d(${bx}px,${by < 8 ? max(76, by) : by}px,0)`;
  }
}

// ---------- arranque ----------
const get = async n => { const r = await fetch(`r/${man.sheets[n].a || n}.webp`); if (r.ok) blob[n] = await r.blob(); };
(async () => {
  man = await (await fetch('r/figurae.json')).json(); S = man.height; size(); x = W / 2; stand();
  await Promise.all([get('idle'), get('wave')]); await ready('idle');
  new ResizeObserver(size).observe(stage);
  requestAnimationFrame(v => { last = v; frame(v); stage.classList.add('on'); });
  live(async () => { await wait(500); await greet(); });
  for (const n of ['walk', 'turn', 'scare', 'run', 'write', 'talk', ...Object.keys(man.sheets)]) if (!blob[n]) await get(n).catch(() => {});
})();
window.romanus = {
  opt, pause: v => { paused = v; }, hush,
  act: k => { if (busy) return; cancel(); hush(); live(() => perform(k)); },
  get state() { return { x, W, H, face, fr, moving, out, busy, loaded: Object.keys(blob).length, open: Object.keys(img), last: lastKind }; },
};
}
