// VOCABULA: Dictionarium, Flashcards e Imagines, con un solo banco (vocabula-data.js) y un solo progreso
{
  const raiz = document.querySelector('#voca'), $ = s => raiz.querySelector(s), body = document.body;
  const B = window.VOCES, por = new Map(B.map(w => [w.id, w])), RO = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  const TIPO = { n: 'Sustantivo', v: 'Verbo', a: 'Adjetivo', m: 'Número', p: 'Preposición', q: 'Pregunta', i: 'Expresión', d: 'Adverbio' };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const baraja = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const llano = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9ª.º ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const icono = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const FLECHA = icono('<path d="m9 5 7 7-7 7"/>'), ATRAS = icono('<path d="m15 5-7 7 7 7"/>'), CRUZ = icono('<path d="m6 6 12 12M18 6 6 18"/>');
  const signif = w => w.s.join(', '), LAT = w => `<span lang="la">${esc(w.l)}</span>`;

  // ---------- progreso común: caja (0 a 5), próximo repaso, intentos y fallos ----------
  const DIA = 864e5, ESPERA = [0, 6e5, DIA, 4 * DIA, 10 * DIA, 30 * DIA], DOMINIO = 3;
  let P = {}; try { const o = JSON.parse(localStorage.getItem('tabula-vocabula') || '{}'); for (const k in o) if (por.has(k) && Array.isArray(o[k])) P[k] = o[k]; } catch {}
  const guarda = () => { try { localStorage.setItem('tabula-vocabula', JSON.stringify(P)); } catch {} };
  const estado = id => !P[id] ? 'nueva' : P[id][0] >= DOMINIO ? 'dominada' : 'aprende';
  const vista = id => { if (!P[id]) { P[id] = [0, 0, 0, 0]; guarda(); } }; // consultarla en el diccionario ya cuenta como empezar
  const registra = (id, bien) => { // sube de caja si tocaba repasarla; un fallo la devuelve a la primera
    const p = P[id] ||= [0, 0, 0, 0], ya = Date.now(); p[2]++;
    if (!bien) { p[3]++; p[0] = 1; p[1] = 0; } else if (p[0] < 2 || ya >= p[1]) { p[0] = Math.min(5, p[0] + 1); p[1] = ya + ESPERA[p[0]]; }
    guarda();
  };
  const peso = id => { const p = P[id]; if (!p) return 3; if (p[3] && p[0] <= 1) return 8; if (p[0] < DOMINIO) return Date.now() >= p[1] ? 5 : 1.500; return Date.now() >= p[1] ? 2 : .3; };
  const elige = (l, n) => l.map(w => [Math.random() ** (1 / peso(w.id)), w]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]); // sin repetir

  // ---------- filtro de capítulos, compartido por las tres modalidades ----------
  const F = { cap: 1, caps: new Set(), q: '', orden: 'cap', n: 10, m: 10, juego: 'mixto' };
  const lista = () => B.filter(w => !F.caps.size || w.c.some(c => F.caps.has(c)));
  const placas = () => `<div class="cab"><h2>Capítulos</h2><span><button class="leve" data-a="todos">Elegir todos</button><button class="leve" data-a="limpia">Limpiar</button></span></div><div class="placas" role="group" aria-label="Capítulos">${RO.slice(1).map((r, i) => `<button data-c="${i + 1}" aria-label="Capítulo ${r}">${r}</button>`).join('')}</div>`;
  const conPlacas = pinta => {
    const p = () => { raiz.querySelectorAll('.placas button').forEach(b => b.setAttribute('aria-pressed', F.caps.has(+b.dataset.c))); $('[data-a=todos]').hidden = F.caps.size === 9; $('[data-a=limpia]').hidden = !F.caps.size; pinta(); };
    $('.placas').onclick = e => { const b = e.target.closest('button'); if (!b) return; const c = +b.dataset.c; F.caps.has(c) ? F.caps.delete(c) : F.caps.add(c); p(); };
    $('[data-a=todos]').onclick = () => { for (let i = 1; i < 10; i++) F.caps.add(i); p(); }; $('[data-a=limpia]').onclick = () => { F.caps.clear(); p(); }; p();
  };
  const ve = s => { location.hash = 'vocabula' + (s ? '/' + s : ''); };
  const cabeza = (t, d) => `<div class="vo-cab"><button class="vo-atras" aria-label="Volver a Vocabula">${ATRAS}</button><h1 lang="la">${t}</h1><p>${d}</p></div>`;
  const marco = h => { limpiaTeclas(); raiz.innerHTML = `<div>${h}</div>`; raiz.scrollTop = 0; const a = $('.vo-atras'); if (a) a.onclick = () => ve(''); };
  let tecla = null; const limpiaTeclas = () => { tecla = null; };
  addEventListener('keydown', e => { if (tecla && body.classList.contains('voca') && !e.isComposing) tecla(e); });
  const dibujo = (w, k = '') => { const f = VOCES_FILAS[w.i[0]], i = w.i[1]; return `<span class="dib ${k}" style="background-image:url(v/${w.i[0]}.webp);background-size:500% ${f * 100}%;background-position:${i % 5 * 25}% ${f > 1 ? (i / 5 | 0) / (f - 1) * 100 : 0}%"></span>`; };

  // ---------- portada ----------
  const cuenta = () => { let d = 0, a = 0; for (const w of B) { const e = estado(w.id); if (e === 'dominada') d++; else if (e === 'aprende') a++; } return [d, a]; };
  const portada = () => {
    const [d, a] = cuenta();
    marco(`<h1 lang="la">Vocabula</h1><p>Consulta, memoriza y reconoce las palabras</p>
    <div class="vo-pro"><span>Palabras dominadas: ${d} de ${B.length}${a ? `. En aprendizaje: ${a}` : ''}</span><div aria-hidden="true"><i class="a" style="width:${(d + a) / B.length * 100}%"></i><i style="width:${d / B.length * 100}%"></i></div></div>
    <div id="vo-menu">${[
      ['dictionarium', 'Dictionarium', 'Consulta las palabras latinas de cada capítulo y descubre su significado', '<path d="M12 6.600C10 5 7 4.400 3 4.600v13.600c4-.2 7 .4 9 2 2-1.600 5-2.200 9-2V4.600c-4-.2-7 .4-9 2ZM12 6.600v13.600"/><path d="M6 9c1.300 0 2.300.2 3.200.6M6 12.600c1.300 0 2.300.2 3.200.6"/><circle cx="16.800" cy="11" r="2.300"/><path d="m18.500 12.700 1.300 1.300"/>'],
      ['flashcards', 'Flashcards', 'Aprende y memoriza el vocabulario mediante juegos y tarjetas interactivas', '<rect x="8.500" y="3.500" width="11.500" height="15" rx="2.300" transform="rotate(8 14 11)"/><path d="M7.200 6.400 5 7a2.200 2.200 0 0 0-1.500 2.700l2.600 9a2.200 2.200 0 0 0 2.700 1.500l5-1.400"/><path d="m12.300 13.300 2.200-5.600 1.300 6.100M13 11.600l2.500.3"/>'],
      ['imagines', 'Imagines', 'Observa las imágenes y demuestra que conoces las palabras en latín', '<rect x="3.500" y="4.500" width="17" height="15" rx="2.600"/><circle cx="8.600" cy="9.400" r="1.700"/><path d="m4 17.500 4.800-4.600 3.200 3 3.600-4.400 4.700 5"/>'],
    ].map(([k, t, x, i]) => `<button class="vo-op ${k}" data-ir="${k}"><span class="ic">${icono(i)}</span><span class="tx"><b lang="la">${t}</b><span>${x}</span></span>${FLECHA}</button>`).join('')}</div>`);
    $('#vo-menu').onclick = e => { const b = e.target.closest('button'); if (b) ve(b.dataset.ir); };
  };

  // ---------- DICTIONARIUM ----------
  let abierta = '';
  const PUNTO = { nueva: 'Nueva', aprende: 'En aprendizaje', dominada: 'Dominada' };
  const punto = id => { const e = estado(id); return `<i class="pto ${e}" title="${PUNTO[e]}"></i>`; };
  const formas = w => w.k === 'n' ? `, ${w.g}` : w.k === 'a' || w.k === 'm' ? (w.x.length > 1 ? ', ' + w.x[1][1].split(' + ')[0] : '') : '';
  const ficha = w => `<div class="vo-det">${w.i ? dibujo(w, 'mini') : ''}<div><p class="ti">${w.d}</p>${w.x.length ? `<dl>${w.x.filter(([a]) => w.k !== 'n' || !/^(Género|Declinación)$/.test(a)).map(([a, b]) => `<div><dt>${a}</dt><dd${/^(Nom|Gen(?!é)|Sing|Plur|Inf|Masc|Fem|Neu|Formas|Con «)/.test(a) ? ' lang="la"' : ''}>${esc(b)}</dd></div>`).join('')}</dl>` : ''}<p class="ej"><span lang="la">${esc(w.e)}</span><span>${esc(w.t)}</span></p><p class="es">${w.c.length > 1 ? 'Capítulos' : 'Capítulo'} ${w.c.map(c => RO[c]).join(' y ')}. ${PUNTO[estado(w.id)]}.</p></div></div>`;
  const fila = w => `<li><button class="vo-fi" data-id="${w.id}" aria-expanded="${abierta === w.id}">${punto(w.id)}<span class="la" lang="la"><b>${esc(w.l)}</b><small>${esc(formas(w))}</small></span><span class="si">${esc(signif(w))}</span></button>${abierta === w.id ? ficha(w) : ''}</li>`;
  const letra = w => llano(w.l).replace(/[^a-z]/g, '')[0].toUpperCase(), clave = w => llano(w.l).replace(/[^a-z ]/g, '');
  const dicc = () => {
    marco(cabeza('Dictionarium', 'Todas las palabras, capítulo a capítulo') + `<div class="vo-fil vitrum"><div class="cab"><h2>Elige un capítulo</h2></div><div class="placas" role="group" aria-label="Capítulos">${RO.slice(1).map((r, i) => `<button data-c="${i + 1}" aria-label="Capítulo ${r}">${r}</button>`).join('')}</div>
      <div class="vo-pie"><div class="ops" role="radiogroup" aria-label="Orden"><button class="gema" role="radio" data-o="cap">Orden del libro</button><button class="gema" role="radio" data-o="abc">Alfabético</button></div>
      <label class="vo-bus">${icono('<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>')}<input type="search" placeholder="Buscar en todos los capítulos" aria-label="Buscar una palabra" autocomplete="off" autocapitalize="none" spellcheck="false"></label></div></div>
      <p class="vo-hay" aria-live="polite"></p><div id="vo-lis"></div>`);
    const inp = $('.vo-bus input'); inp.value = F.q;
    const pinta = () => {
      const q = llano(F.q), cq = q.replace(/j/g, 'i'), r = B.filter(w => { if (!q) return w.c.includes(F.cap); const la = llano([w.l, w.g, ...w.x.map(x => x[1]), ...(w.o || [])].join(' ')), es = llano([...w.s, ...w.a].join(' ')); return la.includes(cq) || la.replace(/u/g, 'v').includes(cq.replace(/u/g, 'v')) || (' ' + es).includes(' ' + q); });
      if (q) { const v = w => clave(w) === cq || w.s.some(s => llano(s) === q) ? 0 : clave(w).startsWith(cq) || w.s.some(s => llano(s).startsWith(q)) ? 1 : 2; r.sort((a, b) => v(a) - v(b)); }
      const g = new Map(), de = w => F.orden === 'abc' ? letra(w) : F.cap;
      if (F.orden === 'abc' && !q) r.sort((a, b) => clave(a).localeCompare(clave(b)));
      if (q) g.set('', r); else for (const w of r) { const k = de(w); if (!g.has(k)) g.set(k, []); g.get(k).push(w); }
      const gs = [...g].sort((a, b) => typeof a[0] === 'number' ? a[0] - b[0] : 0);
      $('.vo-hay').innerHTML = (r.length === 1 ? '1 palabra' : `${r.length} palabras`) + (q ? ' en todos los capítulos' : '');
      raiz.querySelectorAll('.placas button').forEach(b => b.setAttribute('aria-pressed', !q && +b.dataset.c === F.cap));
      $('#vo-lis').innerHTML = r.length ? gs.map(([k, ws]) => `${k ? `<h2>${F.orden === 'abc' ? k : 'Capítulo ' + RO[k]}</h2>` : ''}<ul>${ws.map(fila).join('')}</ul>`).join('') : '<p class="vo-nada">No hay ninguna palabra con esa búsqueda. Prueba con otra o cambia los capítulos.</p>';
      raiz.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-checked', b.dataset.o === F.orden));
    };
    pinta(); $('.placas').onclick = e => { const b = e.target.closest('button'); if (b) { F.cap = +b.dataset.c; F.q = inp.value = ''; abierta = ''; pinta(); } };
    inp.oninput = () => { F.q = inp.value; pinta(); }; inp.onkeydown = e => { if (e.key === 'Enter') inp.blur(); };
    $('.ops').onclick = e => { const b = e.target.closest('button'); if (b) { F.orden = b.dataset.o; pinta(); } };
    $('#vo-lis').onclick = e => {
      const b = e.target.closest('.vo-fi'); if (!b) return; const id = b.dataset.id, antes = abierta;
      abierta = antes === id ? '' : id; if (abierta) vista(id);
      for (const x of new Set([antes, id])) { const li = $(`.vo-fi[data-id="${x}"]`)?.parentNode; if (li) li.outerHTML = fila(por.get(x)); }
      $(`.vo-fi[data-id="${id}"]`).focus({ preventScroll: true });
    };
  };

  // ---------- corrección ----------
  const ART = /^(el|la|los|las|un|una|unos|unas|lo|se|me) (?=.)/;
  const limpio = s => { let t = llano(String(s).replace(/\([^)]*\)/g, ' ')); while (ART.test(t)) t = t.replace(ART, ''); return t; };
  const trad = w => new Set([...w.s, ...w.a].flatMap(s => { const t = limpio(s), l = [t, limpio(String(s).replace(/[()]/g, ''))]; if ('amnq'.includes(w.k) && w.k !== 'n' && /o(s?)$/.test(t)) l.push(t.replace(/o(s?)$/, 'a$1')); return l; }).filter(Boolean));
  const TRAD = new Map(B.map(w => [w.id, trad(w)])), TODAS = new Set([...TRAD.values()].flatMap(s => [...s]));
  const roce = (a, b) => [...TRAD.get(a.id)].some(x => TRAD.get(b.id).has(x)); // comparten algún significado
  const dista1 = (a, b) => { if (Math.abs(a.length - b.length) > 1 || a === b) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; let x = a.length - 1, y = b.length - 1; while (x >= i && y >= i && a[x] === b[y]) x--, y--; return x - i < 1 && y - i < 1 || (x - i === 1 && y - i === 1 && a[i] === b[y] && a[x] === b[i]); };
  const esBien = (w, r) => { // 2 bien, 1 bien con una errata, 0 mal
    const v = limpio(r), T = TRAD.get(w.id); if (!v) return 0; if (T.has(v)) return 2;
    const ps = r.split(/[,;/]| o /).map(limpio).filter(Boolean); if (ps.length > 1 && ps.every(p => T.has(p))) return 2;
    return v.length > 5 && !TODAS.has(v) && [...T].some(t => t.length > 5 && dista1(t, v)) ? 1 : 0;
  };
  const latin = s => llano(s).replace(/[^a-z0-9 ]/g, '').replace(/j/g, 'i').replace(/v/g, 'u').trim();
  const laBien = (w, r) => { const v = latin(r); if (!v) return 0; return v === latin(w.l) ? 2 : (w.o || []).some(o => latin(o) === v) ? 1 : 0; };

  // ---------- resultados, comunes a los dos juegos ----------
  const fin = (ok, mal, tot, titulo, otra) => {
    body.classList.remove('agens'); const nota = CORR.nota(ok, tot), r = exercitia.retrato(nota);
    marco(`<div id="scaena"><div id="ex-marco"><canvas class="vo-rom" role="img" aria-label="El romano comenta tu resultado"></canvas></div>
    <div id="dicit"><b>${String(nota).replace('.', ',')} <small>sobre 10</small></b><p>${r.frase}</p><p class="cuenta"><span>${tot} ${titulo}</span><span>${ok} ${ok === 1 ? 'acierto' : 'aciertos'}</span><span>${tot - ok} ${tot - ok === 1 ? 'error' : 'errores'}</span><span>${Math.round(ok / tot * 100)} % de aciertos</span></p></div></div>
    <div class="vo-bot">${mal.length ? `<button class="cta" data-a="err">${mal.length === 1 ? 'Repetir la palabra fallada' : 'Repetir las falladas'}</button>` : ''}<button class="${mal.length ? 'seg' : 'cta'}" data-a="otra">Otra ronda</button><button class="seg" data-a="sale">Elegir capítulos</button></div>
    ${mal.length ? `<h2 class="vo-h2">Para repasar</h2><div id="vo-lis"><ul>${mal.map(w => `<li><div class="vo-fi">${punto(w.id)}<span class="la" lang="la"><b>${esc(w.l)}</b><small>${esc(formas(w))}</small></span><span class="si">${esc(signif(w))}</span></div></li>`).join('')}</ul></div>` : ''}`);
    r.pinta($('.vo-rom')); if (mal.length) $('[data-a=err]').onclick = () => otra(mal); $('[data-a=otra]').onclick = () => otra(null); $('[data-a=sale]').onclick = () => { S = null; muestra(); };
  };
  const barra = (i, t, x) => `<div id="ex-top"><button data-a="x" aria-label="Terminar">${CRUZ}</button><span>${x}</span><span>${i} de ${t}</span></div><div id="ex-bar"><i style="width:${(i - 1) / t * 100}%"></i></div>`;
  const cinta = (l, v) => `<div class="ops" role="radiogroup" aria-label="Cantidad">${l.map(n => `<button class="gema" role="radio" aria-checked="${v === n}" data-n="${n}">${n}</button>`).join('')}</div>`;

  // ---------- FLASHCARDS ----------
  // Siempre igual: grupos de cinco palabras; primero las tarjetas y después preguntas solo sobre esas cinco
  const JUEGOS = { mixto: ['Mezcla', 'Tarjetas, parejas y preguntas'], elegir: ['Elegir', 'Tarjetas y elegir el significado'], escribir: ['Escribir', 'Tarjetas y escribir la traducción'], parejas: ['Parejas', 'Tarjetas y unir cada palabra'], tarjeta: ['Solo tarjetas', 'Memoriza, sin preguntas'] };
  let S = null;
  const flash = () => {
    if (S) return paso();
    marco(cabeza('Flashcards', 'Juega con las palabras hasta que sean tuyas') + `<div class="vo-fil vitrum">${placas()}
      <h2>¿Cómo quieres practicar?</h2><p class="vo-exp">Primero ves las palabras en tarjetas, de cinco en cinco. Después te pregunto solo esas.</p><div id="vo-jue" role="radiogroup" aria-label="Juego">${Object.entries(JUEGOS).map(([k, [t, d]]) => `<button role="radio" data-j="${k}"><b>${t}</b><small>${d}</small></button>`).join('')}</div>
      <h2 class="c">Número de palabras</h2>${cinta([5, 10, 15], F.m)}</div><div class="vo-ini"><p aria-live="polite"></p><button class="cta" data-a="va">Empezar</button></div>`);
    const pinta = () => {
      const l = lista(), r = l.filter(w => P[w.id] && P[w.id][3] && P[w.id][0] <= 1).length;
      $('.vo-ini p').textContent = `${l.length} palabras disponibles${r ? `. ${r} para repasar` : ''}`;
      raiz.querySelectorAll('[data-j]').forEach(b => b.setAttribute('aria-checked', b.dataset.j === F.juego)); raiz.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-checked', +b.dataset.n === F.m));
    };
    conPlacas(pinta);
    $('#vo-jue').onclick = e => { const b = e.target.closest('button'); if (b) { F.juego = b.dataset.j; pinta(); } };
    $('.vo-fil > .ops').onclick = e => { const b = e.target.closest('button'); if (b) { F.m = +b.dataset.n; pinta(); } };
    $('[data-a=va]').onclick = () => arranca(null);
  };
  const separa = ws => { const g = []; for (const w of ws) { let x = g.find(y => y.length < 5 && !y.some(z => roce(z, w))); if (!x) g.push(x = []); x.push(w); } return g; }; // grupos de 5 sin significados comunes
  const grupos = (ws, n) => { // de cinco en cinco, sin dos palabras de igual significado en el mismo grupo si se puede evitar
    const r = [...ws], g = []; n = Math.min(n, r.length);
    while (n) { const x = [], k = Math.min(5, n); for (let i = 0; i < r.length && x.length < k;) x.some(y => roce(y, r[i])) ? i++ : x.push(r.splice(i, 1)[0]); while (x.length < k) x.push(r.shift()); g.push(x); n -= k; }
    return g;
  };
  const arranca = solo => {
    const gs = solo ? grupos(baraja(solo), solo.length) : grupos(elige(lista(), B.length), F.m), j = F.juego, cola = [];
    const pregunta1 = w => w.id === 'ne' || j === 'elegir' || j === 'parejas' ? 'elegir' : j === 'escribir' ? 'escribir' : P[w.id]?.[0] && Math.random() < .6 ? 'escribir' : 'elegir'; // «-ne» no tiene traducción que se pueda escribir
    gs.forEach((g, l) => {
      const mas = p => cola.push({ ...p, l, g });
      g.forEach(w => mas({ w, j: 'tarjeta', ve: j !== 'tarjeta' })); if (j === 'tarjeta') return;
      const pares = j === 'mixto' || j === 'parejas' ? separa(g).filter(x => x.length > 2) : [], enPar = new Set(pares.flat());
      pares.forEach(x => mas({ j: 'parejas', par: x, extra: j === 'mixto' }));
      baraja(g).forEach(w => { if (j !== 'parejas' || !enPar.has(w)) mas({ w, j: pregunta1(w) }); });
    });
    S = { t: 'f', cola, i: 0, tot: cola.length, gs: gs.length, bien: new Map(), palabras: new Set(gs.flat().map(w => w.id)) }; paso();
  };
  const apunta = (w, ok) => { registra(w.id, ok); if (!S.bien.has(w.id)) S.bien.set(w.id, ok); else if (!ok) S.bien.set(w.id, false); };
  const repite = p => { // vuelve a salir un poco después, sin salirse de su grupo ni de su fase
    if ((p.v || 0) >= (p.ve ? 1 : 2)) return; let k = S.i + 1; const q = S.cola;
    while (k < q.length && k < S.i + (p.ve ? 99 : 4) && q[k].l === p.l && !!q[k].ve === !!p.ve) k++;
    q.splice(k, 0, { ...p, v: (p.v || 0) + 1 }); S.tot = q.length;
  };
  const sigue = () => { if (!S) return; S.i++; S.t === 'i' ? lamina() : paso(); };
  const paso = () => {
    if (S.i >= S.cola.length) { const ids = [...S.bien.keys()], mal = ids.filter(i => !S.bien.get(i)).map(i => por.get(i)); const s = S; S = null; return fin(ids.length - mal.length, mal, ids.length, ids.length === 1 ? 'palabra' : 'palabras', m => arranca(m)); }
    body.classList.add('agens'); const p = S.cola[S.i];
    ({ tarjeta, elegir, escribir, parejas })[p.j](p);
    $('[data-a=x]').onclick = () => { const ids = [...S.bien.keys()]; const mal = ids.filter(i => !S.bien.get(i)).map(i => por.get(i)); S = null; if (ids.length > 2) fin(ids.length - mal.length, mal, ids.length, 'palabras', m => arranca(m)); else { body.classList.remove('agens'); flash(); } };
  };
  const tope = p => barra(S.i + 1, S.tot, (S.gs > 1 ? `Grupo ${p.l + 1} de ${S.gs}: ` : '') + (p.j === 'tarjeta' ? 'memoriza' : 'ahora te pregunto')).replace(/<span>(memoriza|ahora)/, (_, a) => '<span>' + a[0].toUpperCase() + a.slice(1));
  const ORN = '<svg class="orn" viewBox="0 0 120 12" fill="none" stroke="currentColor" stroke-width="1.200" stroke-linecap="round" aria-hidden="true"><path d="M4 6h36M80 6h36"/><path d="M60 1.500c2.500 2 2.500 7 0 9-2.500-2-2.500-7 0-9ZM54 6c-3-3-7-3-9 0 2 3 6 3 9 0ZM66 6c3-3 7-3 9 0-2 3-6 3-9 0Z"/></svg>';
  const tarjeta = p => {
    const w = p.w; marco(tope(p) + `<div class="vo-esc"><button id="vo-car" aria-label="Dar la vuelta a la tarjeta"><span class="cara">${ORN}<b lang="la">${esc(w.l)}</b><small>${TIPO[w.k]}</small><em>Toca para ver el significado</em></span>
      <span class="cara dorso" aria-hidden="true"><b lang="la">${esc(w.l)}<i>${esc(formas(w))}</i></b><strong>${esc(signif(w))}</strong><span class="ej"><span lang="la">${esc(w.e)}</span><span>${esc(w.t)}</span></span></span></button></div>
      <div class="vo-bot dos" id="vo-dec" aria-hidden="true"><button class="seg" data-r="0" tabindex="-1">Necesito repasarla</button><button class="cta" data-r="1" tabindex="-1">Me la sé</button></div>`);
    const c = $('#vo-car'), d = $('#vo-dec'); let ya = false;
    const gira = () => { c.classList.toggle('vuelta'); if (!ya) { ya = true; d.removeAttribute('aria-hidden'); d.classList.add('on'); d.querySelectorAll('button').forEach(b => b.removeAttribute('tabindex')); c.querySelector('.dorso').removeAttribute('aria-hidden'); } };
    const di = ok => { if (!ya) return; tecla = null; if (p.ve) vista(w.id); else apunta(w, ok); if (!ok) repite(p); c.parentNode.classList.add(ok ? 'fuera' : 'vuelve'); setTimeout(() => S && sigue(), matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 230); d.onclick = null; };
    c.onclick = gira; d.onclick = e => { const b = e.target.closest('button'); if (b) di(b.dataset.r === '1'); };
    tecla = e => { if (e.target.closest('#vo-dec')) return; if (e.key === ' ' && e.target !== c) { e.preventDefault(); gira(); } else if (ya && e.key === 'ArrowRight') di(true); else if (ya && e.key === 'ArrowLeft') di(false); };
  };
  const pie = (ok, w, h = '') => `<div class="vo-res ${ok ? 'si' : 'no'}" role="status"><p>${ok ? h || 'Correcto' : `La respuesta es: ${h || `<b>${esc(signif(w))}</b>`}`}</p><button class="cta" data-a="sig">Siguiente</button></div>`;
  const elegir = p => {
    const w = p.w, mal = []; for (const x of [...baraja(p.g), ...baraja(lista().filter(y => y.k === w.k)), ...baraja(B.filter(y => y.k === w.k)), ...baraja(lista()), ...baraja(B)]) { if (mal.length === 3) break; if (x !== w && !mal.includes(x) && !roce(x, w) && !mal.some(m => roce(m, x))) mal.push(x); }
    const ops = baraja([w, ...mal]);
    marco(tope(p) + `<div class="vo-pal"><b lang="la">${esc(w.l)}</b><small>${TIPO[w.k]}</small></div><div id="vo-ops">${ops.map(o => `<button data-id="${o.id}">${esc(signif(o))}</button>`).join('')}</div><div class="vo-hue"></div>`);
    const di = id => {
      tecla = null; const ok = id === w.id; apunta(w, ok); if (!ok) repite(p);
      raiz.querySelectorAll('#vo-ops button').forEach(b => { b.disabled = true; if (b.dataset.id === w.id) b.className = 'si'; else if (b.dataset.id === id) b.className = 'no'; });
      $('.vo-hue').innerHTML = pie(ok, w); const s = $('[data-a=sig]'); s.onclick = sigue; s.focus({ preventScroll: true });
    };
    $('#vo-ops').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) di(b.dataset.id); };
    tecla = e => { const o = ops[+e.key - 1]; if (o) di(o.id); };
  };
  const campo = (et, len) => `<form class="vo-for" autocomplete="off"><input type="text" aria-label="${et}" placeholder="${et}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="cta">Comprobar</button></form><div class="vo-hue"></div>`;
  const pregunta = (hecho) => { // un campo, comprobar y seguir
    const f = $('.vo-for'), i = f.querySelector('input'); i.focus({ preventScroll: true });
    f.onsubmit = e => { e.preventDefault(); if (!i.value.trim()) { i.focus(); i.classList.remove('tiembla'); void i.offsetWidth; i.classList.add('tiembla'); return; } const [ok, h] = hecho(i.value); i.readOnly = true; i.classList.add(ok ? 'si' : 'no'); f.querySelector('button').hidden = true; $('.vo-hue').innerHTML = h; const s = $('[data-a=sig]'); s.onclick = sigue; s.focus({ preventScroll: true }); };
  };
  const escribir = p => {
    const w = p.w; marco(tope(p) + `<div class="vo-pal"><b lang="la">${esc(w.l)}</b><small>${TIPO[w.k]}</small></div>` + campo('Escribe el significado'));
    pregunta(v => { const n = esBien(w, v); apunta(w, !!n); if (!n) repite(p); return [n, pie(n, w, n === 1 ? `Correcto, pero revisa cómo se escribe: <b>${esc(signif(w))}</b>` : n ? `Correcto: <b>${esc(signif(w))}</b>` : '')]; });
  };
  const parejas = p => {
    const g = p.par; marco(tope(p) + `<div id="vo-par"><div>${baraja(g).map(w => `<button lang="la" data-l="${w.id}">${esc(w.l)}</button>`).join('')}</div><div>${baraja(g).map(w => `<button data-e="${w.id}">${esc(w.s[0])}</button>`).join('')}</div></div><div class="vo-hue"></div>`);
    let a = null, quedan = g.length; const mal = new Set();
    $('#vo-par').onclick = e => {
      const b = e.target.closest('button'); if (!b || b.classList.contains('si')) return; const lado = b.dataset.l ? 'l' : 'e';
      if (!a || a.dataset[lado]) { a?.classList.remove('el'); a = a === b ? null : b; a?.classList.add('el'); return; }
      const x = a, id = b.dataset.l || b.dataset.e, jd = x.dataset.l || x.dataset.e; a = null; x.classList.remove('el');
      if (id === jd) { x.classList.add('si'); b.classList.add('si'); if (S.palabras.has(id)) { if (!p.extra || mal.has(id)) apunta(por.get(id), !mal.has(id)); } if (!--quedan) { $('.vo-hue').innerHTML = `<div class="vo-res si" role="status"><p>${mal.size ? 'Parejas completas' : 'Todas a la primera'}</p><button class="cta" data-a="sig">Siguiente</button></div>`; const s = $('[data-a=sig]'); s.onclick = sigue; s.focus({ preventScroll: true }); } }
      else { mal.add(id).add(jd); for (const y of [x, b]) { y.classList.add('no'); setTimeout(() => y.classList.remove('no'), 500); } }
    };
  };

  // ---------- IMAGINES ----------
  const conImagen = () => lista().filter(w => w.i);
  const carga = ws => Promise.all([...new Set(ws.map(w => w.i[0]))].map(c => { const m = new Image(); m.src = `v/${c}.webp`; return m.decode().catch(() => {}); }));
  const imagenes = () => {
    if (S) return lamina();
    marco(cabeza('Imagines', 'Mira la imagen y escribe la palabra en latín') + `<div class="vo-fil vitrum">${placas()}<h2 class="c">Número de imágenes</h2>${cinta([10, 15, 20], F.n)}</div>
      <div class="vo-ini"><p aria-live="polite"></p><button class="cta" data-a="va">Empezar</button></div>`);
    const pinta = () => { const l = conImagen().length; $('.vo-ini p').textContent = `${l} ${l === 1 ? 'imagen disponible' : 'imágenes disponibles'}`; raiz.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-checked', +b.dataset.n === F.n)); };
    conPlacas(pinta);
    $('.vo-fil > .ops').onclick = e => { const b = e.target.closest('button'); if (b) { F.n = +b.dataset.n; pinta(); } };
    $('[data-a=va]').onclick = e => { e.target.disabled = true; e.target.textContent = 'Preparando…'; proyecta(null); };
  };
  const proyecta = async solo => { const ws = solo ? baraja(solo) : elige(conImagen(), F.n); await carga(ws); if (!body.classList.contains('voca') || donde !== 'imagines') return; S = { t: 'i', cola: ws, i: 0, tot: ws.length, bien: new Map(), palabras: new Set(ws.map(w => w.id)) }; lamina(); };
  const PIDE = { v: 'Escribe el verbo, como en «cantat»', a: 'Escribe el adjetivo, como en «bonus»', m: 'Escribe el número con letras', p: 'Escribe la preposición', i: 'Escribe el saludo' };
  const lamina = () => {
    const acaba = () => { const ids = [...S.bien.keys()], mal = ids.filter(i => !S.bien.get(i)).map(i => por.get(i)); S = null; fin(ids.length - mal.length, mal, ids.length, ids.length === 1 ? 'imagen' : 'imágenes', m => proyecta(m)); };
    if (S.i >= S.tot) return acaba();
    body.classList.add('agens'); const w = S.cola[S.i];
    marco(barra(S.i + 1, S.tot, TIPO[w.k]) + `<div class="vo-lam">${dibujo(w)}</div><p class="vo-pide">${PIDE[w.k] || 'Escribe la palabra latina'}</p>` + campo('En latín') + '<button class="leve vo-pis">Ver una pista</button>');
    $('.dib').setAttribute('role', 'img'); $('.dib').setAttribute('aria-label', `Imagen: ${w.s[0]}`);
    $('.vo-pis').onclick = e => { const t = w.l.replace(/!/, ''); e.target.outerHTML = `<p class="vo-pide">Empieza por <b lang="la">${esc(t[0])}</b> y tiene ${t.length} letras</p>`; $('.vo-for input').focus({ preventScroll: true }); };
    $('[data-a=x]').onclick = () => { if (S.bien.size > 2) acaba(); else { S = null; body.classList.remove('agens'); imagenes(); } };
    pregunta(v => { const n = laBien(w, v); apunta(w, !!n); $('.vo-pis')?.remove(); const b = `<b lang="la">${esc(w.l)}</b>, ${esc(w.s[0])}`; return [n, pie(n, w, n === 1 ? `Correcto. También vale ${b}` : n ? `Correcto: ${b}` : b)]; });
  };

  // ---------- entrada ----------
  let donde = null;
  const muestra = () => { limpiaTeclas(); ({ dictionarium: dicc, flashcards: flash, imagines: imagenes }[donde] || portada)(); };
  raiz.addEventListener('scroll', () => body.classList.toggle('baja', raiz.scrollTop > 24 && body.classList.contains('voca')), { passive: true });
  window.vocabula = { casa() { S = null; body.classList.remove('agens', 'baja'); donde = ''; muestra(); }, abre(v, sub) {
    body.classList.toggle('voca', v);
    if (!v) { donde = null; S = null; limpiaTeclas(); return; }
    const n = ['dictionarium', 'flashcards', 'imagines'].includes(sub) ? sub : ''; body.classList.remove('baja');
    if (n !== donde) { S = null; body.classList.remove('agens'); donde = n; muestra(); }
  }, B, F, get P() { return P; }, set P(v) { P = v; }, elige, lista, esBien, laBien, estado, registra, peso, roce, get S() { return S; } };
}
