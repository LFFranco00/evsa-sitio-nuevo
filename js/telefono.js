/* EVSA · Teléfono: filas que se deslizan con el dedo y renglones que se abren al tocarlos. Lo usan Capacidades y Blíster.
   La forma está en el css de cada página, hasta 680 px de ancho. Sin JavaScript las filas se deslizan igual y los renglones se ven completos. */
import { $, $$ } from './base.js';
const telefono = matchMedia('(max-width: 680px)');

/* Fila que se desliza: se ve el principio de la siguiente tarjeta y una barra abajo dice cuánto falta. Con teclado se mueve con las flechas */
export function desliza(fila, nombre) {
  if (!fila) return;
  const barra = document.createElement('div'), i = barra.appendChild(document.createElement('i')); barra.className = 'desliza__barra'; barra.setAttribute('aria-hidden', 'true'); fila.after(barra);
  const mide = () => {
    const parte = fila.clientWidth / fila.scrollWidth, hay = parte < .98; barra.classList.toggle('hay', hay);
    if (hay) { fila.tabIndex = 0; if (nombre) fila.setAttribute('aria-label', nombre); } else { fila.removeAttribute('tabindex'); fila.removeAttribute('aria-label'); }
    if (hay) i.style.cssText = `width:${parte * 100}%;transform:translateX(${fila.scrollLeft / fila.clientWidth * 100}%)`;
  };
  fila.addEventListener('scroll', mide, { passive: true }); new ResizeObserver(mide).observe(fila);
}

/* Renglones que se abren: el título se vuelve botón y lo demás espera detrás. Todo sigue en la página: "buscar en la página" también lo encuentra y lo abre.
   renglon, titulo y resto son selectores; abierto, el que se ve abierto al llegar */
let serie = 0;
export function plega(lista, { renglon, titulo, resto, abierto = -1 }) {
  if (!lista) return;
  const filas = $$(renglon, lista).map((r) => {
    const d = $(titulo, r), c = $(resto, r), b = document.createElement('button'); b.type = 'button'; b.className = 'plega__b'; c.id ||= 'plega-' + ++serie; b.setAttribute('aria-controls', c.id);
    const pon = (a) => { b.setAttribute('aria-expanded', a); a ? c.removeAttribute('hidden') : c.setAttribute('hidden', 'until-found'); };
    b.onclick = () => pon(c.hasAttribute('hidden')); c.addEventListener('beforematch', () => pon(true));
    return { d, c, b, pon };
  });
  const acomoda = () => {
    lista.classList.toggle('plega', telefono.matches);
    filas.forEach(({ d, c, b, pon }, i) => {
      if (telefono.matches) { b.append(...d.childNodes); b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg>'); d.append(b); pon(i === abierto); }
      else if (b.isConnected) { $('svg', b).remove(); d.replaceChildren(...b.childNodes); c.removeAttribute('hidden'); }
    });
  };
  acomoda(); telefono.addEventListener('change', acomoda);
}
