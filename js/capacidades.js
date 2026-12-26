/* Capacidades: marca en la navegación pegajosa la sección que se está leyendo. Sin esto, los enlaces funcionan igual */
import { $, $$ } from './base.js';
const tira = $('#salto ul'), enlaces = new Map($$('#salto a').map((a) => [a.hash.slice(1), a]));
const marca = (id) => {
  const activo = enlaces.get(id);
  enlaces.forEach((a) => (a === activo ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  /* En celular la tira se recorre sola para que el nombre activo quede a la vista */
  if (tira.scrollWidth > tira.clientWidth) tira.scrollTo({ left: activo ? activo.offsetLeft - tira.offsetLeft - 24 : 0, behavior: 'instant' });
};
const vista = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) marca(e.target.id); }), { rootMargin: '-35% 0px -64% 0px' });
[...[...enlaces.keys(), 'decidir'].map((id) => document.getElementById(id)), $('.pag')].forEach((s) => vista.observe(s));
