/* EVSA · Cortina: lo de arriba se queda quieto y la sección que sigue le sube encima (portada y /blister). Su orilla va adelantada al centro, como una tela que alguien jala con los dedos:
   es una curva pegada arriba de la sección a la que solo se le cambia la altura (scaleY), plana al salir de abajo y al llegar al encabezado. La lleva un resorte: por eso pesa, se estira
   un poco más si se sube rápido y se asienta al soltar. Cuánto se levanta está en .cortina, en base.css; JALA es la parte que solo se ve con prisa. Con FRENO más bajo rebota.
   sube: la sección, con position relative · queda: lo que se queda quieto · tramo(): cuánto scroll tarda en taparlo. Con menos movimiento no se llama */
import { entre } from './base.js';
export function cortina(sube, queda, tramo) {
  const JALA = .25, FUERZA = 560, FRENO = 38;
  /* El filo claro es solo la curva, sin base, y el color sigue de largo dentro de la sección: así no se ve raya en la unión (en iPhone salía). Va antes del contenido para no taparlo */
  const orilla = 'M-5 100H0C36 100 40 0 50 0S64 100 100 100H105';
  sube.insertAdjacentHTML('afterbegin', `<svg class="cortina" viewBox="0 -3 100 133" preserveAspectRatio="none" aria-hidden="true"><path class="cortina__filo" d="${orilla}"/><path d="${orilla}V140H-5Z"/></svg>`);
  const tela = sube.firstElementChild; let anda = 0, ms0 = 0, va0 = 0, prisa = 0, x = 0, v = 0;
  /* Cuánto le falta para estar como al principio: abajo de la pantalla o, si lo de arriba es más bajo que la pantalla, donde ya asoma al abrir la página */
  const falta = () => { const y = sube.getBoundingClientRect().top; return y - Math.min(innerHeight, y + scrollY); };
  const mueve = (ms) => {
    const dt = Math.min(32, Math.max(1, ms - ms0)), largo = tramo(), va = entre((-falta() - 2) / largo); ms0 = ms; /* - 2: medio pixel que asoma no cuenta */
    prisa += (Math.min(1, Math.abs(va - va0) * largo / dt / 2) - prisa) * (1 - Math.exp(-dt / 60)); /* 1: dos pixeles por milisegundo o más */
    const meta = Math.sin(Math.PI * va ** .7) * (1 - JALA * (1 - prisa)), quieta = va === va0 && Math.abs(meta - x) < .002 && Math.abs(v) < .02; va0 = va; /* .7: el centro sale primero y se aplana con calma */
    v = quieta ? 0 : v + ((meta - x) * FUERZA - v * FRENO) * dt / 1000; x = quieta ? meta : x + v * dt / 1000; tela.style.transform = `scaleY(${Math.max(0, x).toFixed(4)})`;
    anda = quieta ? 0 : requestAnimationFrame(mueve);
  };
  const tira = () => { if (!anda) { ms0 = performance.now() - 16; anda = requestAnimationFrame(mueve); } }; addEventListener('scroll', tira, { passive: true }); addEventListener('resize', tira); tira();
  /* Con Tab hacia atrás, un enlace ya "está en pantalla" aunque lo tape la sección: la página sube hasta descubrirlo. Sin relatedTarget es que se regresó a esta pestaña: ahí no se mueve */
  queda.addEventListener('focusin', (e) => { if (e.relatedTarget && e.target.matches(':focus-visible')) requestAnimationFrame(() => { const f = falta(); if (f < 0) scrollBy({ top: f, behavior: 'instant' }); }); });
}
