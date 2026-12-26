/* EVSA · /planta: al elegir una zona, la foto la señala */
import { $, $$ } from './base.js';
const nave = $('#nave');
if (nave) {
  const zonas = $$('.zona', nave), letreros = $$('.letrero', nave); let fija = '';
  const ver = (z) => { z ? (nave.dataset.ver = z) : delete nave.dataset.ver; };
  const fijar = (z) => {
    fija = fija === z ? '' : z; ver(fija);
    zonas.forEach((x) => $('button', x).setAttribute('aria-pressed', x.dataset.z === fija));
  };
  [...zonas, ...letreros].forEach((x) => {
    x.addEventListener('click', () => fijar(x.dataset.z));
    x.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') ver(x.dataset.z); });
    x.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') ver(fija); });
  });
}
