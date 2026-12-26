/* EVSA · secuencias de cuadros en canvas. new Secuencia('/evsa-sitio-nuevo/3d/lamina/860', 48, false) usa 000.webp, 001.webp… */

/* ---------- Secuencia de cuadros ---------- */
export class Secuencia {
  constructor(base, n, ciclo) { this.base = base; this.n = n; this.ciclo = ciclo; this.img = []; this.mapa = new Map(); this.pide = new Set(); }
  dist(a, b) { const d = Math.abs(a - b); return this.ciclo ? Math.min(d, this.n - d) : d; }
  bajar(i) {
    return this.img[i] ||= fetch(`${this.base}/${String(i).padStart(3, '0')}.webp`).then((r) => (r.ok ? r.blob() : null)).catch(() => null); /* como archivo y no como <img>: así se decodifica aparte y no se pierden cuadros */
  }
  async preparar(i) {
    if (this.mapa.has(i) || this.pide.has(i)) return; this.pide.add(i);
    const im = await this.bajar(i), m = im && await createImageBitmap(im).catch(() => null); if (!m) { setTimeout(() => { this.img[i] = null; this.pide.delete(i); }, 4000); return; } this.mapa.set(i, m); this.pide.delete(i); this.alListo?.(i);
  }
  ventana(c, r = 12) {
    for (const [i, m] of this.mapa) if (this.dist(i, c) > r + 4) { m.close(); this.mapa.delete(i); }
    for (let d = 0; d <= r; d++) for (const s of d ? [c + d, c - d] : [c]) { const i = this.ciclo ? (s % this.n + this.n) % this.n : s; if (i >= 0 && i < this.n) this.preparar(i); }
  }
  cercano(c) { let m = -1, dm = 1e9; for (const i of this.mapa.keys()) { const d = this.dist(i, c); if (d < dm) { dm = d; m = i; } } return m; }
  /* Primero salteados y luego los de en medio, de seis en seis: con una red lenta la animación corre completa desde el principio, con menos cuadros */
  salteados() { return Promise.all([...Array.from({ length: Math.ceil(this.n / 12) }, (_, i) => i * 12), this.n - 1].map((i) => this.bajar(i))); }
  hay(c, r = 12) { this.ventana(c, 7); const i = this.cercano(c); return i >= 0 && this.dist(i, c) <= r; }
  async todo() {
    const orden = [...new Set([12, 6, 3, 1].flatMap((p) => Array.from({ length: Math.ceil(this.n / p) }, (_, i) => i * p)))];
    for (let i = 0; i < orden.length; i += 6) await Promise.all(orden.slice(i, i + 6).map((x) => this.bajar(x)));
  }
}

/* Dibuja un cuadro en su lienzo */
export function alLienzo(lienzo, m) {
  if (lienzo.width !== m.width) { lienzo.width = m.width; lienzo.height = m.height; }
  const ctx = lienzo.getContext('2d'); ctx.clearRect(0, 0, m.width, m.height); ctx.drawImage(m, 0, 0);
}
