/* Guía "Qué necesita para empezar": botón para copiar la lista. Sin JavaScript, la lista se lee y se selecciona igual */
import { $, $$, t } from './base.js';
const lista = $('[data-lista]'), acciones = lista?.parentElement.querySelector('.acciones');
if (lista && acciones) {
  const b = document.createElement('button'), di = document.createElement('p');
  b.type = 'button'; b.className = 'boton boton--1'; b.textContent = t('Copiar la lista', 'Copy the list');
  di.className = 'nota'; di.setAttribute('role', 'status');
  b.onclick = async () => {
    try {
      await navigator.clipboard.writeText($$('li', lista).map((x) => x.textContent.trim()).join('\n') + '\n');
      di.textContent = t('Lista copiada. Péguela en un correo y llénela.', 'List copied. Paste it into an email and fill it in.');
    } catch {
      getSelection().selectAllChildren(lista); di.textContent = t('Quedó seleccionada. Cópiela con su teclado.', 'The list is selected. Copy it with your keyboard.');
    }
  };
  acciones.prepend(b); acciones.after(di); di.style.marginTop = '.75rem';
}
