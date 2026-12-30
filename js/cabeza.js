import { $, $$, quieto, barra, cuentaRueda, cuentaMudos, TECLAS } from './base.js';

/* ---------- Encabezado: al bajar se recoge en el símbolo y con dos giros hacia arriba se abre ----------
   La forma está en base.css. Aquí: medir una vez, decidir cuándo (.recogida en <html>; .movida, mientras se mueve o está recogida) y de qué color. Reglas:
   - Se recoge tras bajar BAJA pixeles, contados desde el punto más alto.
   - Se abre con el segundo giro hacia arriba (dueño, 29 dic 2026). El primero no la mueve, recorra lo que recorra; bajar entre uno y otro borra la cuenta. Un temblor de SUBE pixeles o el rebote de iPhone no cuentan.
     Arrastrando la barra de scroll no hay giros: ahí se abre tras LARGO pixeles hacia arriba. Arriba de la página siempre es la barra.
   - Se queda abierta mientras alguien la usa (fija): con el teclado adentro, o con el menú abierto.
   - Solo cuenta lo que mueve una persona. Llegar por un ancla, recargar y los ajustes de candado.js pasan por corre(), que recorre el punto de partida sin mover la barra.
   - Una escena fija avisa con tope() cuando llega a su lugar: su color cubre también lo que queda arriba (.en-tope). */
{
  const c = $('.cabeza'), raiz = document.documentElement;
  if (c) {
    const BAJA = 24, SUBE = 10, LARGO = 600, ARRIBA = 90, CAE = 4 /* lo que baja al recogerse, para que lo difuminado no se corte con la orilla de la pantalla */, usan = new Set(), gestos = ['wheel', 'touchmove', 'keydown', 'pointerdown'];
    const logo = $('.cabeza__fila > .cabeza__logo', c), boton = $('.cabeza__acciones > .boton--1', c), abrir = $('.cabeza__abrir', c), tinte = $('meta[name=theme-color]');
    let recogida = false, listo = false, fondo = 0, pide = 0, x = 0;
    const lugar = () => Math.min(Math.max(0, scrollY), fondo), pasa = (k, v) => raiz.style.setProperty('--cap-' + k, v);
    const sin = (f) => { raiz.classList.add('ya'); f(); raiz.classList.toggle('movida', recogida); c.offsetWidth; raiz.classList.remove('ya'); }; /* de golpe, sin transición */

    /* De qué color. Se mira a dos alturas detrás de la barra recogida, y solo cambia cuando en las dos hay lo mismo: así no parpadea en una orilla ni en el hueco entre dos tarjetas.
       Cuentan las secciones y las placas que la cubren de lado a lado. De dos encimadas manda la última; el pie, que espera debajo, solo si no hay nada más */
    let partes = [], alturas = [], detras = '', luego = 0;
    const BLANCO = 'rgb(255, 255, 255)', color = (k) => { let e = partes.filter((e) => alturas[k]?.van.has(e) || (alturas[2]?.van.has(e) && e.matches('.en-tope'))).at(-1);
      for (; e; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; if (b !== 'transparent' && b !== 'rgba(0, 0, 0, 0)') return b; } return ''; };
    const pinta = () => {
      if (luego) return; const a = color(0), b = color(1); if (b && (a === b || !detras)) detras = b;
      const n = recogida && detras || BLANCO, [r, g, z] = n.match(/[\d.]+/g);
      const s = r * .3 + g * .59 + z * .11 > 110 ? 'blanco' : +g > +z ? 'verde' : 'navy', antes = c.dataset.superficie;
      if (s !== antes) c.style.setProperty('--letra', antes === 'navy' ? '0s' : s === 'navy' ? 'var(--d-2)' : 'calc(var(--d-2) / 2)'); /* sobre naranja la letra es blanca; sobre papel, verde: cambia mientras el botón es naranja */
      c.style.setProperty('--niebla', n); c.dataset.superficie = s; if (tinte && !raiz.classList.contains('con-menu')) tinte.content = n;
    };
    const vigila = () => {
      const alto = c.offsetHeight, medio = alto / 2 - .5 + CAE; alturas.forEach((o) => o.disconnect()); if (!alto) return; /* la página no se está dibujando */
      partes = [$('.pie'), ...$$('main > *, main section, main [data-superficie], .pastilla, .cortina')].filter(Boolean);
      alturas = [medio - 13, medio + 13, alto + 1].map((y) => {
        const van = new Set(), o = new IntersectionObserver((es) => { for (const q of es) van[q.isIntersecting && q.intersectionRect.width >= q.rootBounds.width - 1 ? 'add' : 'delete'](q.target); pinta(); }, { rootMargin: `-${y}px -${x}px -${Math.max(0, innerHeight - y - 1)}px` });
        o.van = van; partes.forEach((e) => o.observe(e)); return o;
      });
    };
    /* El color entra un instante después: al recogerse, cuando "Packing & Logistics" ya se fue y las letras no quedan navy sobre navy */
    const pon = (a, ya) => { recogida = a; raiz.classList.toggle('recogida', a); if (a) raiz.classList.add('movida'); clearTimeout(luego); luego = ya ? 0 : setTimeout(() => { luego = 0; pinta(); }, 120); if (ya) pinta(); };
    c.addEventListener('transitionend', (e) => { if (e.target === c && e.propertyName === '--cap' && !recogida) raiz.classList.remove('movida'); }); /* terminó de abrirse */

    /* Todo se mide con la barra abierta. Recogida: símbolo, aire, Contáctenos, menú. En números enteros, para que salga nítida en pantallas 1x */
    const mide = () => sin(() => {
      raiz.classList.remove('recogida', 'movida'); const W = c.clientWidth, tel = innerWidth <= 768, L = logo.getBoundingClientRect(), B = boton.getBoundingClientRect(), A = abrir.getBoundingClientRect();
      const [simbolo, aire, cuadro] = tel ? [36, 12, 40] : [38, 16, 44], orilla = 15, junto = 8, corte = Math.max(0, (B.height - cuadro) / 2);
      let C = Math.round(orilla + simbolo + aire + B.width - 2 * corte + junto + cuadro + orilla); C += (W - C) % 2; x = Math.max(0, (W - C) / 2);
      const a = x + C - orilla - cuadro, b = a - junto - B.width + corte;
      for (const [k, v] of Object.entries({ x, logo: x + orilla - L.left, boton: b - B.left, abrir: a - A.left, corte })) pasa(k, v.toFixed(2) + 'px');
      pasa('y', CAE + 'px'); pasa('escala', (simbolo / (L.width * .2909)).toFixed(4)); pasa('cuadro', (cuadro / A.width).toFixed(4));
      raiz.classList.toggle('recogida', recogida); vigila();
    });

    /* tope y piso: lo más abajo y lo más arriba que ha estado desde que se empezó a contar · cuenta: giros hacia arriba · conto: este giro ya contó
       mano: lo que se mueve es de un giro, y no de la barra de scroll · toque: es con el dedo; en un teléfono, desde el principio, porque el primero puede llegar antes que este archivo · dedo: sigue puesto en la pantalla */
    let tope = 0, piso = 0, y0 = 0, ult = 0, cuenta = 0, conto = false, mano = false, toque = matchMedia('(hover: none)').matches, dedo = false; const rueda = cuentaRueda(), mudo = cuentaMudos(true);
    const gira = () => { conto = false; tope = piso = y0; }, sigue = () => { mano = true; ult = performance.now(); }; /* desde y0 y no desde scrollY: cuando el giro se oye, el navegador ya movió la página */
    const olvida = (y = lugar()) => { cuenta = 0; y0 = y; gira(); mudo(0, performance.now(), true); }; /* también empieza de nuevo la cuenta de los mudos: si no, el dedo que cae sobre la inercia de una bajada contaba dos veces */
    const mira = (ms) => {
      pide = 0; const y = lugar(); if (ms - ult > 500) mano = false; ult = Math.max(ult, ms);
      if (mudo(y0 - y, ms, !toque || dedo)) gira(); y0 = y; tope = Math.max(tope, y); piso = Math.min(piso, y);
      if (!listo || y < ARRIBA || usan.size) { if (listo && recogida) pon(false); olvida(y); }
      else if (!recogida) { if (y - piso > BAJA) { pon(true); olvida(y); } }
      else if (y - piso > SUBE) olvida(y);
      else if (mano || toque ? !conto && tope - y > SUBE : tope - y > LARGO) { conto = true; if (!(mano || toque) || ++cuenta > 1) { pon(false); olvida(y); } }
    };
    if (!quieto) {
      Object.assign(barra, {
        corre: (px) => { if (px === undefined) return olvida(); tope += px; piso += px; y0 += px; },
        abre: (ya) => { olvida(); if (recogida) ya ? sin(() => pon(false, true)) : pon(false); },
        fija: (quien, si, ya) => { usan[si ? 'add' : 'delete'](quien); if (si) barra.abre(ya); },
        tope: (e, si) => { if (e.classList.contains('en-tope') !== si) { e.classList.toggle('en-tope', si); pinta(); } },
      });
      const alto = () => { fondo = Math.max(0, raiz.scrollHeight - innerHeight); }; alto(); olvida(); mide(); document.fonts.ready.then(mide); addEventListener('DOMContentLoaded', vigila); /* la cortina de la portada la pone inicio.js */
      new ResizeObserver(alto).observe(document.body); let ancho = innerWidth, otra = 0; addEventListener('resize', () => { alto(); cancelAnimationFrame(otra); otra = requestAnimationFrame(() => { if (innerWidth !== ancho) { ancho = innerWidth; mide(); } else vigila(); }); });
      const empieza = () => { if (listo) return; listo = true; olvida(); gestos.forEach((g) => removeEventListener(g, empieza)); }; gestos.forEach((g) => addEventListener(g, empieza, { passive: true }));
      addEventListener('load', () => setTimeout(empieza, 400)); /* quien baja con la barra de scroll no hace un gesto que se pueda oír */
      let sentido = 0; addEventListener('wheel', (e) => { if (!e.deltaY || e.ctrlKey) return; const s = Math.sign(e.deltaY); if (rueda.otro(e) || s !== sentido) gira(); sentido = s; toque = false; sigue(); }, { passive: true });
      addEventListener('touchstart', () => { if (!dedo) gira(); dedo = toque = true; sigue(); }, { passive: true }); addEventListener('touchmove', sigue, { passive: true });
      for (const n of ['touchend', 'touchcancel']) addEventListener(n, (e) => { dedo = e.touches.length > 0; sigue(); }, { passive: true });
      addEventListener('keydown', (e) => { if (!TECLAS.test(e.key)) return; if (!e.repeat) gira(); toque = false; sigue(); });
      addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') mano = toque = false; }, true);
      addEventListener('scroll', () => { pide ||= requestAnimationFrame(mira); }, { passive: true });
      addEventListener('beforeprint', () => barra.abre(true)); /* en papel, la barra de siempre */
      c.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) barra.fija('foco', true, true); }); /* con el teclado, de golpe: lo enfocado se ve desde el primer cuadro */
      c.addEventListener('focusout', (e) => { if (!c.contains(e.relatedTarget)) barra.fija('foco', false); });
    }
  }
}
