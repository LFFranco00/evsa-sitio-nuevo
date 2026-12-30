/* Capacidades. En qué parte va la lectura lo dice indice.js; aquí, los proyectos, la tira de nombres y las listas de teléfono */
import { $, $$ } from './base.js';
import { desliza, plega } from './telefono.js';
import { indice } from './indice.js';
const tira = $('#salto ul');
/* «Ver el proyecto» abre el que nombra. Lo abre antes de que la página viaje, para que llegue al lugar correcto */
const abre = (h) => { const p = h.startsWith('#proyecto-') && $(h); if (p) p.open = true; };
abre(location.hash); $$('a[href^="#proyecto-"]').forEach((a) => a.addEventListener('click', () => abre(a.hash)));
/* Al abrir un proyecto se cierra el de arriba, con su foto: el renglón que se tocó se queda donde estaba, sin irse de la pantalla */
$$('.caso summary').forEach((s) => s.addEventListener('click', () => { const y = s.getBoundingClientRect().top; requestAnimationFrame(() => scrollBy({ top: s.getBoundingClientRect().top - y, behavior: 'instant' })); }));

/* La tira se desvanece a la derecha mientras falten nombres */
const falta = () => tira.classList.toggle('sigue', tira.scrollWidth - tira.clientWidth - tira.scrollLeft > 8);
tira.addEventListener('scroll', falta, { passive: true }); new ResizeObserver(falta).observe(tira); document.fonts.ready.then(falta);

/* En teléfono: los muestrarios se deslizan con el dedo, y las listas largas se abren renglón por renglón */
$$('.muestrario').forEach((m) => desliza(m, m.previousElementSibling.textContent)); desliza($('.blister__fin'));
plega($('.etiq__lista'), { renglon: ':scope > div', titulo: 'dt', resto: 'dd', abierto: 0 });
plega($('.ligera__lista'), { renglon: ':scope > div', titulo: 'dt', resto: 'dd', abierto: 0 });
plega($('.tabla--indus'), { renglon: 'tbody tr', titulo: 'th', resto: 'td' });
indice($$('#salto a'), true);
