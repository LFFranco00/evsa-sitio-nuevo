/* Guías en teléfono: las tablas y los pasos se deslizan con el dedo. Aquí, la barra que dice cuánto falta y el paso con teclado.
   La forma está en guias.css; sin JavaScript se deslizan igual, solo que sin barra */
import { $$, entre, t } from './base.js';
const telefono = matchMedia('(max-width: 600px)');
/* En teléfono la tabla cambia de forma y el navegador deja de anunciarla como tabla: se lo decimos */
for (const [donde, rol] of [['', 'table'], [' :is(thead, tbody)', 'rowgroup'], [' tr', 'row'], [' thead th', 'columnheader'], [' tbody th', 'rowheader'], [' td', 'cell']]) $$('.texto .tabla' + donde).forEach((e) => e.setAttribute('role', rol));
for (const e of $$('.texto .desliza, .texto .tabla:not(.tabla--par) tbody')) {
  const barra = document.createElement('div'), junto = e.closest('table') || e; barra.className = 'barra'; barra.setAttribute('aria-hidden', 'true'); barra.append(document.createElement('i')); junto.after(barra);
  const mide = () => {
    const sobra = e.scrollWidth - e.clientWidth, corre = telefono.matches && sobra > 1; barra.hidden = !corre;
    if (corre) { barra.style.setProperty('--ve', (e.clientWidth / e.scrollWidth).toFixed(3)); barra.style.setProperty('--va', entre(e.scrollLeft / sobra).toFixed(3)); e.tabIndex = 0; e.setAttribute('aria-label', t('Deslice para ver más', 'Swipe to see more')); }
    else { e.removeAttribute('tabindex'); e.removeAttribute('aria-label'); }
  };
  e.addEventListener('scroll', mide, { passive: true }); new ResizeObserver(mide).observe(e); mide();
}
