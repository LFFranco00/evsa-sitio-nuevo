/* EVSA · lo que usan todas las páginas: menú, entradas, videos, diálogos y formulario */
export const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const entre = (x) => Math.min(1, Math.max(0, x));
/* Todo texto que ponga JavaScript va en los dos idiomas: t('Cerrar', 'Close') */
export const ingles = document.documentElement.lang.startsWith('en'), t = (es, en) => (ingles ? en : es);

/* ---------- Anclas ----------
   Mientras entran las fuentes y las secciones toman su alto, el lugar de un ancla cambia. Al terminar de cargar se acomoda una vez, si nadie ha movido la página, y desde ahí el scroll es suave. */
{
  const raiz = document.documentElement, gestos = ['wheel', 'touchstart', 'keydown', 'pointerdown']; let movio = false;
  const mueve = () => { movio = true; }; gestos.forEach((g) => addEventListener(g, mueve, { passive: true }));
  const cargada = document.readyState === 'complete' ? Promise.resolve() : new Promise((si) => addEventListener('load', si, { once: true }));
  const regreso = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
  Promise.all([cargada, document.fonts.ready]).then(() => requestAnimationFrame(() => {
    const d = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (d && !movio && !regreso) d.scrollIntoView({ behavior: 'instant' });
    barra.corre(); raiz.classList.add('cargada'); gestos.forEach((g) => removeEventListener(g, mueve));
  }));
}

/* ---------- Giros ----------
   Un giro es lo que alguien mueve de una vez: un empujón del trackpad con toda su inercia, un paso de la rueda, un dedo. Lo cuentan el encabezado, aquí abajo, y las animaciones que detienen el scroll (candado.js), cada quien por su lado. */
/* Con la rueda empieza otro si descansó o si volvió a empujar cuando ya se apagaba. cae: cuántos eventos seguidos lleva apagándose sola, que es la inercia del trackpad */
export const cuentaRueda = () => {
  let piso = 0, antes = 0, seApaga = false;
  const r = { cuando: -1e4, cae: 0, otro(e) {
    const a = Math.abs(e.deltaY), t = e.timeStamp || performance.now(); /* la hora en que se movió, no en la que se atiende: si la página se traba, un giro no cuenta como dos */
    const si = t - r.cuando > 180 || (seApaga && a > piso * 1.5 + 4);
    if (si) { r.cae = 0; seApaga = false; } else r.cae = a > antes ? 0 : a < antes ? r.cae + 1 : r.cae;
    seApaga ||= r.cae > 3; piso = seApaga ? Math.min(piso, a) : a; r.cuando = t; antes = a; return si;
  } };
  return r;
};
/* Safari en iPhone no avisa del dedo que cae mientras la página todavía va por inercia: la mueve sin touchstart. Se reconoce porque lo que ya se apagaba vuelve a acelerar.
   Se mide por tramos de 160 ms, porque ahí la posición llega a saltos, y nunca antes de medio segundo de haber soltado: contar de más se nota más que contar de menos.
   cauto (el encabezado): además tuvo que haberse apagado a menos de la mitad. Quien arrastra despacio y acelera sin soltar hace un solo giro; a cambio basta con 300 ms, porque dos empujones seguidos van más juntos. alta: la mayor velocidad; baja se mide desde ahí.
   dy: lo que avanzó en el sentido que importa · sordo: aquí no puede pasar (no es dedo, o el dedo sigue puesto) · baja: la menor velocidad desde que se soltó */
export const cuentaMudos = (cauto) => {
  let baja = 9, alta = 0, tramo = 0, junto = 0, solto = 0;
  return (dy, ms, sordo) => {
    if (sordo) { baja = 9; alta = 0; tramo = solto = ms; junto = 0; return false; }
    junto += Math.max(0, dy); if (ms - tramo < 160 || (dy <= 0 && ms - tramo < 400)) return false;
    const v = junto / (ms - tramo); tramo = ms; junto = 0;
    if (v > baja * 1.8 + .2 && ms - solto > (cauto ? 300 : 500) && (!cauto || baja < alta / 2)) { baja = 9; alta = v; solto = ms; return true; }
    if (cauto && v > alta) alta = baja = v; else baja = Math.min(baja, v); return false;
  };
};
export const TECLAS = /^( |Page(Down|Up)|Arrow(Down|Up))$/; /* las que mueven la página */

/* ---------- Encabezado al bajar ----------
   Lo que hace la barra mientras se baja vive aparte, en cabeza.js y cabeza.css, para cambiarlo por otro sin tocar nada más. Sin esos dos archivos la barra se queda quieta y todo lo demás funciona.
   Esto es lo único que el resto del sitio sabe de él. cabeza.js lo llena con Object.assign; lo que no use se queda así.
   - corre(px): el scroll se movió solo (un ancla, un ajuste de candado.js). No cuenta como que alguien subió o bajó. Sin px: empezar a contar desde aquí.
   - abre(ya): mostrar la barra completa; con ya, de golpe.   - fija(quien, si, ya): que se quede completa mientras alguien la usa (menú, foco).
   - tope(escena, si): una escena fija llegó a su lugar bajo la barra, o se fue. */
export const barra = {
  corre() {}, abre() {}, fija() {}, tope() {},
};

/* ---------- Menú de teléfono y iPad ----------
   La forma y los tiempos están en base.css. Aquí: medir el botón de donde sale, dejar quieto lo de atrás, el foco y los enlaces.
   Mientras está abierto, <html> lleva la clase .con-menu: lo que escuche el scroll puede preguntar por ella.
   En computadora el mismo botón solo se ve con la barra recogida y abre la barra, donde están los enlaces. */
{
  const b = $('.cabeza__abrir'), m = $('#menu'), raiz = document.documentElement;
  if (b && m) {
    const zona = $('.menu__pieza', m), dentro = $('.menu__dentro', m), logo = $('.cabeza__logo img'), tinte = $('meta[name=theme-color]'), abierto = () => m.classList.contains('abierto'), ancha = matchMedia('(min-width: 1101px)');
    const detras = $$('.saltar, main, .pie, .cabeza__fila > .cabeza__logo, .cabeza__acciones > :not(.cabeza__abrir)').filter((e) => !m.contains(e));
    $$('.menu__paginas a', m).forEach((a, i) => a.style.setProperty('--i', i));

    /* El empaque se pide hasta que hace falta y se para cuando ya llegó */
    const piezas = {}; let toca;
    const pide = (n) => { if (!piezas[n]) { const i = new Image(); i.alt = ''; i.src = `/evsa-sitio-nuevo/img/menu/${n}.webp`; zona.append(i); piezas[n] = i; } return piezas[n]; };
    const para = (n) => { toca = n; const i = pide(n); i.decode().catch(() => {}).then(() => { if (toca === n) for (const x of Object.values(piezas)) x.classList.toggle('activa', x === i); }); };

    const mide = () => { const r = b.getBoundingClientRect(); m.style.cssText = `--b-arr:${r.top}px;--b-der:${m.clientWidth - r.right}px;--b-aba:${m.clientHeight - r.bottom}px;--b-izq:${r.left}px;--b-logo:${logo.offsetWidth}px`; }; /* los dos logos miden lo mismo: la película solo cambia el color */
    const pon = (a, ya) => {
      if (a === abierto()) return;
      if (ya || (a && getComputedStyle(m).visibility === 'hidden')) m.classList.add('ya'); /* sin transición: para medir antes de abrir, o para cerrar de golpe */
      mide(); if (!a) m.classList.remove('abierto'); m.offsetWidth; m.classList.remove('ya'); barra.fija('menu', a);
      if (!a) { b.style.setProperty('--tarda', '240ms'); setTimeout(() => b.style.removeProperty('--tarda'), 500); } /* sus rayas dejan de ser blancas cuando la película ya se fue */
      if (a) { zona.style.setProperty('--e', '300ms'); setTimeout(() => zona.style.removeProperty('--e'), 600); } /* al abrir, el empaque espera a los primeros nombres */
      const hueco = innerWidth - raiz.clientWidth; document.body.style.paddingRight = a && hueco ? hueco + 'px' : ''; /* con barra de scroll visible, quitarla no recorre la página */
      m.classList.toggle('abierto', a); raiz.classList.toggle('con-menu', a); b.setAttribute('aria-expanded', a); detras.forEach((e) => { e.inert = a; });
      tinte.content = a ? '#1A1948' : '#FFFFFF';
      if (a) { dentro.scrollTop = 0; $$('.va', m).forEach((x) => x.classList.remove('va')); para(zona.dataset.pieza); }
    };
    const alcanza = () => { b.tabIndex = ancha.matches ? -1 : 0; }; alcanza(); ancha.addEventListener('change', alcanza); /* con el teclado la barra se abre sola y el botón se esconde */
    b.onclick = () => {
      if (ancha.matches) { barra.abre(); ($('[aria-current]', m) || $('.menu__paginas a', m)).focus({ preventScroll: true }); return; }
      const a = !abierto(); pon(a); if (a) ($('[aria-current]', m) || $('.menu__paginas a', m)).focus({ preventScroll: true }); else b.focus({ preventScroll: true });
    };
    for (const q of ['pointerdown', 'focus']) b.addEventListener(q, () => { if (!ancha.matches) pide(zona.dataset.pieza); });
    m.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') para(e.target.closest('[data-pieza]')?.dataset.pieza || zona.dataset.pieza); });

    addEventListener('keydown', (e) => {
      if (!abierto()) return;
      if (e.key === 'Escape') { pon(false); b.focus({ preventScroll: true }); }
      if (e.key === 'Tab') { const primero = $$('a', m).find((x) => x.checkVisibility()), orilla = e.shiftKey ? primero : b; if (document.activeElement === orilla) { e.preventDefault(); (e.shiftKey ? b : primero).focus({ preventScroll: true }); } }
    });
    /* El dedo sobre el menú no arrastra la página de atrás. Si los nombres no caben, solo se mueven ellos */
    m.addEventListener('touchmove', (e) => { if (dentro.scrollHeight <= dentro.clientHeight || !dentro.contains(e.target)) e.preventDefault(); e.stopPropagation(); }, { passive: false });
    m.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });

    /* A otra página: el menú se queda puesto hasta que la nueva se pinta. A una parte de esta: la página se acomoda atrás y el menú se abre sobre su lugar */
    m.addEventListener('click', (e) => {
      const a = e.target.closest('a'); if (!abierto() || !a || a.protocol === 'mailto:' || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (a.origin + a.pathname !== location.origin + location.pathname) { if (a.closest('.menu__paginas')) a.classList.add('va'); return; }
      e.preventDefault(); const d = a.hash && $(a.hash); pon(false);
      if (a.hash !== location.hash) history.pushState(null, '', a.href);
      if (d) { d.scrollIntoView({ behavior: 'instant' }); d.tabIndex = -1; d.focus({ preventScroll: true }); d.addEventListener('blur', () => d.removeAttribute('tabindex'), { once: true }); } else { scrollTo({ top: 0, behavior: 'instant' }); b.focus({ preventScroll: true }); }
      barra.corre(); /* es una llegada: la barra se queda abierta */
    });
    addEventListener('pagehide', () => pon(false, true)); /* al regresar con "atrás" la página vuelve sin el menú encima */
    addEventListener('resize', () => { if (abierto() && ancha.matches) pon(false, true); });
  }
}

/* ---------- Preguntas: en teléfono y iPad de pie se ve la lista y cada respuesta se abre al tocarla ----------
   Sirve para cualquier <dl class="pregs">. En pantallas anchas siguen abiertas. La forma está en base.css */
{
  const grupos = $$('.pregs > div').map((d, i) => ({ d, titulo: $('dt h3', d) || $('dt', d), r: $('dd', d), i })).filter((x) => x.titulo && x.r), angosta = matchMedia('(max-width: 900px)');
  if (grupos.length) {
    const abre = (x, a) => { x.b?.setAttribute('aria-expanded', a); if (a) x.r.removeAttribute('hidden'); else x.r.setAttribute('hidden', 'until-found'); };
    const pedida = () => { const e = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))), x = e && grupos.find((g) => g.d === e || g.d.contains(e)); if (x?.b) abre(x, true); };
    const arma = () => {
      for (const x of grupos) {
        if (angosta.matches && !x.b) {
          x.r.id ||= 'respuesta-' + x.i; const b = x.b = document.createElement('button'), s = document.createElement('span');
          b.type = 'button'; b.className = 'pregs__abre'; b.setAttribute('aria-controls', x.r.id); s.append(...x.titulo.childNodes); b.append(s, document.createElement('i')); x.titulo.append(b);
          b.onclick = () => abre(x, b.getAttribute('aria-expanded') !== 'true'); x.r.addEventListener('beforematch', () => abre(x, true)); abre(x, false);
        } else if (!angosta.matches && x.b) { x.titulo.replaceChildren(...x.b.firstChild.childNodes); x.b = null; x.r.removeAttribute('hidden'); }
      }
      $$('.pregs').forEach((l) => l.classList.toggle('pregs--lista', angosta.matches)); pedida();
    };
    arma(); angosta.addEventListener('change', arma); addEventListener('hashchange', pedida);
    addEventListener('click', (e) => { const a = e.target.closest?.('a[href*="#"]'); if (a && a.hash === location.hash && a.pathname === location.pathname) pedida(); }); /* el mismo enlace otra vez: la dirección no cambia */
  }
}

/* ---------- Índice de guías, Preguntas y aviso ----------
   En computadora es la lista junto al texto, y marca en qué parte va. En teléfono y iPad de pie se queda en su lugar, arriba: un botón que la abre, o la fila de temas de Preguntas;
   mientras se lee, en qué parte va lo dice la cinta de la orilla (indice.js), que solo se baja en esas pantallas */
{
  const n = $('.articulo > .indice');
  if (n) {
    const enlaces = $$('a', n), partes = enlaces.map((a) => document.getElementById(a.hash.slice(1))), angosta = matchMedia('(max-width: 900px)'); let aqui = -2, pide, cinta = false;
    if (n.matches('.indice--temas')) { const fila = document.createElement('div'); fila.className = 'indice__fila'; fila.append(...enlaces); n.append(fila); }
    else {
      const lista = document.createElement('div'); lista.className = 'indice__lista'; lista.id = 'indice-lista'; lista.hidden = true;
      n.insertAdjacentHTML('beforeend', '<button class="indice__abre" type="button" aria-expanded="false" aria-controls="indice-lista"><span></span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8l5 5 5-5"/></svg></button>');
      const b = $('.indice__abre', n), pon = (a) => { b.setAttribute('aria-expanded', a); lista.hidden = !a; }; $('span', b).textContent = $('p', n).textContent; n.append(lista);
      const arma = () => { pon(false); if (angosta.matches) lista.append(...enlaces); else b.before(...enlaces); }; arma(); angosta.addEventListener('change', arma);
      b.onclick = () => pon(lista.hidden); lista.addEventListener('click', (e) => { if (e.target.closest('a')) pon(false); });
      n.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lista.hidden) { pon(false); b.focus(); } });
    }
    const pega = () => { if (!angosta.matches || cinta) return; cinta = true; import('./indice.js').then((m) => m.indice(enlaces)); }; pega(); angosta.addEventListener('change', pega);
    const mira = () => {
      pide = 0; const linea = innerHeight * .4; const y = partes.map((e) => (e ? e.getBoundingClientRect().top : Infinity)); let k = y.findLastIndex((q) => q < linea); while (k > 0 && y[k - 1] > 80) k--; /* una parte tan corta que su título sigue a la vista: todavía es ella */
      if (k !== aqui) { aqui = k; enlaces.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }
    };
    mira(); for (const g of ['scroll', 'resize']) addEventListener(g, () => { pide ||= requestAnimationFrame(mira); }, { passive: true });
  }
}

/* ---------- Clips: corren solo a la vista y siempre se pueden pausar ----------
   <div class="clip" data-clip><video muted loop playsinline preload="none" poster="…" src="…" aria-label="…"></video></div> */
const vigia = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: a }) => {
  v._aVista = a; if (a && !quieto && !v._pausado) v.play().catch(() => {}); else v.pause();
}), { threshold: .35 });
$$('[data-clip]').forEach((c) => {
  const v = $('video', c), b = document.createElement('button'); b.type = 'button'; b.className = 'clip__pausa';
  b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path class="p1" d="M7 5v10M13 5v10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path class="p2" d="M6 4v12l10-6z" fill="currentColor"/></svg>';
  const di = () => { c.classList.toggle('quieto', !!v._pausado); b.setAttribute('aria-label', v._pausado ? t('Reproducir video', 'Play video') : t('Pausar video', 'Pause video')); };
  v._pausado = quieto; di();
  b.onclick = () => { v._pausado = !v._pausado; v._pausado ? v.pause() : v.play().catch(() => {}); di(); };
  c.append(b); vigia.observe(v);
});
$$('video[data-auto]').forEach((v) => vigia.observe(v));

/* ---------- Visor: cualquier botón con data-visor="nombre-del-video" data-pie="qué se ve" ---------- */
let visor;
export function verVideo(nombre, pie) {
  if (!visor) {
    document.body.insertAdjacentHTML('beforeend', `<dialog class="visor" aria-label="${t('Video de la planta', 'Plant video')}"><div class="clip"><video muted loop playsinline controls preload="none"></video></div><div class="visor__pie"><p></p><button class="cerrar" type="button" data-cerrar aria-label="${t('Cerrar', 'Close')}"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 4l12 12M16 4L4 16"/></svg></button></div></dialog>`);
    visor = $('dialog.visor'); prepararDialogo(visor);
  }
  const v = $('video', visor); v.poster = `/evsa-sitio-nuevo/img/poster/${nombre}.webp`; v.src = `/evsa-sitio-nuevo/video/${nombre}.mp4`; $('.visor__pie p', visor).textContent = pie; visor.showModal(); if (!quieto) v.play().catch(() => {});
}
function prepararDialogo(d) {
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-cerrar]')) d.close(); });
  d.addEventListener('close', () => $('video', d)?.pause());
}
$$('dialog').forEach(prepararDialogo);
$$('[data-visor]').forEach((b) => { b.onclick = () => verVideo(b.dataset.visor, b.dataset.pie); });

/* ---------- Respuestas rápidas: si la página trae el diálogo se abre aquí; si no, el enlace lleva a /preguntas-frecuentes ---------- */
{
  const d = $('#respuestas');
  if (d) {
    const abrir = (id) => { $$('.pedida', d).forEach((x) => x.classList.remove('pedida')); const r = id ? $('#' + id) : null; r?.classList.add('pedida'); d.showModal(); r ? r.scrollIntoView({ block: 'nearest', behavior: 'instant' }) : d.scrollTo(0, 0); };
    $$('[data-respuestas]').forEach((b) => { b.onclick = (e) => { e.preventDefault(); abrir(b.dataset.respuestas); }; });
  }
}

/* ---------- Video de YouTube: no se pide nada a YouTube hasta que alguien lo toca. Sin JavaScript, el enlace lo abre allá ---------- */
$$('[data-youtube]').forEach((a) => { a.onclick = (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault(); const f = document.createElement('iframe'), c = a.parentElement;
  Object.assign(f, { src: `https://www.youtube-nocookie.com/embed/${a.dataset.youtube}?autoplay=1&rel=0&playsinline=1`, title: a.dataset.titulo, allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', referrerPolicy: 'strict-origin-when-cross-origin', allowFullscreen: true });
  c.replaceChildren(f); f.focus();
}; });

/* ---------- Mapa: solo se pide a Google cuando está por verse. En pantallas angostas el pin va al centro ---------- */
{
  const m = $('#mapa');
  if (m) {
    const o = new IntersectionObserver((e) => { if (!e[0].isIntersecting) return; o.disconnect(); m.src = innerWidth <= 900 ? m.dataset.src.replace(/&ll=[^&]+/, '') : m.dataset.src; }, { rootMargin: '600px 0px' });
    o.observe(m.parentElement);
  }
}

/* ---------- Formulario de contacto ---------- */
{
  const f = $('#forma');
  if (f) {
    const inicio = Date.now(), aviso = $('.aviso', f), boton = $('[type=submit]', f), enLinea = !/^(localhost|lffranco00\.github\.io|127\.|\[::1\])/.test(location.hostname);
    /* En teléfono son dos pasos: primero el proyecto y luego los datos (base.css decide qué se ve). No se envía nada hasta el final */
    const telefono = matchMedia('(max-width: 600px)'), ficha = f.closest('.ficha');
    const ve = (n) => {
      f.dataset.paso = n; $$('.avance li', f).forEach((x, i) => (i === n - 1 ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current')));
      $(n === 2 ? '.forma__paso--datos' : '.forma__paso--proyecto', f).focus({ preventScroll: true }); ficha.scrollIntoView();
    };
    /* Lo mismo que pide el servidor, dicho junto a cada campo. El primero que falta recibe el cursor */
    const falta = (c) => {
      const v = c.value.trim(), n = c.labels[0].textContent.trim().replace(/^./, (x) => x.toLowerCase());
      if (c.required && !v) return c.name === 'proyecto' ? t('Díganos qué producto es, cuántas piezas y para cuándo.', 'Tell us what the product is, how many units and by when.') : t(`Escriba su ${n}.`, `Enter your ${n}.`);
      return c.type === 'email' && v && !(c.checkValidity() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) ? t('Escriba el correo completo, como nombre@empresa.com.', 'Enter the full email address, like name@company.com.') : '';
    };
    const marca = (c) => {
      const m = falta(c), id = c.id + '-error'; $('#' + id)?.remove();
      if (m) { c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', id); c.insertAdjacentHTML('afterend', `<p class="campo__error" id="${id}"></p>`); c.nextElementSibling.textContent = m; }
      else { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); }
      return m;
    };
    const revisa = (campos) => {
      const malo = campos.filter(marca)[0]; if (!malo) return true;
      if (!malo.checkVisibility()) ve(malo.closest('.forma__paso--datos') ? 2 : 1);
      malo.focus(); return false;
    };
    const sigue = () => { if (revisa($$('.forma__paso--proyecto [required]', f))) ve(2); };
    $('.siguiente', f).onclick = sigue; $('.atras', f).onclick = () => ve(1);
    f.addEventListener('input', (e) => { if (e.target.matches('[aria-invalid]') && !falta(e.target)) marca(e.target); });
    f.addEventListener('change', (e) => { if (e.target.type === 'email' && e.target.value.trim()) marca(e.target); });
    /* En pantallas táctiles, la tecla "siguiente" pasa al campo que sigue en vez de enviar a medias */
    f.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.isComposing || !e.target.matches('input') || !matchMedia('(pointer: coarse)').matches) return;
      const cs = $$('.forma__paso :is(input, textarea)', f).filter((c) => c.checkVisibility()), s = cs[cs.indexOf(e.target) + 1]; if (s) { e.preventDefault(); s.focus(); }
    });
    /* La verificación de Cloudflare se pide hasta que alguien empieza a escribir; en teléfono, al llegar al paso donde se ve */
    if (enLinea) f.addEventListener('focusin', function pide() {
      if (telefono.matches && f.dataset.paso !== '2') return; f.removeEventListener('focusin', pide);
      $('.seguro', f).innerHTML = '<div class="cf-turnstile" data-sitekey="0x4AAAAAAC1A9ObASZstKD8w" data-theme="dark"></div>';
      const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'; s.async = true; document.head.append(s);
    });
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (telefono.matches && f.dataset.paso !== '2') return sigue();
      if (!revisa([...f.elements].filter((c) => c.required))) return;
      const d = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, String(v).trim()])); d._loadedAt = inicio;
      boton.disabled = true; aviso.textContent = t('Enviando…', 'Sending…');
      try {
        const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
        if (!r.ok) throw r;
        f.outerHTML = `<p class="enviado entrada" tabindex="-1" id="enviado" role="status">${t('Recibimos su mensaje. Le respondemos en menos de 48 horas hábiles.', 'We got your message. We reply within two business days.')}</p>`; $('#enviado').focus();
      } catch {
        boton.disabled = false; window.turnstile?.reset();
        aviso.innerHTML = t('Esta es una versión de prueba: el formulario todavía no envía mensajes. Puede escribirnos a', 'This is a preview: the form does not send messages yet. You can email us at') + ' <a href="mailto:mfranco@evsamexico.com">mfranco@evsamexico.com</a>.';
      }
    };
  }
}

/* ---------- Orilla de abajo en iPhone y iPad ----------
   Desde iOS 26, Safari pinta detrás de su barra el color de lo que esté fijo y toque la orilla, y se queda con él: la portada dejaba una franja
   gris sobre las secciones azules. Este testigo invisible siempre dice el color de la sección que está detrás de la barra. */
if (CSS.supports('-webkit-touch-callout', 'none') && $('main')) {
  const orilla = document.body.appendChild(document.createElement('i')); orilla.className = 'orilla';
  const fondo = (e) => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c !== 'transparent' && c !== 'rgba(0, 0, 0, 0)') return c; } return ''; };
  /* Si hay dos a la vez, cuenta la última: en la portada, la sección azul tapa a la que se queda quieta */
  const todas = $$('main > *, main section, .pie'), ahi = new Set(); let antes;
  const mira = new IntersectionObserver((es) => { for (const x of es) ahi[x.isIntersecting ? 'add' : 'delete'](x.target); const e = todas.filter((x) => ahi.has(x)).at(-1); if (e && e !== antes) { antes = e; orilla.style.setProperty('--orilla', fondo(e)); orilla.classList.toggle('par'); } }, { rootMargin: '-99.5% 0px 0px 0px' });
  todas.forEach((e) => mira.observe(e));
}

/* ---------- Lo que aparece al bajar ----------
   El HTML no lleva marcas: aquí se reparte cada pieza según lo que es (los gestos se explican en base.css). Reglas:
   - Solo se esconde lo que está debajo de la pantalla cuando carga la página. Lo que ya se ve no se toca.
   - Lo que queda arriba de la pantalla (un ancla, la tecla Fin, buscar en la página) se muestra sin animar.
   - Si el scroll descansa o cambia el alto de la página, todo lo que está en pantalla se muestra, aunque no haya llegado a su línea.
   - Al terminar no queda nada puesto: ni clases, ni estilos, ni capas. */
const cuerpo = $('main'), pie = $('.pie');
if (!quieto && cuerpo) {
  const raiz = getComputedStyle(document.documentElement), ficha = (n) => raiz.getPropertyValue(n).trim(), ms = (n) => parseFloat(ficha(n));
  const curva = ficha('--c-entrada'), viaje = ficha('--viaje'), escalon = ms('--escalon'), r3 = ficha('--r-3');
  const GESTOS = {
    sube: { dura: 650, cuadros: [{ opacity: 0, transform: 'translateY(1em)', clipPath: 'inset(-.2em -1em 1em)' }, { opacity: 1, offset: .4 }, { transform: 'none', clipPath: 'inset(-.2em -1em -.3em)' }] },
    traza: { dura: 600, cuadros: [{ clipPath: 'inset(-1px 100% -1px 0)' }, { clipPath: 'inset(-1px -18% -1px 0)' }] }, /* sigue de largo: así el final del renglón no llega arrastrándose */
    /* estos dos terminan en la orilla propia de cada pieza: --orilla se cambia por su radio al mover */
    abre: { dura: 800, cuadros: [{ opacity: 0, clipPath: `inset(7% 12% round ${r3})` }, { opacity: 1, offset: .5 }, { clipPath: 'inset(0 round --orilla)' }] },
    asienta: { dura: ms('--d-4'), cuadros: [{ opacity: 0, clipPath: `inset(16px round ${r3})` }, { opacity: 1, offset: .4 }, { clipPath: 'inset(0 round --orilla)' }] },
    llega: { dura: ms('--d-3'), cuadros: [{ opacity: 0, transform: `translateY(${viaje})` }, { opacity: 1, transform: 'none' }] },
  };
  /* Se reparte en este orden. Quien ya está dentro de una pieza repartida no se mueve aparte */
  const REPARTO = [
    ['llega', '.pastilla, .hoja, .revisa > div, .clientes li, .mangas__formatos li, .blister__tipos > li, .pieza, .donde'],
    ['asienta', '.corta, .norte, div.suelto, .ficha, .cal-regula, .nave__placa, .nos-equipo__placa, .multi__muestras, .plano__hoja, .via--fin'],
    ['traza', 'dl > div, tbody tr, .guias li, .casos > *, .etapas > li, .lista-tec > li, .linea > li, .nos-tiempo > li, .repack__cambios > li, .via ol'],
    ['abre', '.clip, figure img, figure > div, .mangas__foto img, .suelto__foto img, .multi__foto img, .almacen__foto, .vista--arte, .nave__vista'],
    ['sube', 'h2, h3, .nos-grande, .ligera__frase, .etiq__cifra'],
    ['llega', '.texto li, .fuentes, section p:not(.texto p), figcaption, address, .acciones, .parada__texto > .enlace, section .boton, .entra'],
  ];
  if (matchMedia('(max-width: 600px)').matches) REPARTO.unshift(['llega', '.desliza, .texto .tabla:not(.tabla--par)']); /* en teléfono son tarjetas que se deslizan: entran juntas */
  const FUERA = '#portada, dialog, .solo-lector, .migas, .indice, .salto, .ruta, .alcance__vista';
  for (const [gesto, donde] of REPARTO) for (const e of $$(donde, cuerpo)) if (!e.closest('[data-gesto], ' + FUERA) && !$('[data-gesto]', e) && getComputedStyle(e).clipPath === 'none') e.dataset.gesto = gesto; /* un recorte propio es un texto solo para lector */

  const faltan = new Set(), limpia = (e) => { faltan.delete(e); e.classList.remove('espera'); };
  const mueve = (e, delay) => {
    const { dura: duration, cuadros: base } = GESTOS[e.dataset.gesto], orilla = getComputedStyle(e).borderRadius || '0px';
    const cuadros = base.map((c) => (c.clipPath ? { ...c, clipPath: c.clipPath.replace('--orilla', orilla) } : c)), o = { duration, delay, easing: curva, fill: 'backwards' }; limpia(e); e.animate(cuadros, o);
    if (e.matches('.clip')) $$('img, video', e).forEach((x) => x.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], o));
  };
  /* Las piezas de un mismo grupo entran una tras otra, en su orden aunque lleguen en dos tandas. Ninguna espera más de 300 ms */
  const turno = new WeakMap();
  const entran = (es) => { const ahora = performance.now(); es.forEach((e) => {
    const p = e.parentElement, van = es.filter((x) => x.parentElement === p).length, a = Math.min(ahora + 300, Math.max(ahora, (turno.get(p) ?? -1e4) + Math.min(escalon, 300 / van)));
    turno.set(p, a); mueve(e, a - ahora); }); };

  const vistos = new WeakSet(), fin = cuerpo.appendChild(document.createElement('i')); fin.className = 'fin';
  const mira = (linea) => new IntersectionObserver((es, o) => entran(es.filter(({ target: e, isIntersecting: a, boundingClientRect: q }) => {
    if (!vistos.has(e)) { vistos.add(e); if (q.top < innerHeight) o.unobserve(e); else { e.classList.add('espera'); faltan.add(e); } return false; }
    if (!a) return false; o.unobserve(e); if (q.bottom > 0) return true; limpia(e);
  }).map((x) => x.target)), { rootMargin: `99999px 0px -${linea}% 0px` });
  const pronto = mira(7), fotos = mira(15); $$('[data-gesto]', cuerpo).forEach((e) => (e.dataset.gesto === 'abre' ? fotos : pronto).observe(e));

  /* Pie: sus columnas entran cuando el contenido lo empieza a descubrir, no cuando "está en pantalla", porque espera debajo */
  const columnas = pie ? [...$$('.pie__cuerpo > *', pie), ...$$('.pie__legal', pie)] : []; let listo = false;
  if (pie) {
    columnas.forEach((e) => { e.dataset.gesto = e.matches('.pie__legal') ? 'traza' : 'llega'; });
    new IntersectionObserver(([{ isIntersecting: a }]) => pie.classList.toggle('debajo', a), { rootMargin: '0px 0px 100% 0px' }).observe(fin);
    const o = new IntersectionObserver(([{ isIntersecting: a, boundingClientRect: q }]) => {
      if (!listo) { listo = true; if (q.top < innerHeight) return o.disconnect(); columnas.forEach((e) => { e.classList.add('espera'); faltan.add(e); }); return; }
      if (a) { o.disconnect(); entran(columnas.filter((e) => faltan.has(e))); }
    }, { rootMargin: '99999px 0px -12% 0px' }); o.observe(fin);
    /* Con Tab, un enlace del pie ya "está en pantalla" aunque lo tape el contenido: la página baja hasta descubrirlo */
    pie.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible') && getComputedStyle(cuerpo).zIndex === '1') requestAnimationFrame(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); });
  }
  const descansa = () => entran([...faltan].filter((e) => (columnas.includes(e) ? fin : e).getBoundingClientRect().top < innerHeight - 1)); let reposo;
  const espera = () => { clearTimeout(reposo); reposo = setTimeout(descansa, 160); };
  addEventListener('scroll', espera, { passive: true }); addEventListener('resize', espera); new ResizeObserver(espera).observe(cuerpo); /* también sin scroll: llega la letra o se cierra un renglón y lo de abajo sube */
  document.addEventListener('focusin', (e) => { const p = e.target.closest('.espera'); if (p) limpia(p); });
}

/* ---------- Si después una página no abre, sw.js muestra /500 en lugar del aviso del navegador. Solo en el sitio publicado ---------- */
if (location.hostname.endsWith('evsamexico.com')) navigator.serviceWorker?.register('/sw.js').catch(() => {});
