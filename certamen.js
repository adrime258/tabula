// CERTAMEN: misiones. Cada prueba tiene su mecánica y varias versiones; todo el latín cabe en el capítulo tope de su misión
{
  const raiz = document.querySelector('#cert'), $ = s => raiz.querySelector(s), $$ = s => [...raiz.querySelectorAll(s)], body = document.body;
  const RO = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'], { la, cara, uno, lista: L, JO } = PRUEBAS, svg = (d, v = '0 0 24 24') => `<svg viewBox="${v}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const CRUZ = svg('<path d="m6 6 12 12M18 6 6 18"/>');
  const TIPOS = {
    ordo: ['Ordo', 'Reconstruye la escena', '<path d="M4 6.500h6v5H4zM14 4h6v5h-6zM9 15h6v5H9z"/><path d="M7 11.500V17h2M17 9v8.500h-2"/>'],
    indagator: ['Indagator', 'Descubre el error', '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M8 10.500h5"/>'],
    restituere: ['Restituere', 'Restaura la inscripción', '<path d="M5 4h14v16l-4-2-3 2-3-2-4 2z"/><path d="m13 4-2 5 3 3-3 4"/>'],
    nuntius: ['Nuntius', 'Descifra el mensaje', '<path d="M6 5h12v14H6z"/><path d="M4 5a1.5 1.5 0 0 1 3 0M17 19a1.5 1.5 0 0 0 3 0M9 9h6M9 12.500h6M9 16h3"/>'],
    tabula: ['Tabula Romana', 'Resuelve el enigma', '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 12h16M12 4v16"/><circle cx="8" cy="8" r="1.2"/><circle cx="16" cy="16" r="1.2"/>'],
  };

  // ---------- misiones ----------
  const ficha = (id, tope, niv, n, d, obj, fin, p, arte = '') => ({ id, tope, niv, n, d, obj, fin, cls: 'm-' + id, arte, p: p.map(k => L[k]) }), friso = ks => `<span class="friso">${ks.map(k => cara(k)).join('')}</span>`;
  const M = [
    ficha('mapa', 1, 'Tiro', 'El mapa roto', 'Un terremoto ha destrozado el gran mapa del Imperio. Hay que recomponerlo antes de que lleguen los invitados.', 'Recompón el mapa, corrige sus rótulos y restaura la lápida.', 'El mapa del Imperio vuelve a brillar en la pared.', ['mapa', 'escriba', 'lapida1']),
    ficha('familia', 2, 'Tiro', 'La familia sin nombres', 'En una mudanza, los retratos de la familia han perdido sus nombres. Nadie sabe ya quién es quién.', 'Devuelve cada nombre a su retrato, descubre al desconocido y restaura la placa.', 'La galería de retratos vuelve a tener nombres.', ['arbol', 'anonimo', 'lapida2']),
    ficha('teatro', 3, 'Tiro', 'Escándalo en el teatro', 'La comedia está a punto de empezar, pero el guion es un caos y alguien ha pegado a Quinto detrás del telón.', 'Ordena las escenas, reparte los papeles y descubre al culpable.', 'La función ha sido un éxito.', ['teatro', 'actores', 'culpable']),
    ficha('saco', 4, 'Avanzado', 'El saco vacío', 'Ha desaparecido el dinero de Julio. Eres Davo, y él confía en ti para encontrar al ladrón.', 'Cumple las órdenes, haz las cuentas, descubre las mentiras y acusa al ladrón.', 'El dinero ha vuelto al saco de su dueño.', ['iussa', 'sacos', 'testigos', 'ladron'], friso(['medus', 'syra', 'ursus', 'delia', 'syrus']) + `<span class="tira">${'<img src="c/nummus.webp" alt="">'.repeat(5)}</span>`),
    ficha('villa', 5, 'Avanzado', 'Una villa a oscuras', 'Esta noche se han apagado todas las lámparas de la villa. Hay que encenderlas y saber quién ha sido.', 'Ilumina las habitaciones, localiza a la familia, restaura el mosaico y acusa al culpable.', 'La villa vuelve a brillar en la noche.', ['lamparas', 'familia', 'mosaico', 'agua']),
    ficha('camino', 6, 'Avanzado', 'El camino a Roma', 'Medo tiene que llevar un mensaje a Roma por las calzadas de Italia, y la comitiva de Julio también se pone en marcha.', 'Sigue la ruta, forma la comitiva, corrige el parte y encuentra la puerta.', 'El mensaje ha llegado a Roma.', ['calzada', 'comitiva', 'parte', 'puertas']),
    ficha('regalos', 7, 'Avanzado', 'Los regalos cambiados', 'Julio vuelve de la ciudad cargado de regalos, pero alguien los ha mezclado todos.', 'Reparte los regalos, guía al mensajero, corrige la carta y entrega el último.', 'Todos en casa tienen su regalo.', ['regalos', 'portero', 'carta7', 'beso']),
    ficha('anillo', 8, 'Magnum', 'El anillo de la vía', 'En la tienda de joyas ha desaparecido un anillo. ¿Se ha vendido? ¿A quién? Solo lo sabe el tendero.', 'Ordena el escaparate, revisa la cuenta, señala al comprador y abre el cofre.', 'El anillo ya no es un misterio.', ['escaparate', 'cuenta8', 'comprador', 'arqueta']),
    ficha('bosque', 9, 'Magnum', 'Huellas en el bosque', 'Falta una oveja y el lobo ronda por el monte. Hay que encontrarla antes que él.', 'Sitúa a cada uno, sigue las huellas, reconstruye la persecución y encuentra a la oveja.', 'La oveja vuelve a casa en los hombros del pastor.', ['paisaje', 'huellas', 'persecucion', 'relato', 'oveja']),
    ficha('pompeya', 9, 'Magnum', 'El mensaje perdido en Pompeya', 'Cornelio ha escrito a Julio: le han robado. La pista lleva a Pompeya, y lo que averigües en la carta te hará falta hasta el final.', 'Interpreta la carta, sigue el rastro hasta Pompeya y recupera lo robado.', c => `${c.objn ? c.objn[0].toUpperCase() + c.objn.slice(1) : 'Lo robado'} vuelve a manos de Cornelio.`, ['carta', 'lapidaX', 'testigoX', 'caminoX', 'casaX', 'arcaX']),
  ];
  const MED = { aes: ['Aes', 'Bronce'], argentum: ['Argentum', 'Plata'], aurum: ['Aurum', 'Oro'] }, ORD = ['', 'aes', 'argentum', 'aurum'];
  const medalla = (k, c = '') => { const [a, b, d] = { aes: ['#e9b98c', '#a8622f', '#5f2f10'], argentum: ['#ffffff', '#a9b0b4', '#535c61'], aurum: ['#fff1b0', '#d69a22', '#7a4b05'] }[k], h = [...Array(9)].map((_, i) => { const t = (28 + i * 15.5) * Math.PI / 180; return [1, -1].map(s => { const x = 50 + s * Math.sin(t) * 31, y = 50 + Math.cos(t) * 31; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.3" ry="7.2" transform="rotate(${(s * (62 - i * 15.5)).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join(''); }).join(''); return `<svg class="med ${c}" viewBox="0 0 100 100" role="img" aria-label="Medalla de ${MED[k][1].toLowerCase()}"><defs><radialGradient id="g-${k}" cx=".35" cy=".28" r=".95"><stop stop-color="${a}"/><stop offset=".62" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#g-${k})"/><circle cx="50" cy="50" r="43" fill="none" stroke="${d}" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray=".1 4.2" stroke-linecap="round"/><g fill="${d}" fill-opacity=".72">${h}</g><text x="50" y="60" text-anchor="middle" font-family="Marcellus,Optima,serif" font-size="29" fill="${d}">${{ aes: 'III', argentum: 'II', aurum: 'I' }[k]}</text></svg>`; };
  let P = {}; try { P = JSON.parse(localStorage.getItem('tabula-certamen') || '{}') || {}; } catch {} if (typeof P !== 'object' || Array.isArray(P)) P = {};
  // Misiones a medias: se guarda la prueba por la que se va, con sus fallos y pistas
  let H = {}; try { H = JSON.parse(localStorage.getItem('tabula-certamen-m') || '{}') || {}; } catch {} if (typeof H !== 'object' || Array.isArray(H)) H = {};
  for (const m of M) if (H[m.id] && (!Array.isArray(H[m.id].r) || H[m.id].r.length !== m.p.length)) delete H[m.id];
  const guardaH = () => { try { localStorage.setItem('tabula-certamen-m', JSON.stringify(H)); } catch {} };
  const salva = () => { if (!S || S.m.suelto) return; const { m, r, ctx } = S, i = r[S.i]?.ok === null ? S.i : S.i + 1; if (i || r[0].log.length) { H[m.id] = { i, r, ctx }; guardaH(); } };
  const guarda = () => { try { localStorage.setItem('tabula-certamen', JSON.stringify(P)); } catch {} };
  const caps = new Set(), abiertas = () => { const t = caps.size ? Math.max(...caps) : 9; return M.filter(m => m.tope <= t).sort((a, b) => caps.size ? b.tope - a.tope : 0); };
  const capitulos = m => m.tope === 1 ? 'Capítulo I' : `Capítulos I al ${RO[m.tope]}`, final = m => typeof m.fin === 'function' ? m.fin(S.ctx) : m.fin;
  const romano = (n, cv) => exercitia.retrato(n).pinta(cv);
  let S = null;
  const pon = h => { raiz.innerHTML = `<div>${h}</div>`; raiz.scrollTop = 0; };

  const portada = () => {
    S = null; body.classList.remove('agens'); const h = M.filter(m => P[m.id]), pts = h.reduce((a, m) => a + P[m.id].pts, 0);
    pon(`<h1 lang="la">Certamen</h1><p>Demuestra lo que sabes. Supera los desafíos de Roma</p>
    <div class="foro"><canvas class="ce-rom" aria-hidden="true"></canvas><div class="dice"><b lang="la">Avē!</b> ${h.length === M.length ? 'Has completado todas las misiones. ¿Mejoras tus medallas?' : h.length ? 'Me alegra verte de nuevo. Queda trabajo.' : 'Tenemos una misión.'}</div>
      <dl><div><dt>Misiones</dt><dd>${h.length} de ${M.length}</dd></div><div><dt>Puntos</dt><dd>${pts}</dd></div><div><dt>Medallas</dt><dd class="mds">${['aurum', 'argentum', 'aes'].map(k => [k, h.filter(m => P[m.id].med === k).length]).filter(x => x[1]).map(([k, n]) => `<span>${medalla(k)}${n}</span>`).join('') || '0'}</dd></div></dl></div>
    <div class="ce-fil vitrum"><div class="cab"><h2>Capítulos</h2><span><button class="leve" data-a="todos">Elegir todos</button><button class="leve" data-a="limpia">Limpiar</button></span></div><div class="placas" role="group" aria-label="Capítulos">${RO.slice(1).map((r, i) => `<button data-c="${i + 1}" aria-label="Capítulo ${r}">${r}</button>`).join('')}</div></div>
    <div id="ce-mis"></div><div class="suelto"><h2>Un solo desafío</h2><p>Para practicar una prueba suelta, sin medalla</p><div id="ce-sue"></div></div>`);
    romano(8, $('.ce-rom'));
    const pinta = () => {
      $$('.placas button').forEach(b => b.setAttribute('aria-pressed', caps.has(+b.dataset.c))); $('[data-a=todos]').hidden = caps.size === 9; $('[data-a=limpia]').hidden = !caps.size;
      const a = abiertas();
      $('#ce-mis').innerHTML = a.map(m => `<button class="mis ${m.cls}" data-m="${m.id}"><span class="arte">${m.arte}${P[m.id]?.med ? medalla(P[m.id].med) : ''}</span><span class="tx"><b>${m.n}</b><span>${m.d}</span><span class="et"><i>${m.niv === 'Avanzado' ? m.niv : la(m.niv)}</i><i>${capitulos(m)}</i><i>${m.p.length} pruebas</i></span><span class="ti">${[...new Set(m.p.map(p => TIPOS[p.tipo][0]))].join(', ')}</span><span class="ir">${H[m.id] ? `<strong>Incompleta: ${H[m.id].i} de ${m.p.length} pruebas</strong>` : P[m.id] ? `Tu mejor resultado: ${P[m.id].pts} puntos` : ''}<em>${H[m.id] ? 'Continuar' : P[m.id] ? 'Repetir' : 'Comenzar'}</em></span></span></button>`).join('');
      const t = Object.keys(TIPOS).filter(k => a.some(m => m.p.some(p => p.tipo === k)));
      $('#ce-sue').innerHTML = t.map(k => `<button data-t="${k}">${svg(TIPOS[k][2])}<b lang="la">${TIPOS[k][0]}</b><small>${TIPOS[k][1]}</small></button>`).join('');
    };
    $('.placas').onclick = e => { const b = e.target.closest('button'); if (b) { const c = +b.dataset.c; caps.has(c) ? caps.delete(c) : caps.add(c); pinta(); } };
    $('[data-a=todos]').onclick = () => { for (let i = 1; i < 10; i++) caps.add(i); pinta(); }; $('[data-a=limpia]').onclick = () => { caps.clear(); pinta(); };
    $('#ce-mis').onclick = e => { const b = e.target.closest('[data-m]'); if (b) presenta(M.find(m => m.id === b.dataset.m)); };
    $('#ce-sue').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { const k = b.dataset.t; empieza({ n: TIPOS[k][0], suelto: k, lat: true, p: [uno(abiertas().flatMap(m => m.p).filter(p => p.tipo === k))] }); } };
    pinta();
  };

  const presenta = m => {
    S = null; body.classList.remove('agens', 'baja'); const a = H[m.id];
    pon(`<div class="vo-cab"><button class="vo-atras" data-a="x" aria-label="Volver a Certamen">${svg('<path d="m15 5-7 7 7 7"/>')}</button><p class="cap">${capitulos(m)}</p></div><div class="intro ${m.cls}"><div class="arte">${m.arte}</div><div class="hoja"><canvas class="ce-rom" aria-hidden="true"></canvas><h1>${m.n}</h1><p>${m.d}</p><p class="obj"><b>Tu objetivo:</b> ${m.obj}</p><ol>${m.p.map((p, i) => `<li${a && i < a.i ? ' class="ya"' : ''}>${svg(a && i < a.i ? '<path d="m5 12.5 4.5 4.500L19 7.5"/>' : TIPOS[p.tipo][2])}<span>${p.t}</span></li>`).join('')}</ol>${a ? `<p class="medias">La dejaste incompleta. ${a.i ? 'Conservas las pruebas hechas y sus puntos.' : ''}</p><div class="vo-bot"><button class="cta" data-a="va">${a.i < m.p.length ? `Continuar en la prueba ${a.i + 1}` : 'Ver el resultado'}</button><button class="seg" data-a="cero">Empezar de nuevo</button></div>` : '<button class="cta" data-a="va">Aceptar la misión</button>'}</div></div>`);
    romano(8, $('.ce-rom')); $('[data-a=x]').onclick = portada; $('[data-a=va]').onclick = () => a ? sigueM(m, a) : empieza(m); if (a) $('[data-a=cero]').onclick = () => empieza(m);
  };
  const sigueM = (m, a) => { S = { m, ctx: a.ctx || {}, i: a.i, r: a.r }; S.r.forEach((x, i) => { x.t = m.p[i].t; x.tipo = m.p[i].tipo; }); if (a.i < m.p.length) { body.classList.add('agens'); prueba(); } else resultado(); };
  const empieza = m => { if (H[m.id]) { delete H[m.id]; guardaH(); } S = { m, ctx: {}, i: 0, r: m.p.map(p => ({ t: p.t, tipo: p.tipo, fallos: 0, pistas: 0, ok: null, log: [] })) }; body.classList.add('agens'); prueba(); };
  const puntos = r => r.ok ? Math.max(50, 100 - 10 * r.fallos - 15 * r.pistas) : 0;
  const prueba = () => {
    const { m, i } = S, d = m.p[i], r = S.r[i], yo = S;
    pon(`<div id="ex-top"><button data-a="x" aria-label="Salir de la misión">${CRUZ}</button><span${m.lat ? ' lang="la"' : ''}>${m.n}</span><span>${m.p.length > 1 ? `Prueba ${i + 1} de ${m.p.length}` : ''}</span></div><div id="ex-bar"><i style="width:${i / m.p.length * 100}%"></i></div>
    <div class="ce-tit"><span lang="la">${TIPOS[d.tipo][0]}</span><h2>${d.t}</h2><p>${d.i}</p></div><div class="ce-esc t-${d.tipo}"></div><div class="voz" role="status" hidden><canvas aria-hidden="true"></canvas><p></p></div><div class="ce-pie"><button class="seg" data-a="pista">Pedir una pista</button><button class="leve" data-a="sol" hidden>Ver la solución</button><button class="cta" data-a="ok" hidden>Comprobar</button></div>`);
    const v = $('.voz'), ok = $('[data-a=ok]'), pi = $('[data-a=pista]'), sol = $('[data-a=sol]'); let hecho = false, obj = null;
    const habla = (n, t, c = '') => { if (yo !== S) return; v.hidden = false; v.className = 'voz ' + c; v.querySelector('p').innerHTML = t; const cv = v.querySelector('canvas'); romano(n, cv); v.style.animation = 'none'; void v.offsetWidth; v.style.animation = ''; if (v.getBoundingClientRect().bottom > innerHeight - 8) v.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    const sigue = () => { hecho = true; salva(); pi.hidden = sol.hidden = true; ok.hidden = false; ok.disabled = false; ok.textContent = i + 1 < m.p.length ? 'Siguiente prueba' : 'Ver el resultado'; ok.onclick = () => { S.i++; S.i < m.p.length ? prueba() : resultado(); }; $('.ce-esc').inert = true; ok.focus({ preventScroll: true }); $('#ex-bar i').style.width = (i + 1) / m.p.length * 100 + '%'; $('.ce-pie').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    const api = {
      nota: (b, t) => { r.log.push([b, t]); salva(); }, bien: t => habla(8, t, 'si'),
      mal: t => { r.fallos++; salva(); habla(r.fallos > 2 ? 0 : 4, `${uno(['Vaya.', 'Hmm.', la('Fortiter!')])} ${t}`, 'no'); if (r.fallos >= 3) sol.hidden = false; },
      lista: (si, t) => { if (hecho) return; ok.hidden = false; ok.disabled = !si; if (t) ok.textContent = t; },
      fin: t => { r.ok = true; $('.ce-esc').classList.add('hecho'); habla(10, `${la(uno(['Optimē!', 'Euge!', 'Bene!']))} ${t}`, 'si'); sigue(); },
    };
    sol.hidden = r.fallos < 3; obj = d.monta($('.ce-esc'), api, S.ctx); if (obj.comprueba) ok.onclick = () => obj.comprueba();
    pi.onclick = () => { const p = obj.pistas[Math.min(r.pistas, obj.pistas.length - 1)]; r.pistas++; habla(6, typeof p === 'function' ? p() : p, 'pi'); r.log.push([2, 'Pediste una pista.']); salva(); pi.textContent = 'Otra pista'; };
    sol.onclick = () => { r.ok = false; r.log.push([0, 'Viste la solución.']); obj.resuelve(); habla(6, 'Esta es la solución. Mírala con calma: puedes repetir la misión cuando quieras.', 'pi'); sigue(); };
    $('[data-a=x]').onclick = portada;
  };
  const resultado = () => {
    if (H[S.m.id]) { delete H[S.m.id]; guardaH(); }
    const { m, r } = S, base = r.reduce((a, x) => a + puntos(x), 0), hech = r.filter(x => x.ok).length, pis = r.reduce((a, x) => a + x.pistas, 0), fal = r.reduce((a, x) => a + x.fallos, 0), todo = hech === r.length;
    const b1 = todo && !pis && r.length > 1 ? 50 : 0, b2 = todo && !fal && r.length > 1 ? 50 : 0, tot = base + b1 + b2, pc = base / (r.length * 100), sup = hech * 2 >= r.length, med = !sup ? '' : pc >= .9 ? 'aurum' : pc >= .7 ? 'argentum' : 'aes';
    let mejor = false; if (!m.suelto && sup) { const a = P[m.id], mm = ORD[Math.max(ORD.indexOf(a?.med || ''), ORD.indexOf(med))]; mejor = !!a && tot > a.pts; P[m.id] = { n: (a?.n || 0) + 1, pts: Math.max(a?.pts || 0, tot), med: mm }; guarda(); }
    const frase = !sup ? 'Esta se nos ha resistido. Repasa las soluciones y volvemos a intentarlo.' : med === 'aurum' ? `${la('Optimē!')} ${final(m) || 'Prueba superada con honores.'}` : med === 'argentum' ? `${la('Bene!')} ${final(m) || 'Prueba superada.'}` : `${final(m) || 'Prueba superada.'} Con menos tropiezos, la plata es tuya.`;
    body.classList.remove('agens');
    pon(`<div class="${m.cls || ''} fin"><div id="scaena"><div id="ex-marco"><canvas class="vo-rom" role="img" aria-label="El romano comenta tu resultado"></canvas></div><div id="dicit">${med && !m.suelto ? medalla(med, 'gana') : ''}<h1${m.lat ? ' lang="la"' : ''}>${m.n}</h1><p class="es">${sup ? 'Misión superada'.replace('Misión', m.suelto ? 'Prueba' : 'Misión') : m.suelto ? 'Prueba sin superar' : 'Misión sin superar'}${med && !m.suelto ? `. Medalla: ${la(MED[med][0])}, ${MED[med][1].toLowerCase()}` : ''}</p><b>${tot} <small>puntos${mejor ? ', tu mejor marca' : ''}</small></b><p>${frase}</p><p class="cuenta"><span>${hech} de ${r.length} ${r.length === 1 ? 'prueba' : 'pruebas'}</span><span>${pis} ${pis === 1 ? 'pista' : 'pistas'}</span><span>${fal} ${fal === 1 ? 'fallo' : 'fallos'}</span>${b1 ? '<span>+50 sin pistas</span>' : ''}${b2 ? '<span>+50 sin fallos</span>' : ''}</p></div></div>
    <div class="vo-bot"><button class="cta" data-a="sig">${m.suelto ? 'Otro desafío' : 'Siguiente desafío'}</button><button class="seg" data-a="rep">${m.suelto ? 'Repetir' : 'Repetir misión'}</button><button class="seg" data-a="vol">Volver a <span lang="la">Certamen</span></button></div>
    <h2 class="vo-h2">Tus decisiones</h2>${r.map(x => `<details class="dec"${x.ok ? '' : ' open'}><summary>${svg(TIPOS[x.tipo][2])}<span>${x.t}</span><em>${x.ok ? `${puntos(x)} puntos` : 'Sin superar'}</em></summary><ul>${x.log.map(([b, t]) => `<li class="${['no', 'si', 'pi'][b]}">${t}</li>`).join('')}</ul></details>`).join('')}</div>`);
    romano(med === 'aurum' ? 10 : med ? 8 : 4, $('.vo-rom'));
    $('[data-a=rep]').onclick = () => empieza(m); $('[data-a=vol]').onclick = portada;
    $('[data-a=sig]').onclick = () => { const a = abiertas(); if (m.suelto) { const ts = [...new Set(a.flatMap(x => x.p.map(p => p.tipo)))].filter(t => t !== m.suelto), k = uno(ts); return empieza({ n: TIPOS[k][0], suelto: k, lat: true, p: [uno(a.flatMap(x => x.p).filter(p => p.tipo === k))] }); } const j = M.indexOf(m), o = a.filter(x => x !== m); presenta(o.find(x => !P[x.id]) || o.find(x => M.indexOf(x) > j) || o[0] || m); };
  };
  raiz.addEventListener('scroll', () => body.classList.toggle('baja', raiz.scrollTop > 24 && body.classList.contains('cert')), { passive: true });
  let estaba = false;
  window.certamen = { casa: () => { body.classList.remove('baja'); portada(); }, abre(v) { body.classList.toggle('cert', v); if (v && !estaba) { body.classList.remove('baja'); portada(); } if (!v && estaba) { S = null; raiz.innerHTML = ''; } estaba = v; }, M, empieza, puntos, get P() { return P; }, get S() { return S; }, get H() { return H; }, caps };
}
