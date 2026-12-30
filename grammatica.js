// GRAMMATICA: catálogo de píldoras, lectura y seguimiento. Los textos están en grammatica-data.js
{
  const $ = s => document.querySelector(s), body = document.body, G = $('#gram'), L = $('#lect');
  const P = window.PILULAE, por = new Map(P.map(p => [p.id, p]));
  const RO = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  const CATS = { M: 'Morfología', S: 'Sintaxis', L: 'Léxico y etimología', E: 'Escritura y pronunciación' };
  const CHIP = { M: 'Morfología', S: 'Sintaxis', L: 'Léxico', E: 'Pronunciación' };
  const EST = { todas: 'Todas', no: 'No trabajadas', si: 'Integradas' };
  const OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="m7 12.500 3.500 3.500L17 9" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const NO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.500" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  const llano = s => s.replace(/<[^>]+>/g, ' ').normalize('NFD').replace(/[\u0300-\u036f\u2060]/g, '').toLowerCase();
  for (const p of P) { p.b1 = llano([p.t, p.d, p.s, p.w, CATS[p.k], p.c[0] ? '' : 'introducción capítulo 0'].join(' ')); p.b2 = llano(p.h + ' ' + p.res.join(' ') + ' ' + p.pie); }

  // Estado de aprendizaje: solo cambia cuando lo decide el alumno
  let hechas = new Set();
  try { hechas = new Set(JSON.parse(localStorage.getItem('tabula-pilulae') || '[]').filter(id => por.has(id))); } catch {}
  const guarda = () => { try { localStorage.setItem('tabula-pilulae', JSON.stringify([...hechas])); } catch {} };

  const F = { caps: new Set(), cats: new Set(), est: 'todas', q: '' };
  const lista = () => {
    const q = llano(F.q).split(/\s+/).filter(Boolean);
    const r = P.filter(p => (!F.caps.size || p.c.some(c => F.caps.has(c))) && (!F.cats.size || F.cats.has(p.k)) && (F.est === 'todas' || hechas.has(p.id) === (F.est === 'si')) && q.every(w => p.b1.includes(w) || p.b2.includes(w)));
    if (q.length) { const v = p => q.every(w => p.b1.includes(w)) ? 0 : 1; r.sort((a, b) => v(a) - v(b)); }
    return r;
  };
  const caps = p => p.c.map(c => RO[c]).join(', '), INTRO = 'Introducción';
  const tarjeta = p => { const si = hechas.has(p.id); return `<li><button class="pil${si ? ' si' : ''}" data-id="${p.id}"><span class="im"><img src="g/${p.id}-t.webp" alt="" width="440" height="330" loading="lazy" decoding="async"></span><span class="cap">${p.c[0] ? 'Cap. ' + caps(p) : INTRO}</span><span class="cu"><b>${p.t}</b><span class="de">${p.s.replace(/</g, "&lt;")}</span><span class="sta">${si ? OK + 'Integrada' : NO + 'No trabajada'}</span></span></button></li>`; };
  const pinta = () => {
    const r = lista(), n = P.filter(p => hechas.has(p.id)).length;
    $('#gr-red').innerHTML = r.map(tarjeta).join('');
    $('#gr-nada').hidden = r.length > 0;
    $('#gr-hay').textContent = r.length === P.length ? `${P.length} píldoras` : r.length === 1 ? '1 píldora' : `${r.length} píldoras`;
    $('#gr-pro span').textContent = `Has integrado ${n} de ${P.length} píldoras`; $('#gr-pro i').style.width = n / P.length * 100 + '%';
    document.querySelectorAll('#gr-caps button').forEach(b => b.setAttribute('aria-pressed', F.caps.has(+b.dataset.v)));
    document.querySelectorAll('#gr-cats button').forEach(b => b.setAttribute('aria-pressed', F.cats.has(b.dataset.v)));
    document.querySelectorAll('#gr-est button').forEach(b => b.setAttribute('aria-checked', F.est === b.dataset.v));
    $('#gr-todos').hidden = F.caps.size === RO.length;
    $('#gr-limpia').hidden = !(F.caps.size || F.cats.size || F.est !== 'todas' || F.q);
  };
  const limpia = () => { F.caps.clear(); F.cats.clear(); F.est = 'todas'; F.q = $('#gr-bus input').value = ''; pinta(); };

  G.innerHTML = `<div><h1 lang="la">Grammatica</h1><p>Explora, comprende y domina la lengua de Roma</p>
    <div id="gr-pro"><span></span><div aria-hidden="true"><i></i></div></div>
    <div id="gr-fil" class="vitrum">
      <div class="cab"><h2>Capítulos</h2><span><button class="leve" id="gr-todos">Elegir todos</button><button class="leve" id="gr-limpia">Limpiar filtros</button></span></div>
      <div id="gr-caps" role="group" aria-label="Capítulos">${RO.map((r, i) => `<button data-v="${i}" aria-label="${i ? 'Capítulo ' + r : INTRO}" title="${i ? 'Capítulo ' + r : INTRO}">${r}</button>`).join('')}</div>
      <div id="gr-cats" role="group" aria-label="Categorías">${Object.entries(CHIP).map(([k, v]) => `<button class="gema" data-v="${k}" aria-label="${CATS[k]}">${v}</button>`).join('')}</div>
      <div id="gr-pie"><div id="gr-est" role="radiogroup" aria-label="Estado de aprendizaje">${Object.entries(EST).map(([k, v]) => `<button class="gema" role="radio" data-v="${k}">${v}</button>`).join('')}</div>
      <label id="gr-bus"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/></svg><input type="search" placeholder="Buscar" aria-label="Buscar una píldora" autocomplete="off" enterkeyhint="search"></label></div>
    </div>
    <p id="gr-hay" aria-live="polite"></p><ul id="gr-red"></ul>
    <div id="gr-nada" hidden>No hay píldoras con esos filtros.<br><button>Limpiar filtros</button></div></div>`;
  $('#gr-todos').onclick = () => { for (let i = 0; i < RO.length; i++) F.caps.add(i); pinta(); };
  $('#gr-limpia').onclick = $('#gr-nada button').onclick = limpia;
  const alterna = (s, v) => { s.has(v) ? s.delete(v) : s.add(v); pinta(); };
  $('#gr-caps').onclick = e => { const b = e.target.closest('button'); if (b) alterna(F.caps, +b.dataset.v); };
  $('#gr-cats').onclick = e => { const b = e.target.closest('button'); if (b) alterna(F.cats, b.dataset.v); };
  $('#gr-est').onclick = e => { const b = e.target.closest('button'); if (b) { F.est = b.dataset.v; pinta(); } };
  $('#gr-bus input').oninput = e => { F.q = e.target.value; pinta(); };
  $('#gr-bus input').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  G.addEventListener('scroll', () => body.classList.toggle('baja', G.scrollTop > 24 && body.classList.contains('gram')), { passive: true });

  // Lectura
  let orden = [], ahora = ''; // orden: la lista filtrada desde la que se entró, para Anterior y Siguiente
  const ve = id => { location.hash = 'grammatica' + (id ? '/' + id : ''); };
  $('#gr-red').onclick = e => { const b = e.target.closest('.pil'); if (b) { orden = lista().map(p => p.id); ve(b.dataset.id); } };
  const cierra = () => ve('');
  const estado = () => { const si = hechas.has(ahora); L.querySelectorAll('#le-est button').forEach(b => b.setAttribute('aria-checked', (b.dataset.v === 'si') === si)); };
  const lee = p => {
    ahora = p.id; if (!orden.includes(p.id)) orden = P.map(x => x.id);
    const i = orden.indexOf(p.id), an = por.get(orden[i - 1]), sg = por.get(orden[i + 1]);
    const [w, h, u] = p.img, fu = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    L.innerHTML = `<nav id="le-nav" aria-label="Píldora"><div><button id="le-sal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>Píldoras</button><span>${CATS[p.k]}<br>${!p.c[0] ? INTRO : (p.c.length > 1 ? 'Capítulos ' : 'Capítulo ') + caps(p)}</span></div></nav>
    <article><h1 tabindex="-1">${p.t}</h1><p class="lead">${p.d}</p>
    <figure><img src="g/${p.id}.webp" width="${w}" height="${h}" alt="${fu(p.pie.replace(/<[^>]+>/g, ''))}"><figcaption>${p.pie}</figcaption></figure>
    ${p.h}
    <section id="le-res"><h2>Qué debes recordar</h2><ul>${p.res.map(r => `<li>${r}</li>`).join('')}</ul></section>
    <section id="le-est"><p>¿Cómo llevas esta píldora?</p><div role="radiogroup" aria-label="Estado de aprendizaje"><button role="radio" data-v="no">No trabajada</button><button role="radio" class="ok" data-v="si"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>Integrada</button></div></section>
    <div id="le-pie">${an ? `<button data-id="${an.id}"><small>Anterior</small>${an.t}</button>` : ''}${sg ? `<button data-id="${sg.id}" style="grid-column:2;text-align:right"><small>Siguiente</small>${sg.t}</button>` : ''}</div>
    <h2>Píldoras relacionadas</h2><ul id="le-rel">${p.r.map(id => por.get(id)).map(r => `<li><button data-id="${r.id}"><img src="g/${r.id}-t.webp" alt="" loading="lazy" width="440" height="330">${r.t}</button></li>`).join('')}</ul>
    <footer id="le-fon"><p>Contenido: <i>Latine Disco I</i>, manual del alumno de <i>Lingua Latina per se illustrata</i>, ${/[-,]/.test(p.pg) ? 'págs.' : 'pág.'} ${p.pg.replace(/-/g, ' a ').replace(/, ([^,]*)$/, ' y $1')}.</p>${p.f.map(([t, x]) => `<p>Ampliación: <a href="${fu(x)}" target="_blank" rel="noopener">${t}</a>.</p>`).join('')}<p>Imagen: <a href="${fu(u)}" target="_blank" rel="noopener">Wikimedia Commons</a>, dominio público.</p></footer></article>`;
    if (an && !sg) $('#le-pie button').style.cssText = 'grid-column:1;text-align:left';
    L.scrollTop = 0; estado(); $('#le-sal').onclick = cierra; L.querySelector('h1').focus({ preventScroll: true });
  };
  L.addEventListener('click', e => {
    const s = e.target.closest('#le-est button'), b = e.target.closest('[data-id]');
    if (s) { s.dataset.v === 'si' ? hechas.add(ahora) : hechas.delete(ahora); guarda(); estado(); pinta(); }
    else if (b) ve(b.dataset.id);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('legens')) cierra(); });

  pinta();
  window.grammatica = { casa() { G.scrollTop = 0; }, abre(v, sub) {
    const p = v && por.get(sub);
    body.classList.toggle('gram', v); body.classList.toggle('legens', !!p);
    if (v) body.classList.toggle('baja', G.scrollTop > 24);
    if (p) { if (ahora !== p.id) lee(p); }
    else { const de = ahora; ahora = ''; if (v && de) G.querySelector(`.pil[data-id="${de}"]`)?.focus({ preventScroll: true }); }
  }, lista, F, P, hechas };
}
