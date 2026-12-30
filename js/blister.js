/* EVSA · Proveedor de blíster: "Del molde a su línea" es una pantalla fija con una etapa a la vez.
   - El scroll no se detiene: solo decide qué etapa se lee. La pieza llega sola al cuadro de esa etapa, también de regreso.
   - Cada etapa cuesta --etapa de scroll (css/blister.css). Nada se queda corriendo cuando la pieza ya llegó o la sección no se ve.
   - Si la escena no cabe en la pantalla o no hay cuadros, quedan la lista completa y la imagen fija. */
import { $, $$, quieto, entre, barra } from './base.js';
import { Secuencia, alLienzo } from './secuencia.js';
import { desliza } from './telefono.js';
import { cortina } from './cortina.js';
/* En teléfono, cada grupo de piezas se desliza con el dedo */
$$('.piezas ul').forEach((u) => desliza(u, u.previousElementSibling.textContent));

const zona = $('.molde');
/* El encabezado de la página se queda quieto y la sección azul le sube encima, igual que en la portada */
const tapada = $('.tapada');
if (!quieto && zona && tapada) {
  const queda = tapada.firstElementChild, cabeza = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cabeza')) || 0;
  const alto = () => queda.getBoundingClientRect().height, mide = () => tapada.style.setProperty('--alto', alto().toFixed(2) + 'px');
  mide(); tapada.classList.add('tapada--lista'); new ResizeObserver(mide).observe(queda);
  cortina(zona, queda, () => Math.max(1, Math.min(alto(), innerHeight - cabeza())));
}
if (!quieto && zona) {
  const CUADROS = 60, CLAVE = [0, 28, 38, 59]; // el cuadro de cada etapa. En el 39 ya asoma arriba la siguiente pieza que cae
  const RECORRIDO = 3.8, ANTES = .6; // cuántas etapas dura la escena fija; y la primera raya empieza a llenarse un poco antes de fijarse
  const PRISA = 9; // qué tan rápido llega la pieza a su cuadro: medio segundo, más o menos
  const sec = new Secuencia(`/evsa-sitio-nuevo/3d/molde/${innerWidth <= 600 ? 560 : 860}`, CUADROS, false);
  const escena = $('.molde__cuerpo', zona), titulo = $('h2', zona), lista = $('ol', zona), pasos = $$('li', lista), caja = $('.molde__vista > div', zona), lienzo = $('canvas', caja);
  titulo.insertAdjacentHTML('afterend', '<div class="molde__avance" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');
  const rayas = $$('.molde__avance i', zona); zona.classList.add('escena-fija'); /* su color sube por detrás del encabezado recogido (base.css) */
  let arriba = 0, tramo = 1, etapa = -1, meta = 0, x = 0, v = 0, visto = -1, antes = 0, corre = false, pedido = 0, seVe = false, radio = 0;

  /* Con el lugar de la página: la etapa, las rayas y el cuadro al que hay que llegar */
  const lee = () => {
    const p = (arriba - zona.getBoundingClientRect().top) / tramo, i = Math.max(0, Math.min(3, Math.floor(p))); barra.tope(zona, p > -.004);
    rayas.forEach((r, k) => { const de = k || -ANTES, a = k === 3 ? RECORRIDO : k + 1; r.style.setProperty('--p', entre((p - de) / (a - de)).toFixed(3)); });
    if (i === etapa) return;
    etapa = i; meta = CLAVE[i]; pasos.forEach((e, k) => { e.classList.toggle('activo', k === i); e.classList.toggle('pasado', k < i); });
  };
  const pinta = (ahora) => {
    pedido = 0; if (!zona.classList.contains('molde--escena')) return; lee();
    const dt = corre ? Math.min(.05, (ahora - antes) / 1000) : 1 / 60; antes = ahora;
    if (seVe) { const d = x - meta, c = v + PRISA * d, e = Math.exp(-PRISA * dt); x = Math.max(0, Math.min(CUADROS - 1, meta + (d + c * dt) * e)); v = (v - PRISA * c * dt) * e; } /* resorte sin rebote: arranca y frena suave aunque la meta cambie a medio camino */
    if (!seVe || (Math.abs(x - meta) < .3 && Math.abs(v) < 6)) { x = meta; v = 0; }
    corre = x !== meta;
    sec.ventana(Math.round(x + Math.max(-5, Math.min(5, meta - x))), radio);
    const n = sec.cercano(Math.round(x)); if (n >= 0 && n !== visto) { visto = n; alLienzo(lienzo, sec.mapa.get(n)); }
    if (corre) pide();
  };
  const pide = () => { pedido ||= requestAnimationFrame(pinta); };
  sec.alListo = () => { if (visto !== Math.round(x)) pide(); };

  /* La escena se queda solo si cabe completa: con la letra muy grande o la ventana muy baja vuelve la lista */
  const acomoda = () => {
    zona.classList.add('molde--escena');
    const fondo = escena.getBoundingClientRect().bottom + 1;
    if (titulo.offsetTop < 0 || lista.getBoundingClientRect().bottom > fondo || caja.getBoundingClientRect().bottom > fondo || caja.offsetHeight < 120) return zona.classList.remove('molde--escena', 'en-tope');
    arriba = parseFloat(getComputedStyle(escena).top); tramo = (zona.offsetHeight - escena.offsetHeight) / RECORRIDO; pide();
  };
  acomoda(); document.fonts.ready.then(acomoda); addEventListener('resize', acomoda);

  new IntersectionObserver(([e]) => { seVe = e.isIntersecting; (seVe ? addEventListener : removeEventListener)('scroll', pide, { passive: true }); pide(); }).observe(zona);
  /* Los cuadros se bajan al acercarse */
  new IntersectionObserver((es, o) => {
    if (!es.some((e) => e.isIntersecting)) return; o.disconnect(); radio = 8; pide();
    sec.salteados().then((c) => { if (c.some(Boolean)) return sec.todo(); removeEventListener('resize', acomoda); zona.classList.remove('molde--escena', 'en-tope'); });
  }, { rootMargin: '100% 0px' }).observe(zona);
}
