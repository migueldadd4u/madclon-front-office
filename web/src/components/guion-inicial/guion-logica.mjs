// Guion inicial — la lógica, sin React ni navegador, para poder probarla con `node --test`.
// Este fichero es IDÉNTICO en los tres frontales (escaparate, panel y Clon-Admin):
// lo vigila la prueba `guion-inicial` de cada uno. Si se cambia, se cambia en los tres.

/** Clave de `localStorage` («no volver a mostrar») y de `sessionStorage` (oculto por ahora y paso en curso). */
export const CLAVE = 'clon-guion-inicial'

/** Valor de `localStorage` cuando la persona ha dicho que no vuelva a salir. */
export const NO_MAS = 'no-mas'

/** Clave de `localStorage` con la que una prueba automática pide que la guía salga también para ella. */
export const CLAVE_FORZAR = 'clon-guion-forzar'

/** Evento de `window` con el que el enlace del pie vuelve a abrir la guía. */
export const EVENTO_ABRIR = 'clon:guion-abrir'

/**
 * ¿Sale la guía sola al cargar la página?
 * No, si la persona dijo «no volver a mostrar»; no, si la cerró en esta sesión; y no para un
 * navegador automatizado (las pruebas de extremo a extremo de cada frontal), salvo que lo pida.
 */
export function debeAbrirSola({ permanente, sesionOculta, automatizado, forzado }) {
  if (permanente === NO_MAS) return false
  if (sesionOculta) return false
  if (automatizado && !forzado) return false

  return true
}

/** Lee el estado de la sesión; cualquier cosa rota vale por «sin estado». */
export function leerSesion(texto) {
  try {
    const dato = JSON.parse(texto ?? '')
    const paso = Number.isInteger(dato?.paso) && dato.paso >= 0 ? dato.paso : 0

    return { oculto: dato?.oculto === true, paso }
  } catch {
    return { oculto: false, paso: 0 }
  }
}

export function escribirSesion({ oculto, paso }) {
  return JSON.stringify({ oculto: oculto === true, paso: Number.isInteger(paso) && paso >= 0 ? paso : 0 })
}

/**
 * Dónde está el destino de un paso, a partir de su rectángulo en pantalla:
 * «ausente» (no está o no ocupa sitio), «fuera» (existe, pero a un lado de la ventana: el menú
 * plegado del móvil) o «visible». Estar más abajo de la ventana no es estar fuera: se desplaza.
 */
export function estadoDelDestino(rect, anchoVentana) {
  if (!rect || rect.width <= 0 || rect.height <= 0) return 'ausente'
  if (rect.right <= 0 || rect.left >= anchoVentana) return 'fuera'

  return 'visible'
}

/**
 * Índice del siguiente paso que existe para quien mira (un invitado no tiene todo el menú),
 * empezando en `desde` y avanzando en `sentido` (1 o -1). Devuelve -1 si no queda ninguno.
 */
export function pasoQueExiste(total, desde, sentido, existe) {
  for (let i = desde; i >= 0 && i < total; i += sentido) {
    if (existe(i)) return i
  }

  return -1
}

/** «Paso n de total», contando solo los pasos que existen para quien mira. */
export function numeracion(total, indice, existe) {
  let n = 0
  let cuenta = 0

  for (let i = 0; i < total; i++) {
    if (!existe(i)) continue
    cuenta++
    if (i === indice) n = cuenta
  }

  return { n, total: cuenta }
}

/** Sustituye `{n}` y `{total}` en un texto. */
export function conNumeros(texto, n, total) {
  return texto.replaceAll('{n}', String(n)).replaceAll('{total}', String(total))
}
