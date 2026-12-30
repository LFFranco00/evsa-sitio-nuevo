/* El índice de las páginas largas (Capacidades, Preguntas, guías y aviso): en qué parte va la lectura, y la lista para ir a otra. La forma está en indice.css.
   En Capacidades, desde 1200 px, la página deja un carril a la izquierda y ahí va la lista completa, siempre a la vista. En las demás, desde 901 px, ya hay una al lado del texto (.indice, base.css).
   En pantallas más angostas es una cinta en la orilla: el nombre actual en vertical, sin fondo, y al tocarlo una barra lateral con todos (dueño, 29 dic 2026).
   Aquí: por dónde va la lectura, la rueda (un resorte sin rebote que la persigue), lo que mueve en cada forma, el paso de un color de fondo al otro y la barra */
import { $, $$, quieto, entre, t } from './base.js';

/* origen: los enlaces que ya están en la página, uno por parte · alMargen: con lista en computadora */
export function indice(origen, alMargen = false) {
  const partes = origen.map((a) => ({ id: a.hash.slice(1), nombre: a.textContent.trim(), seccion: $(a.hash) }));

  /* ---------- Por dónde va ----------
     i: la parte que se lee · pos: i más lo que se lleva de ella, para mover algo de corrido · dentro: hay una parte que leer, de la primera al final de la última */
  const LINEA = .35, BAJO = 80; /* se lee lo que pasa por aquí: 35% del alto de la ventana. Si la parte es tan corta que su título sigue a la vista, bajo el encabezado, todavía es ella */
  let cortes = [], fin = 0, ult = '';
  const mideLectura = () => { const y = (e, k) => e.getBoundingClientRect()[k] + scrollY, u = partes.at(-1).seccion; cortes = partes.map((p) => y(p.seccion, 'top')); fin = y(u.matches('section') ? u : u.closest('.articulo'), 'bottom'); };
  const lectura = () => { const y = scrollY + innerHeight * LINEA; let i = cortes.length - 1; while (i > 0 && (y < cortes[i] || cortes[i - 1] > scrollY + BAJO)) i--; return { i, pos: i + entre((y - cortes[i]) / ((cortes[i + 1] ?? fin) - cortes[i])), dentro: y >= cortes[0] && y < fin }; };

  const lista = alMargen ? matchMedia('(min-width: 1200px) and (min-height: 500px)') : { matches: false }, izquierda = matchMedia('(min-width: 1000px) and (min-height: 500px)') /* la cinta va de este lado, y se usa con cursor */, vecinos = matchMedia('(min-width: 700px) and (min-height: 500px)') /* en la cinta también van el anterior y el siguiente, si caben */;
  const N = partes.length, nav = document.createElement('nav'); nav.className = alMargen ? 'cinta cinta--margen' : 'cinta'; nav.setAttribute('aria-label', t('Partes de esta página', 'Parts of this page'));
  const todos = (f) => partes.map(f).join(''), dos = (p) => `<i>${p.nombre}</i><b>${p.nombre}</b>`, filete = '<span class="cinta__filete"><span></span></span>';
  /* De la lista hay una copia por cada tramo seguido de fondo claro u oscuro: cada una se ve solo sobre el suyo. Las copias son lo que se ve; los enlaces son una sola lista, transparente, encima */
  const hojas = $$('main > *, main section').filter((e) => e.matches('.articulo') || (!e.closest('.articulo') && !$('section', e))), tramos = [];
  if (alMargen) for (const e of hojas.slice(hojas.indexOf(partes[0].seccion), hojas.indexOf(partes.at(-1).seccion) + 1)) { const s = /navy|verde/.test(e.dataset.superficie) ? e.dataset.superficie : 'blanco', u = tramos.at(-1); if (u?.s === s) u.a = e; else tramos.push({ s, de: e, a: e }); }
  const capa = `<span class="cinta__capa" aria-hidden="true">${todos(dos)}${filete.repeat(N + 1)}</span>`;
  nav.innerHTML = `${tramos.map(({ s }) => `<div class="cinta__tramo" data-superficie="${s}" aria-hidden="true"><div class="cinta__lista">${todos((p) => `<span>${dos(p)}</span>`)}${filete}</div></div>`).join('')}${capa}${capa}<button class="cinta__abre" type="button" aria-expanded="false" aria-controls="cinta-barra" aria-label="${t('Ver todas las partes', 'See all parts')}"></button>
  <ul class="cinta__barra" id="cinta-barra">${todos((p) => `<li><a href="#${p.id}">${p.nombre}</a></li>`)}</ul>`;
  $('main').before(nav); /* después del encabezado: ahí la encuentra quien va con el teclado */

  const abre = $('.cinta__abre', nav), barra = $('.cinta__barra', nav), enlaces = $$('a', barra), piezas = (e) => ({ e, chicos: $$('i', e), grandes: $$('b', e), filetes: $$('.cinta__filete', e), llenos: $$('.cinta__filete > span', e) });
  const capas = $$('.cinta__capa', nav).map(piezas); $$('.cinta__tramo', nav).forEach((e, k) => Object.assign(tramos[k], piezas(e), { filas: $$('.cinta__lista > span:not(.cinta__filete)', e) }));
  const nitido = (y) => Math.round(y * devicePixelRatio) / devicePixelRatio; /* en pixeles completos: en pantallas 1x la letra se queda nítida */
  const suave = (x) => { x = entre(x); return x * x * (3 - 2 * x); }, escribe = (e, k, v) => { if (e['_' + k] !== v) { e['_' + k] = v; e.style[k] = v; } }; /* solo lo que cambió */

  /* ---------- Medir: al cargar y al cambiar el tamaño, nunca en cada cuadro ---------- */
  let forma /* true: lista; false: cinta */, largo = [], tam = [1, 1], raya = 0, alto = 0, arr = 0;
  const px = (e, k) => parseFloat(getComputedStyle(e)[k]), mide = () => {
    mideLectura(); if (getComputedStyle(nav).display === 'none') return; /* guías y Preguntas en computadora: la lista ya está junto al texto */
    if (forma !== lista.matches) { forma = lista.matches; pon(false); llega(); } /* pasó de una a la otra: sin restos */
    const [c] = forma ? tramos : capas, k = forma ? 'width' : 'height'; tam = [px(c.chicos[0], 'fontSize'), px(c.grandes[0], 'fontSize')]; raya = px(c.filetes[0], 'width'); largo = partes.map((_, j) => [px(c.chicos[j], k), px(c.grandes[j], k)]);
    if (forma) mideLista(); else mideCinta(); pinta(); mira();
  };
  let renglon = 0;
  const mideLista = () => {
    const y = (e, k) => nitido(e.getBoundingClientRect()[k] + scrollY); renglon = tramos[0].filas[0].offsetHeight; arr = y(tramos[0].de, 'top'); alto = y(tramos.at(-1).a, 'bottom') - arr;
    nav.style.setProperty('--de', arr + 'px'); nav.style.setProperty('--hasta', alto + 'px'); for (const p of tramos) p.e.style.clipPath = `inset(${y(p.de, 'top') - arr}px 0 ${arr + alto - y(p.a, 'bottom')}px)`;
  };
  /* En la cinta, lugar[k] dice a qué altura va cada nombre (n) y cada filete (f; el j va antes del nombre j) cuando el actual es k, contando desde el centro. Entre dos partes todo se interpola */
  let lugar = [], aire = 0, tres = false, eje = 0, filas = [], ancho = 0, cruzan = [], bandas = [], corte = '', vivas = [capas[0]]; /* la segunda capa solo se mueve cuando se ve */
  const mideCinta = () => {
    aire = izquierda.matches ? 18 : vecinos.matches ? 13 : 9; eje = Math.round(nav.offsetWidth / 2); tres = vecinos.matches && partes.every((_, k) => (largo[k - 1]?.[0] || 0) + largo[k][1] + (largo[k + 1]?.[0] || 0) + 4 * aire < innerHeight / 2);
    lugar = partes.map((_, k) => {
      const n = [], f = [], va = (d) => { let y = -d * largo[k][1] / 2; for (let j = k; j >= 0 && j < N; j += d) { const l = largo[j][+(j === k)]; n[j] = y + d * l / 2; y += d * (l + aire); f[j + (d > 0)] = y; y += d * aire; } }; va(1); va(-1);
      return { n, f, mitad: Math.ceil(Math.max(f[k + 1], -f[k], ...(tres ? [n[k + 1] + largo[k + 1]?.[0] / 2 || 0, largo[k - 1]?.[0] / 2 - n[k - 1] || 0] : []))) + 12 };
    });
    alto = 2 * Math.max(...lugar.map((l) => l.mitad)) + 160 /* al cambiar, lo que sale se pasa un poco */; arr = nav.getBoundingClientRect().top - alto / 2;
    capas.forEach(({ e }) => { e.style.height = alto + 'px'; e.style.top = -alto / 2 + 'px'; });
    bandas = []; for (const e of hojas) { const a = e.getBoundingClientRect().bottom + scrollY, q = e.dataset.superficie || 'blanco', u = bandas.at(-1); if (u?.s === q) u.a = a; else bandas.push({ s: q, a }); } bandas.push({ s: 'navy', a: Infinity }); /* el pie */
    /* Las filas de tarjetas que se deslizan de orilla a orilla pasan por debajo del nombre: mientras pasan, el nombre se apaga y deslizar es de la fila */
    if (ancho !== innerWidth) { ancho = innerWidth; filas = $$('main *').filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowX)); }
    cruzan = filas.map((e) => e.getBoundingClientRect()).filter((q) => q.height && (izquierda.matches ? q.left < nav.offsetWidth / 2 : q.right > innerWidth - nav.offsetWidth / 2)).map((q) => [q.top + scrollY, q.bottom + scrollY]);
    corte = ''; zona();
  };
  const zona = () => { const { mitad } = lugar[i]; abre.style.height = 2 * mitad + 'px'; abre.style.top = -mitad + 'px'; cede(); };
  const cede = () => { const c = scrollY + arr + alto / 2, m = lugar[i].mitad - 8; nav.classList.toggle('cede', cruzan.some(([de, a]) => de < c + m && a > c - m)); };

  /* ---------- La rueda ----------
     Un resorte de amortiguado justo lleva x hacia su meta sin pasarse: si la meta cambia a medio camino, sigue desde donde iba con la velocidad que llevaba. Avisa mientras se mueva.
     donde: en partes, 3.5 es a la mitad entre la cuarta y la quinta · pesos: qué tan marcado va cada nombre de la lista, de 0 a 1; llevan el mismo paso, así el nombre cambia cuando la marca llega · avance: cuánto se lleva de la parte */
  const FUERZA = 12, quieta = (x) => ({ x, v: 0 }), resorte = (o, meta, dt, fuerza = FUERZA) => {
    const d = o.x - meta, q = o.v + fuerza * d, e = Math.exp(-fuerza * dt); o.x = meta + (d + q * dt) * e; o.v = (o.v - fuerza * q * dt) * e;
    if (Math.abs(o.x - meta) > .002 || Math.abs(o.v) > .01) return true; o.x = meta; o.v = 0; return false;
  };
  let donde = quieta(0), pesos = [], avance = quieta(0), antes = 0, gira = 0, i = -1 /* la marcada */, lee = 0 /* la que se lee */, pos = 0, pide = -1 /* la que se acaba de elegir, mientras la página llega */, espera = 0;
  const lleva = () => (pide < 0 ? pos - lee : 0), pinta = () => (forma ? pintaLista() : pintaCinta());
  const llega = () => { cancelAnimationFrame(gira); gira = 0; donde = quieta(i); pesos = partes.map((_, k) => quieta(+(k === i))); avance = quieta(lleva()); };
  const echa = () => { if (quieto) { llega(); pinta(); } else if (!gira) { antes = performance.now(); gira = requestAnimationFrame(paso); } };
  const paso = (ms) => {
    const dt = Math.min(.05, Math.max(0, ms - antes) / 1000); antes = ms; let sigue = resorte(donde, i, dt);
    if (forma) { pesos.forEach((o, k) => { sigue = resorte(o, +(k === i), dt) || sigue; }); sigue = resorte(avance, lleva(), dt, 24) || sigue; }
    gira = sigue ? requestAnimationFrame(paso) : 0; pinta();
  };
  /* Cada nombre va dos veces, normal y en negritas, siempre del mismo tamaño y uno sobre otro: a medio cambio uno releva al otro, y nunca se ven letras dobles. Quieto está a escala 1, sin estirar. n: qué tan marcado va */
  const talla = (j, n) => { const [l0, l1] = largo[j], l = l0 + (l1 - l0) * n, z = tam[0] + (tam[1] - tam[0]) * n; return { chico: [l / l0, z / tam[0]], grande: [l / l1, z / tam[1]] }; };
  const releva = (p, j, n, o) => { escribe(p.chicos[j], 'opacity', o * entre((.65 - n) / .1)); escribe(p.grandes[j], 'opacity', o * entre((n - .4) / .15)); };

  /* La lista: los nombres no se mueven de su lugar. Viaja la marca, que sale de la orilla de la ventana y se hace gruesa según lo que se lleva de la parte */
  const pintaLista = () => {
    const y = `translateY(${nitido((donde.x + .5) * renglon) - 1}px)`, x = `scaleX(${nitido(entre(avance.x) * raya) / raya})`; for (const p of tramos) { escribe(p.filetes[0], 'transform', y); escribe(p.llenos[0], 'transform', x); }
    pesos.forEach(({ x: n }, j) => { const { chico, grande } = talla(j, n); for (const p of tramos) { escribe(p.chicos[j], 'transform', `scale(${chico})`); escribe(p.grandes[j], 'transform', `scale(${grande})`); releva(p, j, n, 1); } });
  };
  /* La cinta: todo corre un lugar. 9 y 12: la mitad del renglón de cada letra */
  const pintaCinta = () => {
    const s = donde.x, k = Math.min(N - 2, Math.max(0, Math.floor(s))), q = s - k, a = lugar[k], b = lugar[k + 1], y = (m, j) => a[m][j] + (b[m][j] - a[m][j]) * q, lejos = tres ? 1.5 : .9, x = alto / 2;
    for (let j = 0; j < N; j++) {
      const d = Math.abs(j - s), o = entre((lejos - d) / .4), n = suave(1 - d), c = x + y('n', j);
      if (o) { const { chico, grande } = talla(j, n), va = (ancho, alto, [lx, z]) => `translate(${eje - ancho}px, ${nitido(c - alto / 2)}px) rotate(180deg) scale(${z}, ${lx})`; for (const p of vivas) { escribe(p.chicos[j], 'transform', va(9, largo[j][0], chico)); escribe(p.grandes[j], 'transform', va(12, largo[j][1], grande)); } }
      for (const p of vivas) releva(p, j, n, o);
    }
    /* El filete que sigue al nombre actual se llena mientras se lee la parte; lleno, sube con él y queda como el de lo ya leído */
    for (let j = 0; j <= N; j++) {
      const o = entre((1 - Math.abs(j - .5 - s)) / .4), c = x + y('f', j);
      for (const p of vivas) { if (o) escribe(p.filetes[j], 'transform', `translate(${eje - raya / 2}px, ${nitido(c - 1)}px)`); escribe(p.filetes[j], 'opacity', o); escribe(p.llenos[j], 'transform', `scaleX(${nitido(entre(pos - j + 1) * raya) / raya})`); }
    }
  };
  /* Lo de arriba y lo de abajo de la cinta se reparten en la línea exacta donde cambia la sección */
  const corta = () => {
    const y = scrollY + arr, x = bandas.findIndex((b) => b.a > y), m = Math.min(alto, nitido(bandas[x].a - y)), n = x + ' ' + m; if (n === corte) return; corte = n;
    const [a, b] = capas, sigue = bandas[x + 1] || bandas[x], hay = m < alto; a.e.dataset.superficie = bandas[x].s; b.e.dataset.superficie = sigue.s; nav.dataset.superficie = (m > alto / 2 ? bandas[x] : sigue).s;
    a.e.style.clipPath = hay ? `inset(0 -9px ${alto - m}px)` : ''; b.e.style.clipPath = `inset(${m}px -9px 0)`; b.e.style.visibility = hay ? '' : 'hidden';
    if (hay !== vivas.length > 1) { vivas = hay ? capas : [a]; pinta(); }
  };
  /* La lista va con la página: sus enlaces solo existen mientras se ve */
  const mira = () => { if (forma) nav.classList.toggle('vista', scrollY + innerHeight > arr && scrollY < arr + alto); else { corta(); cede(); } };

  let abierta = false, entra = 0, sale = 0, movio = 0 /* cuándo se movió la página */, estuvo = 0 /* y en dónde estaba al abrir */;
  const marca = (k) => { if (k === i) return; i = k; enlaces.forEach((a, j) => (j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); if (forma === false) zona(); };
  const avisa = () => {
    const n = lectura(), clave = n.pos.toFixed(4) + n.dentro; if (clave === ult) return; ult = clave;
    const estaba = nav.classList.contains('dentro'); lee = n.i; pos = n.pos; movio = performance.now(); if (pide === lee) pide = -1;
    if (n.dentro !== estaba) { nav.classList.toggle('dentro', n.dentro); if (!n.dentro) pon(false); }
    marca(pide < 0 ? lee : pide); if (forma === undefined) return; /* falta medir: al abrir a media página arranca ya en su nombre */
    if (!forma && !estaba) llega(); if (forma || donde.x !== i) echa(); if (!forma) pinta();
  };
  const otra = () => { mide(); ult = ''; avisa(); }; let cuadro = 0;
  mideLectura(); avisa(); otra(); new ResizeObserver(otra).observe(document.body); addEventListener('resize', otra); document.fonts.ready.then(otra);
  addEventListener('scroll', () => { cuadro ||= requestAnimationFrame(() => { cuadro = 0; avisa(); }); }, { passive: true });

  /* ---------- Elegir en la lista ----------
     La marca sale de inmediato hacia el nombre elegido, de un solo viaje, y ahí espera a que la página llegue. Si alguien mueve la página, o si se detiene antes, vuelve a decir lo que se lee */
  const suelta = () => { clearTimeout(espera); if (pide < 0) return; pide = -1; marca(lee); echa(); }, reposa = (ms) => { clearTimeout(espera); espera = setTimeout(suelta, ms); };
  ['wheel', 'touchstart', 'keydown'].forEach((g) => addEventListener(g, suelta, { passive: true }));
  /* La respuesta al cursor y al foco se ve en las copias, que son las que saben de qué color es el fondo */
  const senala = (a, c) => { const k = enlaces.indexOf(a); for (const p of tramos) p.filas.forEach((f, j) => f.classList.toggle(c, j === k)); };
  barra.addEventListener('pointerover', (e) => senala(e.pointerType === 'mouse' && e.target.closest('a'), 'sobre')); barra.addEventListener('pointerleave', () => senala(null, 'sobre'));
  barra.addEventListener('focusin', (e) => senala(e.target.matches(':focus-visible') && e.target, 'foco')); barra.addEventListener('focusout', () => senala(null, 'foco'));

  /* ---------- La barra lateral ---------- */
  let desde = 0, x0 = 0, y0 = 0, calla = false /* se cerró a propósito: no se vuelve a abrir hasta que el cursor salga */, tipo = '', traga = false;
  function pon(a) {
    clearTimeout(entra); clearTimeout(sale); if (a === abierta) return; abierta = a;
    if (a) { barra.dataset.superficie = /navy|verde/.test(nav.dataset.superficie) ? 'papel' : 'navy'; estuvo = scrollY; } /* siempre al revés de lo que tapa */
    nav.classList.toggle('abierta', a); abre.setAttribute('aria-expanded', a);
  }
  const cierra = () => { const suyo = barra.contains(document.activeElement); calla = true; pon(false); if (suyo) abre.focus({ preventScroll: true }); calla = nav.matches(':hover'); };
  addEventListener('scroll', () => { mira(); if (pide >= 0) reposa(200); if (abierta && Math.abs(scrollY - estuvo) > 48) cierra(); }, { passive: true }); /* quien sigue bajando ya no la quiere */
  /* Con el cursor: abre cuando descansa aquí, no cuando va de paso a la otra pantalla ni cuando es la página la que se mueve debajo de él */
  nav.addEventListener('pointerenter', (e) => { clearTimeout(sale); desde = 0; x0 = e.clientX; y0 = e.clientY; });
  nav.addEventListener('pointermove', (e) => {
    const ya = performance.now(); if (forma || e.pointerType !== 'mouse' || abierta || calla || ya - movio < 150 || (e.clientX === x0 && e.clientY === y0)) return; x0 = e.clientX; y0 = e.clientY; desde ||= ya;
    clearTimeout(entra); entra = setTimeout(pon, Math.max(0, Math.min(110, 340 - (ya - desde))), true);
  });
  nav.addEventListener('pointerleave', (e) => { clearTimeout(entra); calla = false; if (e.pointerType === 'mouse' && abierta && !barra.querySelector(':focus-visible')) sale = setTimeout(pon, 260, false); });
  abre.addEventListener('pointerdown', (e) => { tipo = e.pointerType; });
  /* En teléfono la zona del dedo pasa del margen, y lo que haya debajo sigue siendo de la página: un toque sobre un enlace o un botón es suyo */
  const debajo = (e, cual) => document.elementsFromPoint(e.clientX, e.clientY).find((q) => !nav.contains(q))?.closest(cual);
  abre.addEventListener('click', (e) => {
    const suyo = e.detail && !izquierda.matches && debajo(e, 'a, button, summary, input, select, textarea, label'); if (suyo) return suyo.click();
    if (e.detail) return pon(tipo === 'mouse' || !abierta);
    pon(true); enlaces[i].focus({ preventScroll: true }); /* con el teclado: la barra tapa este botón, así que el foco pasa al nombre actual */
  });
  /* Un toque afuera solo la cierra: no abre además lo que haya debajo. El encabezado sí responde a la primera */
  addEventListener('pointerdown', (e) => { traga = abierta && !nav.contains(e.target); if (traga) { pon(false); traga = e.pointerType !== 'mouse' && !e.target.closest('.cabeza'); } }, true);
  addEventListener('click', (e) => { if (traga && e.detail) { e.preventDefault(); e.stopPropagation(); } traga = false; }, true);
  abre.addEventListener('focus', () => { if (abierta && abre.matches(':focus-visible')) pon(false); });
  nav.addEventListener('focusout', (e) => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) { calla = false; pon(false); } }); /* en Safari un enlace tocado no recibe el foco y relatedTarget viene nulo: si se cerrara ahí, el toque ya no llegaría */
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierta) cierra(); });
  barra.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (forma) { pide = enlaces.indexOf(a); marca(pide); echa(); reposa(400); } else { pon(false); calla = nav.matches(':hover'); }
  });
}
