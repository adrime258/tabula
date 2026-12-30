// EXERCITIA. Usa BANCO (exercitia-data.js) y CORR (corrector.js)
{
const $ = s => document.querySelector(s), raiz = $('#exer'), body = document.body;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'], CAT = { G: 'Gramática', V: 'Vocabulario', M: 'Morfología' };
const NUM = { 10: 'Repaso rápido', 15: 'Repaso normal', 20: 'Repaso completo', 30: 'Repaso intensivo' };
const Q = new Map(); for (const b of BANCO) for (const q of b.q) Q.set(`${b.c}.${b.e}.${q.n}`, { ...q, id: `${b.c}.${b.e}.${q.n}`, c: b.c, e: b.e.replace(/\D/g, ''), k: b.k, p: b.p, x: b.x });
const mem = { get() { try { return JSON.parse(localStorage.getItem('tabula-exercitia')); } catch { return null; } }, set(v) { try { localStorage.setItem('tabula-exercitia', JSON.stringify(v)); } catch {} } };
let C = { caps: [], cats: ['G', 'V', 'M'], n: 10 }, S = null, err = false; // configuración, sesión, «solo errores»
{ const m = mem.get(); if (m?.C?.caps) C = m.C; if (m?.S?.ids?.length && m.S.ids.every(i => Q.has(i))) S = m.S; }
const guarda = () => mem.set({ C, S });
const cursiva = t => t.replace(/_([^_]+)_/g, '<i>$1</i>');
const baraja = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- elegir preguntas: reparto por capítulos y categorías, sin repetir ----------
const validas = () => [...Q.values()].filter(q => C.caps.includes(q.c) && C.cats.includes(q.k));
function elige(n) {
  const mazos = new Map(); for (const q of baraja(validas())) { const k = q.c; if (!mazos.has(k)) mazos.set(k, new Map()); const m = mazos.get(k); if (!m.has(q.k)) m.set(q.k, []); m.get(q.k).push(q.id); }
  const caps = baraja([...mazos.keys()]), giro = new Map(caps.map(c => [c, baraja([...mazos.get(c).keys()])])), sal = [];
  while (sal.length < n) {
    let hubo = false;
    for (const c of caps) { if (sal.length >= n) break; const g = giro.get(c); while (g.length) { const k = g.shift(), m = mazos.get(c).get(k); if (!m.length) continue; sal.push(m.pop()); if (m.length) g.push(k); hubo = true; break; } }
    if (!hubo) break;
  }
  return baraja(sal);
}

// ---------- configuración ----------
function configura() { // al entrar: ningún capítulo elegido y todas las categorías marcadas
  C.caps = []; C.cats = ['G', 'V', 'M'];
  body.classList.remove('agens');
  raiz.innerHTML = `<div><h1 lang="la">Exercitia</h1><p>Practica, corrige y afianza lo que sabes</p>
  <div id="ex-fil" class="vitrum"><section class="bloque"><div class="cab"><h2 id="t-c">Capítulos</h2><button class="leve" id="c-todos"></button></div><div id="caps" role="group" aria-labelledby="t-c">${ROM.slice(1).map((r, i) => `<button data-c="${i + 1}" aria-label="Capítulo ${r}">${r}</button>`).join('')}</div></section>
  <section class="bloque"><div class="cab"><h2 id="t-k">¿Qué quieres repasar?</h2></div><div id="cats" role="group" aria-labelledby="t-k">${Object.entries(CAT).map(([k, v]) => `<button data-k="${k}">${v}</button>`).join('')}</div></section>
  <section class="bloque"><div class="cab"><h2 id="t-n">Número de preguntas</h2></div><div id="nums" role="group" aria-labelledby="t-n">${Object.entries(NUM).map(([n, v]) => `<button data-n="${n}"><b>${n}</b><small>${v.replace('Repaso ', '').replace(/^./, c => c.toUpperCase())}</small></button>`).join('')}</div></section></div>
  <div id="ex-ini"><p id="ex-hay" role="status"></p><button class="cta" id="ex-go">INCIPERE EXERCITATIONEM</button></div></div>`;
  const pinta = () => {
    raiz.querySelectorAll('#caps button').forEach(b => b.setAttribute('aria-pressed', C.caps.includes(+b.dataset.c)));
    raiz.querySelectorAll('#cats button').forEach(b => b.setAttribute('aria-pressed', C.cats.includes(b.dataset.k)));
    raiz.querySelectorAll('#nums button').forEach(b => b.setAttribute('aria-pressed', C.n === +b.dataset.n));
    $('#c-todos').textContent = C.caps.length === 9 ? 'Quitar todos' : 'Elegir todos';
    const hay = validas().length, ok = hay >= C.n;
    $('#ex-hay').textContent = !C.caps.length ? 'Elige al menos un capítulo.' : !C.cats.length ? 'Elige al menos una categoría.' : ok ? `${hay} preguntas disponibles` : `Solo hay ${hay} preguntas con esa selección. Añade capítulos o categorías, o elige menos preguntas.`;
    $('#ex-go').disabled = !ok; guarda();
  };
  const alterna = (l, v) => l.includes(v) ? l.filter(x => x !== v) : [...l, v];
  $('#caps').onclick = e => { const b = e.target.closest('button'); if (b) { C.caps = alterna(C.caps, +b.dataset.c); pinta(); } };
  $('#cats').onclick = e => { const b = e.target.closest('button'); if (b) { C.cats = alterna(C.cats, b.dataset.k); pinta(); } };
  $('#nums').onclick = e => { const b = e.target.closest('button'); if (b) { C.n = +b.dataset.n; pinta(); } };
  $('#c-todos').onclick = () => { C.caps = C.caps.length === 9 ? [] : [1, 2, 3, 4, 5, 6, 7, 8, 9]; pinta(); };
  $('#ex-go').onclick = () => empieza(elige(C.n));
  pinta();
}
const empieza = ids => { S = { ids, r: {}, k: 0, fin: false }; err = false; guarda(); muestra(); };

// ---------- sesión ----------
const R = id => S.r[id] || [], llena = id => CORR.huecos(Q.get(id).t).every((_, j) => R(id)[j]?.trim());
function campo(h, j, v) {
  const an = h.f ? 0 : h.t ? 50 : Math.min(Math.max(6, h.s.length + 1) * 9.5 + 14, 190);
  const c = `<input class="hue ${h.t ? '' : 'pal'} ${h.f ? 'fra' : ''}" data-j="${j}" id="h-${j}" style="width:${an}px" value="${esc(v || '')}" aria-label="${h.f ? 'Escribe la frase' : h.t ? `Terminación de ${h.t}` : `Palabra ${j + 1}`}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">`;
  return h.t ? `<span class="ter"><span>${h.t}</span>${c}</span>` : c;
}
const HUE = /([^\s{}<>_|“”"(\[‘]*)\{[^}]*\}([.,:;?!”]*)/g;
function cuerpo(q, pon) { // pon(hueco, índice) dibuja el campo o la solución
  const hs = CORR.huecos(q.t); let j = 0;
  const f = t => cursiva(t).replace(HUE, (_, a, z) => { const h = hs[j]; return `<span class="g">${h.t ? '' : a}${pon(h, j++)}${z}</span>`; });
  if (!q.t.startsWith('T|')) return `<p class="txt lat" lang="la">${f(q.t).replace(/<span class="g">(<input class="hue pal fra"[^>]*>)([.!?]*)<\/span>/g, '$1')}</p>`;
  const [, caso, ...cel] = q.t.split('|');
  const fila = d => { const c = cel.map((x, i) => i % 2 === d ? x : null).filter(x => x !== null); return c.length ? `<tr><th scope="row">${d ? 'Plūr.' : 'Sing.'}</th>${c.map(x => `<td>${x}</td>`).join('')}</tr>` : ''; };
  cel.forEach((x, i) => { cel[i] = f(x); });
  return `<table class="lat" lang="la"><caption>${caso}</caption>${fila(0)}${fila(1)}</table>`;
}
function sesion() {
  body.classList.add('agens'); const n = S.ids.length, q = Q.get(S.ids[S.k]);
  raiz.innerHTML = `<div><div id="ex-top"><button id="ex-x" aria-label="Salir del repaso"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><span>Pregunta ${S.k + 1} de ${n}</span><span>Cap. ${ROM[q.c]}, ${CAT[q.k]}</span></div><div id="ex-bar"><i></i></div>
  <div id="carta" class="hoja"><p class="pide">${q.p}</p>${cuerpo(q, (h, j) => campo(h, j, R(q.id)[j]))}${q.h ? '<button class="pista">Ver pista</button>' : ''}</div>
  <div id="ex-pie"><button class="seg" id="ex-ant" ${S.k ? '' : 'disabled'}>Anterior</button><button class="cta" id="ex-sig">${S.k === n - 1 ? 'CORRIGERE' : 'Siguiente'}</button></div>
  <div id="puntos"></div><div id="aviso" class="hoja" role="alert" hidden></div></div>`;
  const puntos = () => { $('#puntos').innerHTML = S.ids.map((id, k) => `<button data-k="${k}" class="${llena(id) ? 'hecha' : ''}" ${k === S.k ? 'aria-current="step"' : ''} aria-label="Pregunta ${k + 1}, ${llena(id) ? 'contestada' : 'pendiente'}">${k + 1}</button>`).join(''); $('#ex-bar i').style.width = S.ids.filter(llena).length / n * 100 + '%'; };
  const ir = k => { S.k = Math.max(0, Math.min(n - 1, k)); guarda(); sesion(); raiz.scrollTop = 0; };
  const avisa = (t, bs) => { const a = $('#aviso'); a.innerHTML = `<p>${t}</p><div>${bs.map(([l, c], i) => `<button class="${c}" data-i="${i}">${l}</button>`).join('')}</div>`; a.hidden = false; a.onclick = e => { const b = e.target.closest('button'); if (b) bs[b.dataset.i][2](); }; a.scrollIntoView({ block: 'nearest' }); };
  puntos();
  $('#carta').oninput = e => { if (!e.target.dataset.j) return; (S.r[q.id] ||= [])[e.target.dataset.j] = e.target.value; puntos(); guarda(); };
  $('#carta').onkeydown = e => { if (e.key !== 'Enter' || !e.target.dataset.j) return; const s = $('#h-' + (+e.target.dataset.j + 1)); s ? s.focus() : $('#ex-sig').click(); };
  if (q.h) $('#carta .pista').onclick = e => { const p = document.createElement('p'); p.className = 'pista'; p.textContent = q.h; e.target.replaceWith(p); };
  $('#puntos').onclick = e => { const b = e.target.closest('button'); if (b) ir(+b.dataset.k); };
  $('#ex-ant').onclick = () => ir(S.k - 1);
  $('#ex-sig').onclick = () => {
    if (S.k < n - 1) return ir(S.k + 1);
    const f = S.ids.map((id, k) => llena(id) ? 0 : k + 1).filter(Boolean), fin = () => { S.fin = true; guarda(); muestra(); raiz.scrollTop = 0; };
    avisa(f.length ? `Te ${f.length > 1 ? 'quedan' : 'queda'} sin completar: ${f.join(', ')}.` : 'Has contestado todas las preguntas. Al entregar ya no podrás cambiarlas.', [...(f.length ? [[`Volver a la ${f[0]}`, 'seg', () => ir(f[0] - 1)]] : []), ['Entregar y corregir', 'cta', fin]]);
  };
  $('#ex-x').onclick = () => avisa('¿Quieres salir? Perderás las respuestas de este repaso.', [['Seguir aquí', 'seg', () => { $('#aviso').hidden = true; }], ['Salir', 'cta', () => { S = null; guarda(); muestra(); }]]);
}

// ---------- resultados ----------
// [nota mínima, lámina y dibujo del romano, frases]
const JUICIO = [
  [9, 'laurel', 7, ['¡Lo has hecho fenomenal! OPTIME!', '¡Digno de una corona de laurel! OPTIME!']],
  [7, 'moods', 3, ['¡Muy bien! Se nota que has trabajado. BENE!', '¡Qué buen repaso! MACTE!']],
  [5, 'moods', 7, ['¡Aprobado! Vas por buen camino: repasa los fallos y subirás enseguida.', 'Nada mal. Un repaso a los errores y la próxima será mejor.']],
  [3, 'scratch', 4, ['¡Vaya! Esta vez no ha salido como esperábamos. ¡No te rindas! Roma no se construyó en un día.', 'Hmm… Aquí hay cosas que repasar. Mira las correcciones y vuelve a intentarlo.']],
  [0, 'scare', 3, ['¡Ay, que no puedo ni mirar! Tranquilidad: lee las correcciones y lo intentamos otra vez.', '¡Eheu! Ha sido una batalla difícil, pero la guerra no está perdida. ¡A repasar!']],
];
let MAN; const manif = () => MAN ||= fetch('r/figurae.json').then(r => r.json());
async function retrato(cv, s, f) { // dibujo original, de cabeza a cintura
  const m = (await manif()).sheets[s], im = new Image(); im.src = `r/${m.a || s}.webp`; await im.decode();
  const [sx, sy, w, h] = m.f[f], alto = Math.min(h, 300 / m.k); cv.width = w; cv.height = alto;
  cv.getContext('2d').drawImage(im, sx, sy, w, alto, 0, 0, w, alto); cv.classList.add('ya'); // hasta aquí está oculto: así entra ya centrado
}
function resultado() {
  body.classList.remove('agens');
  const n = S.ids.length, rev = S.ids.map(id => CORR.revisa(Q.get(id), R(id))), ok = rev.filter(r => r.every(Boolean)).length, mal = S.ids.filter((_, i) => !rev[i].every(Boolean)), nota = CORR.nota(ok, n);
  const [, lam, fot, frases] = JUICIO.find(j => nota >= j[0]), coma = String(nota).replace('.', ',');
  S.f ??= Math.random() * frases.length | 0;
  raiz.innerHTML = `<div><div id="scaena"><div id="ex-marco"><canvas id="ex-rom" role="img" aria-label="El romano comenta tu resultado"></canvas></div>
  <div id="dicit"><b>${coma} <small>sobre 10</small></b><p>${frases[S.f] || frases[0]}</p><p class="cuenta"><span>${n} preguntas</span><span>${ok} ${ok === 1 ? 'correcta' : 'correctas'}</span><span>${n - ok} ${n - ok === 1 ? 'incorrecta' : 'incorrectas'}</span><span>${Math.round(ok / n * 100)} % de aciertos</span></p></div></div>
  <div id="ex-fin">${mal.length ? '<button class="cta" id="f-err">REPETERE ERRORES</button>' : ''}<button class="seg" id="f-nuevo">Nuevo repaso</button></div>
  <div class="cab"><h2>Corrección</h2>${mal.length && ok ? `<button class="leve" id="f-solo">${err ? 'Ver todas' : 'Ver solo los errores'}</button>` : ''}</div>${S.ids.map((id, i) => {
    const q = Q.get(id), v = rev[i], si = v.every(Boolean), r = R(id), hs = CORR.huecos(q.t); if (err && si) return '';
    const sol = h => h.s, entera = h => h.t + h.s, escrita = (h, x) => { x = x.trim().replace(/^[-–]/, ''); return esc(h.t && !CORR.norma(x).startsWith(CORR.norma(h.t)) ? h.t + x : x); };
    const fallos = hs.map((h, j) => [h, j]).filter(([, j]) => !v[j]), vac = fallos.filter(([, j]) => !r[j]?.trim());
    return `<article class="rev hoja ${si ? 'si' : ''}"><div class="tit"><span>${i + 1}</span><strong>${si ? 'Correcta' : 'Incorrecta'}</strong><span>Cap. ${ROM[q.c]}, ej. ${q.e}.${q.n}, ${CAT[q.k]}</span></div>${(q.t.startsWith('T|') ? `<p class="txt lat" lang="la">${cursiva(q.t.split('|').slice(1).join(' ')).replace(HUE, (() => { let j = 0; return (_, a) => `${a}<mark class="${v[j] ? 'si' : ''}">${sol(hs[j++])}</mark>`; })())}</p>` : cuerpo(q, (h, j) => `${h.t}<mark class="${v[j] ? 'si' : ''}">${si && r[j] && !h.t && !h.f && h.a.length > 1 ? esc(r[j].trim()) : sol(h)}</mark>`))}${
      vac.length === hs.length ? '<p>No la contestaste.</p>' : fallos.filter(([, j]) => r[j]?.trim()).map(([h, j]) => `<p>Escribiste <b class="lat">${escrita(h, r[j])}</b>. Lo correcto es <b class="lat">${entera(h)}</b>.</p>`).join('') + (vac.length ? `<p>Dejaste en blanco <b class="lat">${vac.map(([h]) => entera(h)).join(', ')}</b>.</p>` : '')}${si ? '' : `<p>${q.x}</p>`}</article>`;
  }).join('')}</div>`;
  retrato($('#ex-rom'), lam, fot).catch(() => {});
  if (mal.length) $('#f-err').onclick = () => empieza(baraja(mal));
  $('#f-nuevo').onclick = () => { S = null; guarda(); muestra(); raiz.scrollTop = 0; };
  if ($('#f-solo')) $('#f-solo').onclick = () => { const y = raiz.scrollTop; err = !err; resultado(); $('#ex-rom').style.animation = 'none'; raiz.scrollTop = y; };
}
raiz.addEventListener('scroll', () => body.classList.toggle('baja', raiz.scrollTop > 24), { passive: true });
const muestra = () => !S ? configura() : S.fin ? resultado() : sesion();
// Para Vocabula: el mismo romano y las mismas frases según la nota
const comenta = nota => { const [, l, f, fr] = JUICIO.find(j => nota >= j[0]); return { frase: fr[Math.random() * fr.length | 0], pinta: cv => retrato(cv, l, f).catch(() => {}) }; };
window.exercitia = { retrato: comenta, casa() { if (S && S.fin) { S = null; guarda(); } muestra(); raiz.scrollTop = 0; }, abre: v => { body.classList.toggle('exer', v); if (v) muestra(); else body.classList.remove('agens', 'baja'); }, elige, Q, get C() { return C; }, set C(v) { C = v; }, get S() { return S; } };
}
