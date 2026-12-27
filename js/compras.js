/* EVSA · Compras: copiar cada dato, la ficha completa o la tabla de certificados. Sin JavaScript no hay botones y el texto se selecciona como siempre */
import { $, $$, t } from './base.js';
const limpio = (e) => e.textContent.replace(/\s+/g, ' ').trim(); /* también quita los espacios que no se parten */

/* En teléfono los renglones se apilan con CSS: los papeles se dicen aquí para que el lector de pantalla siga oyendo una tabla */
$$('main table').forEach((x) => { x.setAttribute('role', 'table'); $$('thead, tbody', x).forEach((g) => g.setAttribute('role', 'rowgroup')); $$('tr', x).forEach((r) => r.setAttribute('role', 'row')); $$('td', x).forEach((c) => c.setAttribute('role', 'cell')); $$('th', x).forEach((c) => c.setAttribute('role', c.scope === 'col' ? 'columnheader' : 'rowheader')); });

if (navigator.clipboard?.writeText) {
  const DIBUJO = '<svg class="no" viewBox="0 0 20 20" aria-hidden="true"><rect x="7.25" y="7.25" width="10" height="10" rx="2.5"/><path d="M12.75 4.6A2.5 2.5 0 0 0 10.25 2.75h-5a2.5 2.5 0 0 0-2.5 2.5v5a2.5 2.5 0 0 0 1.85 2.42"/></svg><svg class="ya" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9"/></svg>';
  const voz = document.createElement('p'); voz.className = 'solo-lector'; voz.setAttribute('role', 'status'); $('main').append(voz);
  const avisa = (b, q) => { voz.textContent = ''; setTimeout(() => { voz.textContent = t(`Copiado: ${q}`, `Copied: ${q}`); }, 60); b.classList.add('lista'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('lista'), 1800); };

  /* Un botón por dato. Se copia solo la respuesta, sin el nombre del renglón */
  const boton = (donde, nombre, texto) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'com-copia'; b.title = t('Copiar', 'Copy'); b.setAttribute('aria-label', t(`Copiar: ${nombre}`, `Copy: ${nombre}`)); b.innerHTML = DIBUJO;
    b.onclick = () => navigator.clipboard.writeText(texto).then(() => avisa(b, nombre)).catch(() => {}); donde.append(b);
  };
  $$('.com-datos tbody tr').forEach((r) => boton($('td', r), limpio($('th', r)), limpio($('td', r))));
  boton($('.com-nombres'), t('lista de empresas', 'list of companies'), limpio($('.com-nombres span')));

  /* La tabla entera: en Excel o Word cae en sus columnas; en un correo de texto, en renglones */
  const tabla = (x) => {
    const filas = $$('tr', x).map((r) => $$('th, td', r).map(limpio)), plano = filas.map((f) => f.join('\t')).join('\n'), e = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const html = `<table>${filas.map((f) => `<tr>${f.map((c) => `<td>${e(c)}</td>`).join('')}</tr>`).join('')}</table>`;
    if (!window.ClipboardItem) return navigator.clipboard.writeText(plano);
    return navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([plano], { type: 'text/plain' }), 'text/html': new Blob([html], { type: 'text/html' }) })]);
  };
  const grande = (x, texto) => {
    const b = document.createElement('button'), nombre = limpio(document.getElementById(x.getAttribute('aria-labelledby'))); b.type = 'button'; b.className = 'boton boton--2 boton--chico com-todo'; b.setAttribute('aria-label', `${texto}: ${nombre}`);
    b.innerHTML = `<span>${texto}</span><span>${t('Copiado', 'Copied')}</span>`; $$('span', b)[1].setAttribute('aria-hidden', 'true');
    b.onclick = () => tabla(x).then(() => avisa(b, nombre)).catch(() => {}); return b;
  };
  $('.com-ficha__cabeza').append(grande($('.com-ficha table'), t('Copiar todo', 'Copy all')));
  $('#certificados .com-pregunta').append(grande($('.com-sellos'), t('Copiar la tabla', 'Copy the table')));
}

/* Se adjunta a expedientes: el mismo Imprimir del navegador, a la mano en computadora */
const hoja = document.createElement('button'); hoja.type = 'button'; hoja.className = 'enlace com-imprime'; hoja.textContent = t('Imprimir esta página', 'Print this page'); hoja.onclick = () => window.print(); $('.com-indice').append(hoja);
