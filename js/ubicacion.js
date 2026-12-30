/* EVSA · /ubicacion */
import { $, $$, quieto } from './base.js';

/* ---------- Esquema de carreteras y parques: al elegir uno, en la lista o en el mapa, se traza su distancia ----------
   En teléfono las listas son tarjetas que se deslizan y el mapa señala la que se lee */
const cerca = $('#cerca');
if (cerca) {
  const listas = $('.cerca__listas', cerca), lugares = $$('.lugar', cerca), marcas = $$('.punto, .via, .lazo', cerca), telefono = matchMedia('(max-width: 600px)'); let fijo;
  const senala = (n) => marcas.forEach((m) => m.classList.toggle('activo', m.dataset.l === n));
  const elige = (n) => { fijo = n; senala(n); lugares.forEach((l) => $('button', l).setAttribute('aria-pressed', l.dataset.l === n)); };
  const lleva = (n) => { elige(n); if (telefono.matches) { const l = lugares.find((x) => x.dataset.l === n); listas.scrollTo({ left: l.offsetLeft - lugares[0].offsetLeft, behavior: quieto ? 'instant' : 'smooth' }); } };
  for (const e of [...lugares, ...$$('.punto', cerca)]) {
    e.addEventListener('click', () => lleva(e.dataset.l));
    e.addEventListener('pointerenter', (v) => { if (v.pointerType === 'mouse') senala(e.dataset.l); });
    e.addEventListener('pointerleave', (v) => { if (v.pointerType === 'mouse') senala(fijo); });
  }
  let reposo; /* se elige al terminar de deslizar: a medio camino, el mapa brincaría por las que solo pasan */
  listas.addEventListener('scroll', () => { clearTimeout(reposo); reposo = setTimeout(() => {
    if (!telefono.matches) return; const x = listas.scrollLeft, fin = x >= listas.scrollWidth - listas.clientWidth - 2;
    const l = fin ? lugares.at(-1) : lugares.reduce((a, b) => (Math.abs(b.offsetLeft - lugares[0].offsetLeft - x) < Math.abs(a.offsetLeft - lugares[0].offsetLeft - x) ? b : a)); if (l.dataset.l !== fijo) elige(l.dataset.l);
  }, 90); }, { passive: true });
  elige('1');
}

/* ---------- Al elegir una zona, la foto la señala; la 4, el cuarto limpio, abre su propia foto ---------- */
const nave = $('#nave');
if (nave) {
  const zonas = $$('.zona', nave), letreros = $$('.letrero', nave); let fija = '';
  const ver = (z) => { z ? (nave.dataset.ver = z) : delete nave.dataset.ver; };
  const fijar = (z) => {
    fija = fija === z ? '' : z; ver(fija);
    zonas.forEach((x) => $('button', x).setAttribute('aria-pressed', x.dataset.z === fija));
  };
  $('.nave__limpio', nave).addEventListener('click', () => fijar('4'));
  $$('.zona a', nave).forEach((a) => a.addEventListener('click', (e) => e.stopPropagation()));
  [...zonas, ...letreros].forEach((x) => {
    x.addEventListener('click', () => fijar(x.dataset.z));
    x.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') ver(x.dataset.z); });
    x.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') ver(fija); });
  });
}

/* ---------- Tiras en teléfono: lo que entrega, lo que hacemos y lo que recibe ----------
   Se recorren con el dedo (ubicacion.css). El alto sigue al paso que se lee y, si no cabe completa, también se mueve con las flechas del teclado */
for (const tira of $$('.tira')) {
  const pasos = [...tira.children]; let alto = '';
  const mide = () => {
    const desliza = tira.scrollWidth > tira.clientWidth + 1;
    if (desliza) tira.tabIndex = 0; else tira.removeAttribute('tabindex');
    const x = tira.scrollLeft, fin = x >= tira.scrollWidth - tira.clientWidth - 2, este = fin ? pasos.at(-1) : pasos.findLast((p) => p.offsetLeft - pasos[0].offsetLeft <= x + p.offsetWidth / 2) || pasos[0];
    const h = desliza ? este.offsetHeight + parseFloat(getComputedStyle(tira).paddingBottom) + 'px' : ''; if (h !== alto) tira.style.height = alto = h;
  };
  tira.addEventListener('scroll', mide, { passive: true }); const o = new ResizeObserver(mide); pasos.forEach((p) => o.observe(p));
}
