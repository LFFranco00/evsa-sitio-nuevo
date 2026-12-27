/* Capacidades: marca en la navegación pegajosa la sección que se está leyendo. Sin esto, los enlaces funcionan igual */
import { $, $$ } from './base.js';
import { desliza, plega } from './telefono.js';
const tira = $('#salto ul'), enlaces = new Map($$('#salto a').map((a) => [a.hash.slice(1), a]));
const marca = (id) => {
  const activo = enlaces.get(id);
  enlaces.forEach((a) => (a === activo ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  /* En celular la tira se recorre sola para que el nombre activo quede a la vista */
  if (tira.scrollWidth > tira.clientWidth) tira.scrollTo({ left: activo ? activo.offsetLeft - tira.offsetLeft - 24 : 0, behavior: 'instant' });
};
const vista = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) marca(e.target.id); }), { rootMargin: '-35% 0px -64% 0px' });
[...[...enlaces.keys(), 'decidir'].map((id) => document.getElementById(id)), $('.pag')].forEach((s) => vista.observe(s));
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
