import { act } from 'react';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

/** Monta un componente en el DOM real del navegador y devuelve utilidades para probarlo. */
export function renderizar(elemento) {
  const contenedor = document.createElement('div');
  document.body.appendChild(contenedor);
  const raiz = createRoot(contenedor);
  act(() => raiz.render(elemento));
  return {
    contenedor,
    desmontar() {
      act(() => raiz.unmount());
      contenedor.remove();
    },
  };
}

export function click(elemento) {
  act(() => {
    elemento.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
}

/** Escribe en un input/textarea de React disparando el evento que React escucha. */
export function escribir(elemento, valor) {
  const proto = elemento instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  act(() => {
    setter.call(elemento, valor);
    elemento.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

export async function enviarFormulario(formulario) {
  await act(async () => {
    formulario.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
}

/** Reemplaza window.fetch por un espía que responde en orden con las respuestas dadas. Devuelve las llamadas hechas. */
export function simularFetch(respuestas) {
  const llamadas = [];
  const cola = [...respuestas];
  spyOn(window, 'fetch').and.callFake((url, opciones) => {
    llamadas.push({ url, metodo: (opciones && opciones.method) || 'GET', cuerpo: opciones && opciones.body ? JSON.parse(opciones.body) : null, opciones });
    const r = cola.length > 1 ? cola.shift() : cola[0];
    return Promise.resolve({ ok: r.status < 400, status: r.status, json: () => Promise.resolve(r.cuerpo) });
  });
  return llamadas;
}
