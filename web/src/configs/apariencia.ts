// Lo propio de este frontal en el cajón «Apariencia». La pieza común vive en
// src/@apariencia y no se toca aquí: se cambia en su maestro y se vuelve a sembrar.

import type { ConfigApariencia } from '@/@apariencia/nucleo'

const apariencia: ConfigApariencia = {
  id: 'escaparate-apariencia',
  dias: 365,
  casa: { claro: '#666CFF', oscuro: '#96A3FE' },

  // Sin menú horizontal: esa barra es la de muestra de la plantilla.
  menus: ['vertical', 'collapsed'],

  // El pie lleva los avisos legales: siempre a la vista.
  pie: false
}

export default apariencia
