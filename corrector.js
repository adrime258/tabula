// Corrector local y determinista. Sin inteligencia artificial y sin conexión.
const CORR = (() => {
  const corta = s => s.normalize('NFD').replace(/[\u0304\u0306\u0301\u0308]/g, '').normalize('NFC'); // las cantidades nunca cuentan
  const norma = s => corta(String(s ?? '').toLowerCase().replace(/[.,;:!?¿¡"“”'’‘()\[\]=]/g, ' ').replace(/^\s*[-–—‑]\s*/, '').replace(/\s+/g, ' ').trim());
  // Lee «oppid{um}», «{ā/ab}», «{*dominum vocat}» y devuelve los huecos
  const huecos = t => [...t.matchAll(/([^\s{}<>_|“”"(\[‘]*)\{(\*?)([^}]*)\}/g)].map(m => ({ t: m[1].replace(/^-$/, ''), f: !!m[2], s: m[3].split('/')[0], a: m[3].split('/') }));
  function frase(sol, r) { // las mismas palabras en cualquier orden, con cada preposición junto a su nombre
    const ab = w => w === 'ab' ? 'a' : w, A = norma(sol).split(' ').map(ab), B = norma(r).split(' ').map(ab);
    if ([...A].sort().join() !== [...B].sort().join()) return false;
    return A.every((w, i) => { if (w !== 'a' && w !== 'in') return true; const j = B.indexOf(w), n = B[j + 1]; return A.slice(i + 1, i + 3).includes(n) && /(o|a|e|is|ibus)$/.test(n); });
  }
  const igual = (h, x, v) => { const y = norma(x); return v === y || (h.t && v === norma(h.t) + y); };
  const hueco = (h, r) => { const v = norma(r); return !!v && (h.f ? frase(h.s, r) : h.a.some(x => igual(h, x, v))); };
  // Devuelve, hueco a hueco, si está bien. Con variantes, elige la que más se acerca a lo escrito
  function revisa(q, rs) {
    const hs = huecos(q.t), base = hs.map((h, i) => hueco(h, rs?.[i])); if (base.every(Boolean) || !q.v) return base;
    const alt = q.v.map(v => hs.map((h, i) => igual(h, v[i], norma(rs?.[i])))).find(a => a.every(Boolean));
    return alt || base;
  }
  const item = (q, rs) => revisa(q, rs).every(Boolean);
  return { huecos, revisa, item, norma, nota: (ok, n) => n ? Math.round(ok / n * 100) / 10 : 0 };
})();
if (typeof module !== 'undefined') module.exports = CORR;
