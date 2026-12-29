'use client'

import { useEffect } from 'react'

import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'

import { ID_BOTON, ID_CAJON, traerCajon, useApariencia } from './Contexto'
import type { Idioma } from './textos'

/** Aquí y no en `textos`: es lo único que se lee sin abrir el cajón. */
const TITULO: Record<Idioma, string> = {
  es: 'Apariencia: color, letra y distribución',
  en: 'Appearance: colour, type and layout'
}

/** El botón de la cabecera que abre el cajón. */
export const BotonApariencia = ({ idioma = 'es' }: { idioma?: Idioma }) => {
  const { abierto, abrir, ponerIdioma } = useApariencia()
  const titulo = TITULO[idioma]

  useEffect(() => ponerIdioma(idioma), [idioma, ponerIdioma])

  return (
    <Tooltip title={titulo}>
      <IconButton
        id={ID_BOTON}
        aria-label={titulo}
        aria-expanded={abierto}
        aria-controls={abierto ? ID_CAJON : undefined}
        onClick={() => abrir(!abierto)}
        onPointerEnter={() => void traerCajon()}
        onFocus={() => void traerCajon()}
        className='text-textPrimary'
        sx={{ minInlineSize: 44, minBlockSize: 44 }}
      >
        <i className='ri-palette-line' aria-hidden />
      </IconButton>
    </Tooltip>
  )
}
