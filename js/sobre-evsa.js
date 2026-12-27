/* EVSA · /sobre-evsa: las tarjetas de valores y la historia en tres logos, que se arma con el scroll. De la historia:
   - Los logos salen de sus propios archivos (los mismos <img>). Cada pieza se descubre con un recorte que sigue su trazo: nada se estira, gira ni cambia de color.
   - Al terminar se quita lo de aquí y queda el <img>, igual que el archivo. Sin JavaScript o con menos movimiento, el <img> nunca se toca.
   - El scroll no se detiene. Avanza una vez y no se regresa. Con calma, cada logo se toma sus 700 ms; con prisa se apura lo necesario: ninguno sale de la pantalla a medias. */
import { $, $$, quieto, entre, t as di } from './base.js';

/* ---------- Valores: en teléfono y iPad parado son tarjetas que se pasan con el dedo (la forma está en el css) ----------
   Aquí van la barra, que dice cuánto se ha visto, y las dos flechas, para el teclado y para quien no desliza. Sin JavaScript las tarjetas se pasan igual */
{
  const tira = $('.nos-valores');
  if (tira) {
    const mando = document.createElement('div'), flecha = (d) => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`; mando.className = 'nos-mando';
    mando.innerHTML = `<div class="nos-mando__barra" aria-hidden="true"><i></i></div><button type="button" aria-label="${di('Valor anterior', 'Previous value')}">${flecha('M12 4l-6 6 6 6')}</button><button type="button" aria-label="${di('Valor siguiente', 'Next value')}">${flecha('M8 4l6 6-6 6')}</button>`;
    tira.after(mando); const barra = $('i', mando), [antes, sigue] = $$('button', mando);
    const paso = (d) => { const [a, b] = tira.children; tira.scrollBy({ left: d * (b.offsetLeft - a.offsetLeft), behavior: quieto ? 'instant' : 'smooth' }); };
    antes.onclick = () => paso(-1); sigue.onclick = () => paso(1);
    const pinta = () => {
      const x = tira.scrollLeft, todo = tira.scrollWidth, ve = tira.clientWidth; if (todo <= ve) return;
      barra.style.setProperty('--ve', ve / todo * 100 + '%'); barra.style.setProperty('--va', entre(x / (todo - ve)) * (todo / ve - 1) * 100 + '%');
      antes.setAttribute('aria-disabled', x < 8); sigue.setAttribute('aria-disabled', x > todo - ve - 8);
    };
    tira.addEventListener('scroll', pinta, { passive: true }); addEventListener('resize', pinta); pinta();
  }
}

/* Una pieza: { de: qué dibujos del archivo, en: la zona que le toca, va: por dónde pasa la pluma, w: su ancho, t: [empieza, termina], desde: de dónde llega } */
const arco = (cx, cy, r, a, b, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const g = (a + (b - a) * i / n) * Math.PI / 180; return [cx + r * Math.cos(g), cy + r * Math.sin(g)]; });
const caja = (x, y, l, r) => { const a = x + l, b = y + l; return [[x + l / 2, y], ...arco(a - r, y + r, r, -90, 0, 6), ...arco(a - r, b - r, r, 0, 90, 6), ...arco(x + r, b - r, r, 90, 180, 6), ...arco(x + r, y + r, r, 180, 270, 6), [x + l / 2 + 2, y]]; };
const LOGOS = [
  /* 2004: el cuadro naranja sube, la caja gris entra en su lugar, se abre la "e" y siguen las letras */
  [
    { de: [0], en: [[340, 330], [1180, 330], ...arco(985, 852, 308, -50, -250), [880, 1160], [340, 1160]], va: [[[760, 1160], [760, 330]]], w: 900, t: [0, .3] },
    { de: [1], en: '40,440 500,440 500,820 40,820', desde: [-286, 92], t: [.16, .44] },
    { de: [0], en: '735,800 735,745 775,680 850,625 985,585 1075,590 1075,625', va: [[[735, 765], [1060, 597]]], w: 300, t: [.34, .5] },
    { de: [0], en: '715,875 1180,620 1180,1110 860,1110 760,1010 715,900', va: [[[690, 990], [1180, 760]]], w: 700, t: [.3, .52] },
    { de: [1], en: '1190,480 1640,480 1626,520 1560,1000 1560,1270 1190,1270', va: [[[1258, 470], [1414, 1130], [1414, 1262], [1414, 1130], [1572, 470]]], w: 170, t: [.46, .68] },
    { de: [1], en: '1640,440 1851,440 1851,1150 1590,1150 1590,1000 1626,520', va: [[[1850, 505], [1760, 555], [1700, 615], [1684, 690], [1715, 765], [1765, 845], [1786, 930], [1765, 1015], [1705, 1072], [1590, 1088]]], w: 170, t: [.6, .82] },
    { de: [1], en: '1851,460 2650,460 2650,1150 1851,1150', va: [[...arco(2197, 805, 285, 4, -356, 40), [2500, 900], [2540, 1010], [2600, 1130]]], w: 190, t: [.72, 1] },
  ],
  /* 2021: E, V, S y A; al final brota la hoja verde y el nombre se escribe completo. El orden de la lista es el de las capas del archivo; el de entrada lo da t */
  [
    { de: [5], en: '150,95 390,95 390,590 150,590', va: [[[372, 127], [173, 127], [173, 553], [378, 553]], [[173, 336], [345, 336]]], w: 46, t: [0, .26] },
    { de: [0, 1], en: '440,600 440,520 560,290 612,225 656,262 656,298 550,537 550,600', va: [[[655, 262], [500, 566], [556, 566]]], w: 110, t: [.27, .42] },
    { de: [0, 1], en: '548,600 548,537 654,298 654,262 612,225 634,187 640,150 760,150 760,600', va: [[[540, 566], [590, 566], [705, 298], [650, 160]]], w: 110, t: [.38, .57] },
    { de: [2], va: [[[376, 200], [525, 590]]], w: 260, t: [.16, .34] },
    { de: [5], en: '735,150 960,150 945,500 925,560 925,600 735,600', va: [[[930, 238], [893, 199], [838, 183], [792, 198], [765, 235], [760, 280], [772, 324], [808, 360], [860, 383], [900, 415], [918, 465], [910, 520], [880, 556], [838, 568], [797, 553], [765, 520], [742, 488]]], w: 68, t: [.42, .66] },
    { de: [5], en: '960,150 1260,150 1260,600 925,600 925,560 945,500', va: [[[942, 590], [1098, 182], [1242, 590]], [[1018, 400], [1172, 400]]], w: 44, t: [.56, .8] },
    { de: [0, 3], en: '470,150 640,150 634,187 612,225 560,290 470,290', va: [[[646, 176], [560, 190], [468, 262]]], w: 200, t: [.76, .92] },
    { de: [4], va: [[[528, 292], [706, 232]]], w: 220, t: [.68, .84] },
    { de: [6], va: [[[598, 660], [1262, 660]]], w: 120, t: [.7, 1] },
  ],
  /* 2026: se trazan las dos cajas, crece la hoja y la palabra se descubre de izquierda a derecha, en el mismo orden que el logo en movimiento oficial */
  [
    { de: [0], va: [caja(77.9, 474.05, 223.6, 46)], w: 46, t: [0, .34] },
    { de: [1], va: [caja(158.62, 549.17, 223.6, 52).reverse()], w: 46, t: [.1, .44] },
    { de: [2], va: [[[155, 700], [300, 548]]], w: 60, t: [.34, .5] },
    { de: [5], va: [[[198, 660], [170, 550]]], w: 60, t: [.42, .54] },
    { de: [6], va: [[[190, 665], [304, 675]]], w: 70, t: [.42, .54] },
    { de: [3], va: [[[227, 626], [207, 540]]], w: 60, t: [.47, .58] },
    { de: [4], va: [[[222, 622], [310, 634]]], w: 60, t: [.47, .58] },
    { de: 'palabra', va: [[[497, 471], [1198, 768]]], w: 500, t: [.46, .86] },
    { de: 'nombre', va: [[[652, 712], [1229, 834]]], w: 200, t: [.78, 1] },
  ],
];

/* ---------- La pluma: un recorte que cubre el recorrido hasta donde va ---------- */
const NS = 'http://www.w3.org/2000/svg', nuevo = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const n1 = (x) => Math.round(x * 10) / 10;
function pluma(lineas, w) {
  const h = w / 2, tramos = []; let L = 0;
  for (const l of lineas) for (let i = 1; i < l.length; i++) { const [x, y] = l[i - 1], [u, v] = l[i], d = Math.hypot(u - x, v - y); tramos.push({ x, y, dx: (u - x) / d, dy: (v - y) / d, d, en: L, sigue: i > 1 }); L += d; }
  return (t) => { let r = ''; const hasta = t * L;
    for (const { x, y, dx, dy, d, en, sigue } of tramos) { const k = Math.min(d, hasta - en); if (k <= 0) break; const a = -dy * h, b = dx * h, u = x + dx * k, v = y + dy * k;
      if (sigue) r += `M${n1(x - h)} ${n1(y)}a${h} ${h} 0 1 0 ${w} 0a${h} ${h} 0 1 0 ${-w} 0z`; /* redondea la vuelta entre dos tramos */
      r += `M${n1(x + a)} ${n1(y + b)}L${n1(u + a)} ${n1(v + b)}L${n1(u - a)} ${n1(v - b)}L${n1(x - a)} ${n1(y - b)}z`; }
    return r; };
}

function prepara(img, texto, k) {
  const svg = document.importNode(new DOMParser().parseFromString(texto, 'image/svg+xml').documentElement, true); if (svg.localName !== 'svg') throw new Error('logo');
  const dibujos = $$('path, rect, polygon', svg).filter((x) => !x.closest('defs')), azules = dibujos.slice(7), corte = azules.length - 17; /* las últimas 17 formas del logo de hoy son "Packing & Logistics" */
  const elige = (de) => (de === 'palabra' ? azules.slice(0, corte) : de === 'nombre' ? azules.slice(corte) : de.map((i) => dibujos[i]));
  const defs = nuevo('defs'), piezas = LOGOS[k].map(({ de, en, va, w, t, desde }, j) => {
    const g = nuevo('g'), id = `arma-${k}-${j}`; g.append(...elige(de).map((x) => x.cloneNode(true)));
    let fuera = g, camino, traza;
    if (va) { const c = nuevo('clipPath', { id }); camino = c.appendChild(nuevo('path')); defs.append(c); traza = pluma(va, w); }
    if (en) { const c = nuevo('clipPath', { id: id + 'z' }); c.append(nuevo('polygon', { points: String(en) })); defs.append(c); const z = nuevo('g', { 'clip-path': `url(#${id}z)` }); z.append(g); fuera = z; }
    if (desde) { const z = nuevo('g'); z.append(fuera); fuera = z; }
    let antes = -1;
    return { fuera, pinta(p) {
      const x = entre((p - t[0]) / (t[1] - t[0])); if (x === antes) return; antes = x; fuera.style.display = x ? '' : 'none'; if (!x) return;
      const s = 1 - (1 - x) ** 1.7; /* arranca con decisión y asienta */
      if (desde) { fuera.setAttribute('transform', `translate(${n1(desde[0] * (1 - s))} ${n1(desde[1] * (1 - s))})`); fuera.setAttribute('opacity', entre(x * 2.5)); }
      else if (x < 1) { camino.setAttribute('d', traza(s)); g.setAttribute('clip-path', `url(#${id})`); } else g.removeAttribute('clip-path');
    } };
  });
  dibujos.forEach((x) => x.remove()); svg.append(defs, ...piezas.map((x) => x.fuera));
  svg.setAttribute('aria-hidden', 'true'); svg.removeAttribute('id'); svg.style.cssText = img.style.cssText;
  const pinta = (p) => piezas.forEach((x) => x.pinta(p)); pinta(0); img.after(svg); img.parentElement.classList.add('armando');
  return { pinta, async fin() { await img.decode().catch(() => {}); img.parentElement.classList.remove('armando'); await svg.animate({ opacity: [1, 0] }, 240).finished; svg.remove(); } };
}

/* ---------- La línea de tiempo ---------- */
const linea = $('.nos-tiempo');
if (linea && !quieto) {
  const cabeza = $('.cabeza'), anos = $$('li', linea), titulos = $$('h3', linea), logos = $$('.nos-tiempo__logo', linea), imgs = logos.map((x) => $('img', x)), columna = matchMedia('(max-width: 900px)');
  const donde = (e) => e.getBoundingClientRect();

  const empieza = (textos) => {
    const armados = imgs.map((img, i) => prepara(img, textos[i], i)), rayas = anos.map((a) => { const i = document.createElement('i'); i.className = 'nos-tiempo__avance'; a.prepend(i); return i; });
    linea.classList.add('viva');
    /* En fila manda un solo reloj de 1.4 s. Cada logo empieza a la mitad del anterior, justo cuando la línea llega a su año: [de, a] es su parte del reloj.
       En columna cada paso lleva el suyo, porque cada año entra a la pantalla en su momento. va = lo ya pintado; meta = hasta dónde lo llevó el scroll */
    const reloj = { ms: 1400, va: 0, meta: 0 }, pasos = [[0, .5], [.1, .26], [.25, .75], [.35, .51], [.5, 1], [.7, 1]].map(([de, a], k) => ({ i: k >> 1, logo: !(k % 2), de, a, ms: k % 2 ? 300 : 700, va: 0, meta: 0 }));
    let vivo = false, venia = false, antes = 0, ultimo = 0, estaba = scrollY, media = 0, prisa = 0; /* velocidad del scroll en px por ms: media es la del último medio segundo; prisa, la de este momento, sin que una sola muesca de la rueda la dispare */

    /* Lleva un paso a su meta. y es dónde está en la pantalla: empieza en ini, debe acabar en fin y no pasa de sale sin estar completo.
       pronto = dónde va a estar en un instante, para no llegar tarde. Si en 80 ms ya se habría ido, se completa de una vez.
       A más de 3 px por ms (una pantalla en un tercio de segundo) no se alcanza a ver: se completa en cuanto asoma */
    const corre = (c, y, ini, fin, sale, dt, puede = true) => {
      const pronto = y - media * 110; c.meta = Math.max(c.meta, entre((ini - pronto) / (ini - fin)));
      if (y - prisa * (prisa > 3 ? 200 : 80) <= sale) { c.va = c.meta = 1; return; }
      if (!puede || c.va >= c.meta) return;
      const falta = 1 - c.va, d = c.meta - c.va, paso = dt * Math.max(1 / c.ms, pronto > fin ? falta * Math.min(media, prisa) / (pronto - fin) : falta * prisa / (y - sale));
      c.va = c.meta === 1 ? Math.min(1, c.va + paso) : d < .003 ? c.meta : c.va + Math.min(paso, d * (1 - Math.exp(-dt / 90)));
    };
    const pon = (p) => { rayas[p.i].style.transform = columna.matches ? `scaleY(${p.va})` : `scaleX(${p.va})`; };
    const vuelta = (ms) => {
      const dt = Math.min(50, Math.max(1, ms - antes)), vh = innerHeight, paso = scrollY - estaba, v = paso > 0 && (venia || paso < vh * .85) ? paso / dt : 0, cab = cabeza.offsetHeight, descansa = ms - ultimo > 150; antes = ms; estaba = scrollY; venia = paso > 0;
      media += (v - media) * (1 - Math.exp(-dt / 400)); prisa += (v - prisa) * (1 - Math.exp(-dt / 120));
      const q = logos.map(donde), iba = pasos.map((p) => p.va); let sigue = false;
      if (columna.matches) {
        const y = [...titulos.map((h) => donde(h).top), donde(anos[2]).bottom], seVe = (i) => q[i].bottom > cab && q[i].top < vh - q[i].height * .5;
        pasos.forEach((p, k) => {
          const { i } = p, ini = Math.min(vh * .8, vh - (q[i].bottom - y[i]) - 8), llega = ini - (y[i + 1] - y[i]);
          if (descansa && seVe(p.logo ? i : Math.min(i + 1, 2))) p.meta = 1;
          if (p.logo) corre(p, y[i], ini, vh * .36, cab + 12, dt, !k || pasos[k - 1].va > .9); else corre(p, y[i], ini, llega, llega - 80, dt, !descansa || pasos[k - 1].va > .35);
          if (p.va < p.meta) sigue = true;
        });
      } else {
        const y = q[0].bottom, sale = cab + q[0].height + 12, fin = Math.max(vh * .45, sale + 60);
        if (descansa && y < vh) reloj.meta = 1;
        corre(reloj, y, Math.max(vh * .94, fin + 120), fin, sale, dt); sigue = reloj.va < reloj.meta;
        pasos.forEach((p) => { p.va = Math.max(p.va, entre((reloj.va - p.de) / (p.a - p.de))); });
      }
      pasos.forEach((p, k) => {
        if (p.va === iba[k]) return; if (!p.logo) return pon(p);
        anos[p.i].classList.add('llego'); armados[p.i].pinta(p.va); if (p.va === 1) armados[p.i].fin();
      });
      if (pasos.every((p) => p.va === 1)) { removeEventListener('scroll', baja); removeEventListener('resize', baja); return; }
      if (sigue || ms - ultimo < 250) requestAnimationFrame(vuelta); else vivo = false;
    };
    /* Despierta unas pantallas antes, para saber a qué velocidad viene. Si estaba quieta, un brinco de una pantalla en un solo cuadro no es prisa: es un enlace o la tecla Av Pág, y ahí se queda a ver */
    const baja = () => {
      if (!vivo) antes = ultimo; ultimo = performance.now(); if (vivo) return;
      if (donde(linea).top > innerHeight * 3) { estaba = scrollY; return; }
      vivo = true; venia = false; media = prisa = 0; requestAnimationFrame(vuelta);
    };
    addEventListener('scroll', baja, { passive: true }); addEventListener('resize', baja); columna.addEventListener('change', () => pasos.forEach((p) => { if (!p.logo) pon(p); })); baja();
  };

  /* Los archivos se piden cinco pantallas antes: si alguien baja con mucha prisa, ya están listos. Si la línea ya se está viendo no se toca: se prepara cuando queda abajo. Si ya quedó arriba, se deja completa */
  const cerca = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return; cerca.disconnect();
    try {
      const textos = await Promise.all(imgs.map((i) => fetch(i.src).then((r) => (r.ok ? r.text() : Promise.reject()))));
      const sale = new IntersectionObserver(() => { const q = donde(linea); if (q.bottom < 0) sale.disconnect(); else if (q.top > innerHeight) { sale.disconnect(); empieza(textos); } }); sale.observe(linea);
    } catch { /* se quedan los logos completos */ }
  }, { rootMargin: '500% 0px' });
  cerca.observe(linea);
}
