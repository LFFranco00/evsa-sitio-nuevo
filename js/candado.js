/* EVSA · candado: una pantalla que se queda fija hasta que su animación termina de verse.

   No frena el scroll ni le quita eventos a nadie: la escena va con position: sticky y su sección crece por debajo (min-height) para
   que siempre sobre recorrido. Por eso sirve igual con rueda, trackpad, dedo, teclado o la barra, y no tiembla. El scroll dice hasta dónde
   va la animación (de 0 a 1) y ella llega a su paso. Al terminar, la sección se recorta justo donde va el scroll y la página sigue sola.
   El recorrido que sobró se descuenta después, cuando ya nadie mueve nada: en pantalla no cambia un pixel.

   Solo la primera vez y solo al bajar. Cede con enlaces a un ancla, Tab, Inicio, Fin y buscar en la página.
   La sección no lleva padding y la escena mide lo que se ve bajo el encabezado. Si su contenido no cabe, no se fija: corre sola. */
import { entre } from './base.js';

const todos = [], base = () => Math.max(4000, innerHeight * 4), sobrante = () => Math.max(base(), vel * 300);
let vivo = false, ms0 = 0, y0 = scrollY, vel = 0, movido = 0; /* vel: pixeles por milisegundo */
let gente = false; /* alguien movió el mouse, tocó o usó el teclado. Si no (buscadores, revisores), la página no se alarga */
const llega = () => { if (gente) return; gente = true; const dy = scrollY - y0; y0 = scrollY; for (const c of todos) c.paso(dy, 16, performance.now()); pide(); }; /* de inmediato: el primer giro de la rueda ya movió la página */
for (const n of ['pointermove', 'pointerdown', 'touchstart', 'keydown']) addEventListener(n, llega, { passive: true, capture: true });
let dedo = false, toque = false, barra = false, hasta = 0; /* hasta cuándo lo que se mueva es de la mano de alguien */
let viene = 0, antes = 0, cae = 0; /* pixeles de rueda que faltan por llegar; y si la rueda se está apagando sola, que es la inercia del trackpad */
const conMenu = () => document.documentElement.classList.contains('con-menu'); /* con el menú abierto no se arma, ni avanza, ni mueve nada */
/* Chrome acomoda el scroll por su cuenta cuando algo cambia de largo arriba y Safari no: mientras hay un candado puesto se hace a mano, igual en los dos */
let tenso = 0; const ancla = (ms) => { if (todos.some((c) => c.tenso())) tenso = ms; document.documentElement.style.overflowAnchor = tenso && ms - tenso < 300 ? 'none' : ''; };
/* salto: se llegó por un enlace, el teclado o el buscador, y nada se arma hasta el siguiente gesto. Al recargar o regresar se espera a que el navegador vuelva a su lugar */
const nueva = (performance.getEntriesByType('navigation')[0]?.type || 'navigate') === 'navigate'; let salto = !!location.hash || !nueva;
if (!nueva && !location.hash) addEventListener('load', () => setTimeout(() => { if (scrollY < 2) { salto = false; pide(); } }, 200));

/* listo: si aún no baja la imagen de ese punto, la animación espera (hasta 4 s en total)
   tramo: cuántas veces su alto hay que bajar para verla sin prisa · tiempos: [[hasta, segundos], …], lo más rápido que corre
   lleno y pausa: desde qué punto ya se ve todo y cuántos ms se queda así · vuelve: al subir se regresa (portada); si no, queda terminada */
export function candado({ seccion, escena, tramo, tiempos, lleno = 1, pausa = 0, vuelve = false, listo, pinta, alArmar, alSoltar }) {
  let estado = 'lejos', p = 0, dibujado = -1, desde = 0, sobra = false, sola = false, fija = false, tardo = 0, pie = 0; /* pie: lo que se descubre abajo cuando el celular esconde su barra */
  const paso = (x) => { let a = 0; for (const [b, s] of tiempos) { if (x < b) return (b - a) / s; a = b; } return 1; };
  /* d: cuánto se ha bajado desde que la escena se fijó · P: cuánto puede durar fija · L: cuánto pide la animación */
  const mide = () => { const q = seccion.getBoundingClientRect(), alto = escena.offsetHeight, cabeza = parseFloat(getComputedStyle(escena).top) || 0;
    return { d: cabeza - q.top, P: q.height - alto, L: tramo * alto, hueco: Math.max(0, innerHeight - cabeza - alto), cabe: cabeza + alto <= innerHeight + 12 }; }; /* 12 px de aire que se pueden perder abajo */
  const largo = (x) => { seccion.style.minHeight = x ? escena.offsetHeight + x + 'px' : ''; };
  /* Regresa la sección a su largo normal sin que se mueva lo que se ve */
  const recorta = (m, d = m.d - (m.P - (vuelve ? m.L : 0) - pie)) => { const y = scrollY; largo((vuelve ? m.L : 0) + pie); sobra = false; if (m.d > 0) lleva(Math.max(0, d) - m.d, y); }; /* y se lee antes: al acortarse la página el navegador mueve el scroll */
  const dibuja = () => { if (p !== dibujado) pinta(dibujado = p); };

  const c = {
    paso(dy, dt, ms) {
      let m = mide();
      if (estado === 'lejos') {
        if (gente && !salto && m.cabe && m.d - (ms < hasta ? Math.max(0, dy) : 0) <= (vuelve ? m.L / 2 : 1) && m.d > -2.5 * innerHeight && (vuelve || p === 0 || m.d < -innerHeight)) { /* si ya pasó, sigue completa hasta que sale de la pantalla */
          estado = 'armado'; largo(m.L + sobrante()); m = mide(); alArmar?.();
        } else if (!vuelve && !sola && (m.cabe ? salto && Math.abs(m.d) < 130 && ms - movido > 120 : m.d > -.15 * innerHeight && m.d < innerHeight)) { sola = true; alArmar?.(); } /* si no cabe, empieza cuando ya se ve casi toda */
      }
      if (estado === 'armado' && m.d <= 0 && m.P > m.L + base() + 1 && ms - movido > 140) { largo(m.L + base()); m = mide(); } /* se regresó sin terminar */
      if (estado === 'armado' && m.d > m.P - viene - sobrante() / 2) {
        if (m.d <= m.P || ms < hasta) largo(m.d + viene + sobrante()); /* aunque alguien la rebase de un jalón, la escena lo alcanza */
        else c.cede();
        m = mide();
      }
      /* Al subir responde de inmediato: lo que se bajó de más no se tiene que desandar */
      if (dy < -1 && m.d > 0 && m.d <= m.P && (dedo || ms < hasta)) { /* solo si lo mueve alguien: tocar la hora en el iPhone sube sin interrupción */
        if (estado === 'armado' && m.d > p * m.L + 4) { lleva(p * m.L - m.d); m = mide(); }
        else if (sobra && m.P - pie - m.d > 4) { recorta(m); m = mide(); }
      }
      const meta = estado === 'armado' ? entre(m.d / m.L) : vuelve ? entre(1 - (m.P - pie - m.d) / m.L) : estado === 'visto' || sola || m.d > 1 ? 1 : m.d < -innerHeight ? 0 : p;
      let v = (meta - p) * (1 - Math.exp(-dt / 75)); if (v > 0 && (estado === 'armado' || sola)) { v = Math.min(v, paso(p) * dt / 1000); if (tardo < 4000 && listo && !listo(p + v)) { tardo += dt; v = 0; } }
      p = Math.abs(meta - p) < .002 || (estado === 'lejos' && !vuelve && !sola) ? meta : p + v; dibuja(); fija = estado !== 'lejos' && m.d > -2 && m.d <= m.P + 2;

      if (p < lleno) desde = 0; else desde ||= ms;
      if (sola && p === 1) { sola = false; estado = 'visto'; alSoltar?.(); }
      /* Se suelta cuando ya se vio. Si el scroll va solo, por inercia, espera a que baje para que la página no salga disparada */
      const lista = estado === 'armado' && p === 1, ya = ms - desde - pausa;
      if (lista && ya >= 0 && (m.d < m.L + 120 || vel < .5 || !(toque ? !dedo : cae > 3) || ya > 900)) { estado = 'visto'; pie = m.hueco; largo(Math.max(m.d, m.L) + pie); sobra = true; if (toque && !dedo && vel > .3) frena(); alSoltar?.(); }
      if (sobra && !dedo && !barra && ms - movido > 140) recorta(mide());
      return p !== meta || sobra || sola || (lista && estado === 'armado');
    },
    /* Deja pasar ya mismo. Con repinta = false la animación se queda donde va, porque alguien ya eligió otra cosa */
    cede(repinta = true) {
      const m = mide(), dentro = m.d > 0 && m.d <= m.P;
      if (estado === 'armado') {
        estado = dentro ? 'visto' : 'lejos'; if (dentro) pie = m.hueco;
        if (dentro && !vuelve) { p = 1; repinta ? dibuja() : dibujado = 1; }
        dentro ? recorta(m, vuelve ? Math.min(m.d, m.L) : 0) : recorta(m); if (dentro) alSoltar?.();
      } else if (sobra) recorta(m);
      pide();
    },
    repinta() { pinta(p); }, /* llegó una imagen */
    /* Cambió el ancho. Primero se ajustan las demás y al final la que estaba fija, que regresa a su lugar */
    fija: () => fija,
    gira(iba) {
      let m = mide();
      if (estado === 'armado') { if (m.cabe) { largo(m.L + sobrante()); m = mide(); if (iba) lleva(p * m.L + 1 - m.d); } else { c.cede(); if (iba) lleva(-mide().d); } }
      else if (estado === 'visto' && !sobra) { largo((vuelve ? m.L : 0) + pie); if (iba) lleva((vuelve ? p * m.L : 0) - mide().d); }
    },
    /* Lo que la página mide de más ahora mismo por encima de lo que se ve: se guarda al salir, para regresar al mismo lugar */
    demas() { const m = mide(), real = vuelve ? m.L : 0; return estado === 'lejos' || m.d <= 0 ? 0 : m.d >= m.P ? m.P - real : m.d - (vuelve ? Math.min(m.d, p * m.L) : 0); },
  };
  c.tenso = () => estado === 'armado' || sobra;
  todos.push(c); pide(); return c;
}

function lleva(px, y = scrollY) {
  if (Math.abs(px) > .5) scrollTo({ top: y + px, behavior: 'instant' });
  y0 = scrollY;
}
/* Corta la inercia del dedo: si no, lo que sigue pasa volando */
function frena() { const h = document.documentElement; h.style.overflow = 'hidden'; requestAnimationFrame(() => requestAnimationFrame(() => { h.style.overflow = ''; })); }
function vuelta(ms) {
  if (conMenu()) { ms0 = ms; y0 = scrollY; return requestAnimationFrame(vuelta); }
  const dt = Math.min(100, Math.max(1, ms - ms0)), dy = scrollY - y0; ms0 = ms; y0 = scrollY; if (dy) movido = ms;
  vel += (Math.abs(dy) / dt - vel) * (1 - Math.exp(-dt / 60)); viene = Math.max(0, viene - Math.max(0, dy)) * Math.exp(-dt / 300);
  if (dy > 40 && !dedo && !barra && !salto && gente && ms > hasta + 250) cedeTodos(); /* se mueve sin rueda, dedo ni teclas: es la barra, en un navegador que no avisa */
  let sigue = false; for (const c of todos) sigue = c.paso(dy, dt, ms) || sigue;
  ancla(ms); if (sigue || ms - movido < 350) requestAnimationFrame(vuelta); else { vivo = false; vel = 0; }
}
function pide() { if (!vivo) { vivo = true; ms0 = performance.now() - 16; requestAnimationFrame(vuelta); } }
const cedeTodos = () => { salto = true; hasta = 0; todos.forEach((c) => c.cede()); };
const mano = (ms) => { salto = false; hasta = performance.now() + ms; llega(); pide(); };

addEventListener('scroll', pide, { passive: true });
let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; const f = todos.filter((c) => c.fija()); todos.forEach((c) => f.includes(c) || c.gira()); f.forEach((c) => c.gira(true)); } pide(); }); /* si solo cambia el alto es la barra del celular */
addEventListener('wheel', (e) => { if (!e.deltaY || e.ctrlKey) return; const a = Math.abs(e.deltaY); cae = a > antes ? 0 : a < antes ? cae + 1 : cae; antes = a; viene += Math.max(0, e.deltaY); toque = false; mano(400); }, { passive: true });
addEventListener('touchstart', () => { dedo = toque = true; }, { passive: true });
addEventListener('touchmove', () => mano(400), { passive: true });
for (const n of ['touchend', 'touchcancel']) addEventListener(n, (e) => { dedo = e.touches.length > 0; if (hasta > performance.now()) mano(3000); }, { passive: true }); /* después del dedo sigue la inercia */
addEventListener('keydown', (e) => {
  if (conMenu()) return;
  if (/^(Home|End|Tab|F3)$/.test(e.key) || ((e.metaKey || e.ctrlKey) && /^(f|g|ArrowUp|ArrowDown)$/i.test(e.key))) cedeTodos();
  else if (/^( |Page(Down|Up)|Arrow(Down|Up))$/.test(e.key) && !e.target.closest?.('button, input, select, textarea, [role=slider]')) { toque = false; mano(600); }
}, true);
addEventListener('click', (e) => { const a = e.target.closest?.('a[href]'); if (a?.hash && a.pathname === location.pathname) cedeTodos(); }, true);
addEventListener('popstate', cedeTodos);
/* La barra de scroll: mientras alguien la arrastra la página no cambia de largo, porque el navegador la mide con ella */
const enBarra = (e) => e.pointerType !== 'touch' && e.clientX >= document.documentElement.clientWidth;
addEventListener('pointerdown', (e) => { if (enBarra(e)) { cedeTodos(); barra = true; } }, true);
for (const n of ['pointerup', 'pointermove', 'wheel', 'keydown', 'touchstart']) addEventListener(n, (e) => { if (barra && !(n === 'pointermove' && e.buttons)) { barra = false; pide(); } }, { passive: true, capture: true });

/* Al recargar o regresar, el navegador recuerda una posición medida con la página alargada. Se guarda la de verdad */
const LUGAR = 'evsa-lugar';
addEventListener('pagehide', () => { try { const x = todos.reduce((a, c) => a + c.demas(), 0); if (x > 1) { sessionStorage.setItem(LUGAR, JSON.stringify([location.pathname, Math.round(scrollY - x)])); history.scrollRestoration = 'manual'; } } catch { /* sin almacenamiento */ } });
let lugar = null; try { const [r, y] = JSON.parse(sessionStorage.getItem(LUGAR) || '[]'); if (!nueva && r === location.pathname) lugar = y; } catch { /* nada guardado */ }
const regresa = () => { if (lugar !== null && !hasta) lleva(lugar - scrollY); }; regresa();
addEventListener('pageshow', (e) => { if (!e.persisted) regresa(); lugar = null; try { sessionStorage.removeItem(LUGAR); } catch { /* sin almacenamiento */ } setTimeout(() => { history.scrollRestoration = 'auto'; }, 300); });
