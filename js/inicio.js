/* EVSA · solo la portada. Los textos viven en index.html; aquí solo se anima y se responde a los toques */
import { $, $$, quieto, entre, t } from './base.js';
import { Secuencia, alLienzo } from './secuencia.js';
import { candado } from './candado.js';
import { cortina } from './cortina.js';

/* Portada, etapas y lámina se quedan fijas hasta que su animación termina (candado.js). Las imágenes se piden antes de llegar:
   primero una de cada doce de las tres, para que ninguna se quede sin dibujo con una red lenta; luego el resto en ese orden */
const suave = (x) => x * x * (3 - 2 * x); let pideEtapas = () => {}, pideLamina = () => {}; const primero = [];
const alto = innerWidth <= 768 ? 830 : innerHeight * devicePixelRatio > 1150 ? 1382 : 1106;

/* ---------- 1. Portada: los productos llegan solos y el scroll trae sus empaques ---------- */
if (!quieto) {
  /* Cuadro 0: los productos solos, igual que la imagen fija. Al bajar llegan los empaques. Último cuadro: todo empacado. No se mueve nada sin scroll. */
  const portada = $('#portada'), fam = $('#familia'), lienzo = $('#lienzo'), N = 79, sec = new Secuencia(`/evsa-sitio-nuevo/3d/llega/${alto}`, N + 1, false);
  /* Tres pantallas, una por giro: los productos solos; "Usted pone el producto", donde se empaca todo de una vez y nada queda a medias; y "Su marca, hecha realidad", donde ya nada se mueve
     y solo salen los nombres. El tercer giro sale. EMPACADO: hasta dónde va la animación de los empaques. Los nombres esperan un giro completo: con medio se llega a EMPACADO + .06 */
  const actos = $$('.acto'), EMPACADO = .8, PASOS = [.05, .88], FIN = .96; let visto = -1, paso = -1;
  /* Cambio de texto: el que estaba se va y llega el otro, desde donde vaya cada uno. No es una transition de CSS porque Safari en iPhone la borra, y el texto aparece de golpe, si su barra
     se encoge a media transición y el elemento se mide contra la pantalla (vw, svh…): justo lo que pasa con el primer deslizamiento. Estas las vuelve a calcular */
  const piezas = actos.map((a) => [...a.children, ...$$('.l', a)]), SALE = 'cubic-bezier(.5, 0, .9, .5)', ENTRA = getComputedStyle(document.documentElement).getPropertyValue('--c-entrada').trim() || 'ease-out'; let andan = [];
  const foto = () => actos.map((a, i) => [getComputedStyle(a).visibility, ...piezas[i].map((e) => { const { opacity, transform } = getComputedStyle(e); return { opacity, transform }; })]);
  const releva = (k) => {
    if (k === paso) return; const antes = paso < 0 ? null : foto(); paso = k; andan.forEach((x) => x.cancel()); andan = [];
    actos.forEach((a, i) => { a.classList.toggle('va', i === k); a.classList.toggle('paso', i < k); a.classList.toggle('viene', i > k); }); if (!antes) return;
    const luego = foto(), mueve = (e, q, x, y, o) => { if (x !== y) andan.push(e.animate({ [q]: [x, y] }, { fill: 'backwards', ...o })); };
    actos.forEach((a, i) => { const va = i === k; if (!va) mueve(a, 'visibility', antes[i][0], luego[i][0], { duration: 300 });
      piezas[i].forEach((e, n) => { const x = antes[i][n + 1], y = luego[i][n + 1], delay = va ? (e.previousElementSibling ? 270 : 200) : 0;
        mueve(e, 'opacity', x.opacity, y.opacity, { duration: va ? 400 : 200, delay }); mueve(e, 'transform', x.transform, y.transform, { duration: va ? 800 : 300, delay, easing: va ? ENTRA : SALE }); }); });
  };
  const va = (p) => N * entre(p / EMPACADO), cuadro = (p) => Math.round(va(p));
  const pinta = (p) => {
    releva(p < PASOS[0] ? 0 : p < PASOS[1] ? 1 : 2);
    const x = va(p) / N, c = cuadro(p); sec.ventana(c, 7); const i = sec.cercano(c);
    if (i >= 0 && i !== visto) { visto = i; alLienzo(lienzo, sec.mapa.get(i)); portada.classList.add('lista'); }
    fam.style.setProperty('--c', suave(x).toFixed(3)); portada.classList.toggle('cerrada', paso === 2);
  };
  /* tramo es lo que se sube para deshacerla: la altura de .js .portada, en inicio.css, es 1 + tramo + cola. El primer pedazo del indicador es la pantalla del principio */
  const can = candado({ seccion: portada, escena: $('#escena'), tramo: 1.35, cola: 1, tiempos: [[EMPACADO, 1.6], [1, .25]], paradas: [EMPACADO, 1], lleno: FIN, pausa: 800, vuelve: true, listo: (p) => sec.hay(cuadro(p)), pinta });
  /* De pie (teléfono, iPad): el texto de la primera pantalla es más largo que el de las otras dos. Al empacar, los productos suben y quedan centrados en el lugar que dejó,
     contando los nombres; si la pantalla es bajita, además crecen (--crece) hasta los márgenes. --sube es cuánto; --v0 y --v1, dónde acaba el texto dentro del dibujo, para que lo que cae aparezca debajo de él. Si el teléfono es alto (.alta), el segundo título
     va grande y en cuatro renglones, como en computadora, y el tercero baja (--baja) para acabar a la misma altura: así entre los dos no se mueve nada más que el texto */
  const dePie = matchMedia('(max-width: 600px), (max-aspect-ratio: 1/1)'), dibujo = $('#lienzo');
  const acomoda = () => {
    for (const v of ['--sube', '--crece', '--v0', '--v1']) fam.style.removeProperty(v); actos[2].style.removeProperty('--baja'); portada.classList.remove('alta', 'sin-nombres'); if (!dePie.matches) return;
    const fin = (a) => { const e = $('.entrada', a); return e.offsetTop + e.offsetHeight; }, w = fam.offsetWidth, h = fam.offsetHeight, pie = fam.offsetTop + h, cs = getComputedStyle($('.actos')), alto = $('#escena').offsetHeight;
    const lleno = ($('.actos').clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * 1.07, texto = () => Math.max(fin(actos[1]), fin(actos[2])), bulto = (k) => h * k * .74 + 32; /* con los nombres */
    if (innerWidth <= 600) { portada.classList.add('alta'); if (alto - texto() - bulto(lleno / w) < 90) portada.classList.remove('alta'); }
    const T = texto(), cabe = Math.min(lleno / w, (alto - T - 60) / (h * .74)), k = cabe > 1.02 ? cabe : 1, libre = alto - T - bulto(k), sube = T + Math.max(12, libre * .44) - (pie - h * k * .73 - 16), H = dibujo.offsetHeight * k;
    fam.style.setProperty('--sube', sube.toFixed(1) + 'px'); fam.style.setProperty('--crece', k.toFixed(3)); fam.style.setProperty('--v0', (100 * (T + 6 - pie + H) / H).toFixed(1) + '%'); fam.style.setProperty('--v1', (-100 * sube / H).toFixed(1) + '%');
    actos[2].style.setProperty('--baja', Math.max(0, T - fin(actos[2])) + 'px'); portada.classList.toggle('sin-nombres', w * k < 285);
  };
  document.fonts.ready.then(acomoda); addEventListener('resize', acomoda);
  sec.alListo = can.repinta; sec.salteados().then(async () => { for (const f of primero) await f(); await sec.todo(); pideEtapas(); });
  /* La última palabra del título cambia, como en el sitio actual; la pastilla se ajusta a cada palabra */
  const pas = $('#cambia'), ps = $$('span', pas); let w = 0;
  const mide = () => { const c = getComputedStyle(pas); pas.style.width = ps[w].getBoundingClientRect().width + parseFloat(c.paddingLeft) + parseFloat(c.paddingRight) + 'px'; };
  document.fonts.ready.then(mide); addEventListener('resize', mide);
  setInterval(() => { if (paso !== 0 || document.hidden) return; ps.forEach((x) => x.classList.remove('fue')); ps[w].classList.replace('va', 'fue'); w = (w + 1) % ps.length; ps[w].classList.add('va'); mide(); }, 2400);

  /* Al terminar, la portada se queda quieta y la sección azul le sube encima, como una tela que alguien jala con los dedos */
  const escena = $('#escena'); cortina($('#alcance'), escena, () => escena.offsetHeight);
} else {
  /* Menos movimiento: primero los productos solos y, junto al último mensaje, ya empacados */
  $('.actos').insertAdjacentHTML('beforeend', '<div class="familia familia--fin"><img class="al-final" src="/evsa-sitio-nuevo/3d/llega/final.webp" width="1637" height="1382" alt="' + t('Los mismos productos, ya empacados', 'The same products, now packed') + '" loading="lazy">' + $$('#familia .nombre').map((a) => a.outerHTML).join('') + '</div>');
  if (matchMedia('(max-width: 768px), (max-aspect-ratio: 1/1)').matches) $('.acto--0').after($('#familia'));
}

/* ---------- 2. Siete maneras ---------- */
const lista = $('#tecnologias'), mesa = $('#mesa'), textos = $$('.tec', mesa); let actual = 0;
const pestanas = $$('button', lista);
/* Sin JavaScript es una lista de enlaces a Capacidades; aquí se vuelve un juego de pestañas */
lista.setAttribute('role', 'tablist'); mesa.setAttribute('role', 'tabpanel');
$$('li', lista).forEach((l) => l.setAttribute('role', 'presentation')); pestanas.forEach((b) => { b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'mesa'); });
/* Al elegirlas se arman solas; arrastrar las abre y las cierra */
const solas = {}, muestra = (k) => solas[k] ||= new Secuencia(`/evsa-sitio-nuevo/3d/solas/${k}/720`, 30, false);
function piezaSola(caja, k, nombre) {
  for (const q in solas) if (q !== k) { solas[q].alListo = null; solas[q].ventana(-99, 0); } /* suelta de la memoria los cuadros de las que ya no se ven */
  caja.innerHTML = `<canvas width="600" height="720" tabindex="0" role="slider" aria-label="${t(`Abrir y cerrar la muestra de ${nombre.toLowerCase()}`, `Open and close the sample: ${nombre.toLowerCase()}`)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></canvas><span class="pieza__pista">${t('Arrastre<i class="solo-ancho"> para ver cómo queda</i>', 'Drag<i class="solo-ancho"> to see it packed</i>')}</span>`;
  const l = $('canvas', caja), ctx = l.getContext('2d'), sec = muestra(k); let c = quieto ? 29 : 0, visto = -1, x = null, ido = false;
  const pintar = () => { if (!l.isConnected) return; const n = Math.round(c); sec.ventana(n, 30); const i = sec.cercano(n); if (i >= 0 && i !== visto) { visto = i; ctx.clearRect(0, 0, 600, 720); ctx.drawImage(sec.mapa.get(i), 0, 0, 600, 720); l.setAttribute('aria-valuenow', Math.round(i / 29 * 100)); } };
  const mover = (d) => { ido = true; c = Math.min(29, Math.max(0, c + d)); pintar(); };
  sec.alListo = pintar; pintar();
  sec.todo().then(() => { if (quieto || ido) return; let t0; const armar = (ms) => { if (!l.isConnected || ido) return; t0 ??= ms; const p = entre((ms - t0 - 250) / 1300); c = 29 * (1 - (1 - p) ** 2); pintar(); if (p < 1) requestAnimationFrame(armar); };
    const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) { o.disconnect(); requestAnimationFrame(armar); } }, { threshold: .5 }); o.observe(l); });
  caja.onpointerdown = (e) => { x = e.clientX; caja.setPointerCapture(e.pointerId); };
  caja.onpointermove = (e) => { if (x === null) return; mover((e.clientX - x) / 6); x = e.clientX; };
  caja.onpointerup = caja.onpointercancel = () => { x = null; };
  l.onkeydown = (e) => { const p = { ArrowRight: 2, ArrowLeft: -2 }[e.key]; if (p) { mover(p); e.preventDefault(); } };
}
function elegir(i, foco) {
  actual = i; const tec = textos[i], { video, pieza } = tec.dataset, n = $('h3', tec).textContent;
  pestanas.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); if (foco) pestanas[i].focus({ preventScroll: true });
  mesa.classList.add('releva'); /* no "cambia": esa es la pastilla de la portada, y le quitaba alto a la sección */
  if (lista.matches('.sola:not(.detenida)')) prepara(i + 1);
  setTimeout(() => {
    const v = $('#mesaVideo'); v.poster = `/evsa-sitio-nuevo/img/poster/${video}.webp`; v.src = `/evsa-sitio-nuevo/video/${video}.mp4`; v.style.objectPosition = tec.dataset.foco || '50% 50%'; v.setAttribute('aria-label', `${n}: ${t('la línea trabajando', 'the line at work')}`);
    if (v._aVista && !v._pausado && !quieto) v.play().catch(() => {});
    piezaSola($('#pieza'), pieza, n);
    textos.forEach((x, k) => x.classList.toggle('va', k === i)); mesa.classList.remove('releva');
  }, quieto ? 0 : 160);
}
lista.onclick = (e) => { const b = e.target.closest('button'); if (b) { para(); elegir(pestanas.indexOf(b)); } };
lista.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); para(); elegir((actual + d + textos.length) % textos.length, true); } };
$$('[data-tec]').forEach((a) => { a.addEventListener('click', () => { para(); elegir(+a.dataset.tec); }); });
/* Pasa sola a la siguiente cada 5 segundos. El reloj es la raya que se llena bajo la elegida (.sola, en inicio.css): al terminar, sigue la otra.
   Se detiene del todo al elegir una, mover la muestra o pausar el video. Espera mientras no se ve o si alguien está por tocar el botón de abajo */
function para() { lista.classList.remove('sola'); }
if (!quieto && !navigator.connection?.saveData) {
  const espera = new Set(['lejos']), cambia = (por, si) => { espera[si ? 'add' : 'delete'](por); lista.classList.toggle('detenida', espera.size > 0); };
  lista.classList.add('sola', 'detenida');
  lista.addEventListener('animationend', (e) => { if (e.animationName === 'turno' && lista.classList.contains('sola')) elegir((actual + 1) % textos.length); });
  new IntersectionObserver((e) => { const a = e.at(-1).isIntersecting; cambia('lejos', !a); if (a) prepara(actual + 1); }, { rootMargin: '-30% 0px' }).observe($('.mesa__vista', mesa));
  mesa.addEventListener('pointerover', (e) => cambia('texto', e.pointerType === 'mouse' && !!e.target.closest('.tec'))); mesa.addEventListener('pointerleave', () => cambia('texto', false));
  for (const x of [mesa, lista]) { x.addEventListener('focusin', (e) => cambia('foco', e.target.matches(':focus-visible'))); x.addEventListener('focusout', () => cambia('foco', false)); }
  $('#pieza').addEventListener('pointerdown', para); $('#pieza').addEventListener('keydown', (e) => { if (/^Arrow/.test(e.key)) para(); }); $('.clip__pausa', mesa)?.addEventListener('click', para);
}
/* Baja antes la imagen y la muestra de la que sigue: así el cambio no pasa por un hueco */
function prepara(i) { const { video, pieza } = textos[i % textos.length].dataset; new Image().src = `/evsa-sitio-nuevo/img/poster/${video}.webp`; muestra(pieza).todo(); }

/* ---------- Alcance: cuatro etapas. Al llegar se abren una por una con el scroll; después se tocan ---------- */
{
  const CLAVE = [0, 26, 62, 89], CORTES = [0, .25, .5, .75, 1], vista = $('#vistaAlcance'), l = $('canvas', vista), ol = $('#etapas'), bs = $$('.etapa', ol);
  const sec = new Secuencia(`/evsa-sitio-nuevo/3d/proyecto/${innerWidth <= 600 ? 560 : 960}`, 90, false); let c = 89, visto = -1, viaje = 0, cual = -1, suyo = false;
  const pinta = () => { l.style.setProperty('--cuadro', c.toFixed(1)); const n = Math.round(c); sec.ventana(n, 9); const i = sec.cercano(n); if (i >= 0 && i !== visto) { visto = i; alLienzo(l, sec.mapa.get(i)); vista.classList.add('lista'); } };
  sec.alListo = pinta;
  const abre = (k) => { if (k === cual) return; cual = k; bs.forEach((b, i) => { b.setAttribute('aria-expanded', i === k); b.parentElement.classList.toggle('baja', i > k); }); };
  /* Los cuatro textos ocupan lo que el más largo: así el panel mide siempre lo mismo */
  const mide = () => ol.style.setProperty('--mas', Math.max(...$$('.etapa__mas > p', ol).map((x) => x.offsetHeight)) + 'px');
  mide(); document.fonts.ready.then(mide); addEventListener('resize', mide);
  const ir = (k) => { abre(k); const a = c, b = CLAVE[k], D = Math.min(1700, Math.max(450, Math.abs(b - a) * 27)), yo = ++viaje; let t0;
    if (quieto || a === b) { c = b; pinta(); return; }
    const f = (ms) => { if (yo !== viaje) return; t0 ??= ms; const x = entre((ms - t0) / D); c = a + (b - a) * (x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2); pinta(); if (x < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  if (quieto) abre(3); else {
    /* Cada etapa abre su texto y mueve su parte del dibujo. Diseño corre sola al llegar y cada giro trae la siguiente; en la parada (el corte) se queda la que se acaba de ver */
    const turno = (p) => { let k = 3; while (k && p <= CORTES[k]) k--; return k; };
    const cuadro = (p, k = turno(p)) => (k ? CLAVE[k - 1] + (CLAVE[k] - CLAVE[k - 1]) * suave(entre((p - CORTES[k]) / (CORTES[k + 1] - CORTES[k]) / .9)) : 0);
    const recorre = (p) => { if (suyo) return; abre(turno(p)); c = cuadro(p); pinta(); };
    const can = candado({ seccion: $('#alcance'), escena: $('#alcance > .caja'), tramo: 1.2, tiempos: [[.25, .5], [.5, 1], [.75, 1.05], [1, 1]], paradas: CORTES.slice(1), arranca: true, lleno: .97, pausa: 150, partes: CORTES.slice(1).map((x, i) => [CORTES[i], x]), listo: (p) => sec.hay(Math.round(cuadro(p))), pinta: recorre, alArmar: () => { pideEtapas(); pideLamina(); } });
    pideEtapas = () => sec.todo(); primero.push(() => sec.salteados());
    bs.forEach((b) => b.addEventListener('click', () => { if (!suyo) { suyo = true; can.cede(false); } }));
  }
  bs.forEach((b, i) => b.addEventListener('click', () => ir(i)));
}

/* ---------- Lámina de blíster: se forma y se corta sola cuando ya llena la pantalla. El video de la máquina entra cuando las seis piezas ya están cortadas y se separan, ya corriendo ---------- */
if (!quieto) {
  const suelto = $('#suelto'), caja = $('#lamina'), video = $('.clip video', suelto), sec = new Secuencia(`/evsa-sitio-nuevo/3d/lamina/${innerWidth <= 600 ? 560 : 860}`, 48, false); let visto = -1, corre = false;
  video._pausado = true; const cuadro = (p) => Math.round(47 * entre(p / .9));
  const pinta = (p) => {
    const n = cuadro(p); sec.ventana(n, 7); const i = sec.cercano(n);
    if (i >= 0 && i !== visto) { visto = i; alLienzo($('canvas', caja), sec.mapa.get(i)); caja.classList.add('lista'); }
    if (p > .2 && !corre) { corre = true; video._pausado = false; if (video._aVista) video.play().catch(() => {}); }
    if (p >= .62) suelto.classList.add('formada');
  };
  const can = candado({ seccion: suelto, escena: $('#suelto > .caja'), tramo: .4, tiempos: [[.9, 1.25], [1, .1]], arranca: true, lleno: .9, pausa: 100, listo: (p) => sec.hay(cuadro(p)), pinta, alArmar: () => { pideLamina(); if (video.clientWidth) video.preload = 'auto'; } });
  sec.alListo = can.repinta; pideLamina = () => sec.todo(); primero.push(() => sec.salteados());
}

/* ---------- 4. Recorrido: cambia el rótulo del marcador y, en teléfono, el paso de la línea que se lee ---------- */
{ const pasos = $$('.pasos .paso'), pon = (n) => pasos.forEach((p, i) => p.classList.toggle('va', i === n - 1)), o = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const { estado, paso } = e.target.dataset; $('#estado').textContent = estado; if (paso) pon(+paso); }), { rootMargin: '-50% 0px -49.5% 0px' });
  if (!quieto) { $$('[data-estado]').forEach((v) => o.observe(v)); new IntersectionObserver(([e]) => e.isIntersecting && pon(pasos.length)).observe($('.paso--otras')); } } // quien llega de un salto al final ve el último paso

elegir(0);
