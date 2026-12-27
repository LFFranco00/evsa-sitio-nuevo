/* EVSA · /calidad: en teléfono, el detalle de cada revisión queda a un toque. Se leen los nombres de corrido y se abre el que interese.
   El HTML trae todo abierto: sin JavaScript, al imprimir o en pantallas más anchas no se pliega nada. Lo plegado se encuentra con "buscar en la página" (hidden="until-found"). */
import { $$, quieto } from './base.js';

const telefono = matchMedia('(max-width: 600px)');
/* mas: lo que se guarda. nombre: lo que queda a la vista. abierta: la primera de cada momento, para que se note qué trae */
const partes = [
  ...$$('.revisa > div').map((d) => ({ mas: d.lastElementChild, nombre: d.firstElementChild, abierta: d.matches(':first-child') })),
  ...$$('[data-plega]').map((mas) => ({ mas, nombre: null, abierta: false })),
];

partes.forEach((p, i) => {
  const b = p.boton = document.createElement('button'), { mas } = p; b.type = 'button'; b.className = 'pliega'; mas.id ||= `detalle-${i + 1}`; b.setAttribute('aria-controls', mas.id);
  p.pon = (a) => { b.setAttribute('aria-expanded', a); mas.hidden = a ? false : 'until-found'; };
  b.onclick = () => {
    const a = b.getAttribute('aria-expanded') !== 'true'; if (a) p.pon(true); else b.setAttribute('aria-expanded', false);
    if (quieto) return p.pon(a);
    const alto = mas.offsetHeight + 'px', cuadros = [{ height: 0, paddingBottom: 0, opacity: 0 }, { height: alto, opacity: 1 }]; mas.style.overflow = 'clip';
    mas.getAnimations().forEach((x) => x.cancel());
    mas.animate(a ? cuadros : cuadros.reverse(), { duration: 240, easing: 'cubic-bezier(.16, .84, .28, 1)' }).finished.then(() => { mas.style.overflow = ''; if (!a) p.pon(false); }).catch(() => {});
  };
  mas.addEventListener('beforematch', () => p.pon(true));
});

const acomoda = () => partes.forEach(({ mas, nombre, abierta, boton, pon }) => {
  mas.classList.toggle('plegado', telefono.matches);
  if (telefono.matches) {
    if (nombre) { boton.append(...nombre.childNodes); nombre.append(boton); } else { boton.textContent = mas.dataset.plega; mas.before(boton); }
    pon(abierta);
  } else if (boton.isConnected) { if (nombre) nombre.append(...boton.childNodes); boton.remove(); mas.hidden = false; }
});
acomoda(); telefono.addEventListener('change', acomoda);
