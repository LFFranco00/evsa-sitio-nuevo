/* EVSA · Proveedor de blíster: el molde, la lámina, el corte y la pila avanzan con el paso que se está leyendo. Nada detiene el scroll */
import { $, $$ } from './base.js';
import { Secuencia, alLienzo } from './secuencia.js';
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const N = 60, CLAVE = [0, 28, 39, 59]; // el cuadro que toca a cada paso
  const sec = new Secuencia(`/evsa-sitio-nuevo/3d/molde/${innerWidth <= 600 ? 560 : 860}`, N, false), vista = $('.molde__vista'), caja = $('div', vista), lienzo = $('canvas', vista), pasos = $$('.molde li');
  let visto = -1, toca = 0, espera = 0;
  const suave = (x) => x * x * (3 - 2 * x);
  const pinta = () => {
    espera = 0; const v = vista.getBoundingClientRect(), angosto = innerWidth <= 900;
    if (v.top > innerHeight * 1.5 || v.bottom < -innerHeight) return;
    const linea = angosto ? (v.bottom + innerHeight) / 2 : innerHeight * .54;
    const c = pasos.map((p) => { const r = p.getBoundingClientRect(); return (r.top + r.bottom) / 2; });
    let i = 0; while (i < 3 && c[i + 1] <= linea) i++;
    const t = i === 3 ? 0 : Math.min(1, Math.max(0, (linea - c[i]) / (c[i + 1] - c[i])));
    toca = Math.round(CLAVE[i] + (i === 3 ? 0 : (CLAVE[i + 1] - CLAVE[i]) * suave(Math.min(1, Math.max(0, (t - .12) / .76)))));
    const act = t > .5 ? i + 1 : i; pasos.forEach((p, k) => p.classList.toggle('activo', k === act));
    sec.ventana(toca, 8); const n = sec.cercano(toca);
    if (n >= 0 && n !== visto) { visto = n; alLienzo(lienzo, sec.mapa.get(n)); caja.classList.add('lista'); }
  };
  const pide = () => { espera ||= requestAnimationFrame(pinta); };
  sec.alListo = pide; addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide);
  // se baja al acercarse, no al abrir la página
  new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); sec.salteados().then(() => sec.todo()); pide(); } }, { rootMargin: '100% 0px' }).observe(vista);
}
