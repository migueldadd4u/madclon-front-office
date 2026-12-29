'use client'

// Los controles del cajón. Radios y casillas de verdad, vestidos con el tema: el
// teclado y los lectores de pantalla los conocen sin que haya que enseñarles nada.

import { useEffect, useId, useState } from 'react'
import type { ReactNode } from 'react'

import Button from '@mui/material/Button'
import { styled } from '@mui/material/styles'

import type { Idioma } from './textos'
import { TEXTOS } from './textos'

const Grupo = styled('fieldset')({
  border: 0,
  margin: 0,
  padding: 0,
  minInlineSize: 0,
  '& > legend': { padding: 0, marginBlockEnd: '0.5rem', fontWeight: 500, color: 'var(--mui-palette-text-primary)' }
})

const Rejilla = styled('div')({ display: 'grid', gap: '0.5rem' })

const Ficha = styled('label')({
  position: 'relative',
  display: 'flex',
  '& > input': { position: 'absolute', inset: 0, inlineSize: '100%', blockSize: '100%', margin: 0, opacity: 0, cursor: 'pointer' },
  '& > span': {
    flex: 1,
    minInlineSize: 0,
    minBlockSize: 44,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.25rem',
    padding: '0.375rem 0.25rem',
    textAlign: 'center',
    fontSize: '0.8125rem',
    lineHeight: 1.3,
    overflowWrap: 'anywhere',
    color: 'var(--mui-palette-text-primary)',
    border: '1px solid var(--mui-palette-divider)',
    borderRadius: 'var(--mui-shape-borderRadius)'
  },
  '& > input:hover + span': { backgroundColor: 'var(--mui-palette-action-hover)' },
  '& > input:checked + span': {
    borderColor: 'var(--mui-palette-primary-main)',
    boxShadow: 'inset 0 0 0 1px var(--mui-palette-primary-main)'
  },
  '& > input:focus-visible + span': { outline: '2px solid var(--mui-palette-primary-main)', outlineOffset: 2 },
  '@media (forced-colors: active)': { '& > input:checked + span': { outline: '3px solid Highlight' } }
})

export type Opcion<T extends string> = { valor: T; texto: string; muestra?: ReactNode; letra?: string }

/** Una elección entre pocas, todas a la vista. `valor` null: ninguna es la actual. */
export function Opciones<T extends string>(props: {
  titulo: string
  opciones: readonly Opcion<T>[]
  valor: T | null
  alElegir: (valor: T) => void
  columnas?: number
  className?: string
}) {
  const nombre = useId()

  return (
    <Grupo className={props.className}>
      <legend>{props.titulo}</legend>
      <Rejilla style={{ gridTemplateColumns: `repeat(${props.columnas ?? 3}, minmax(0, 1fr))` }}>
        {props.opciones.map(o => (
          <Ficha key={o.valor}>
            <input type='radio' name={nombre} value={o.valor} checked={props.valor === o.valor} onChange={() => props.alElegir(o.valor)} />
            <span style={o.letra ? { fontFamily: o.letra } : undefined}>
              {o.muestra}
              {o.texto}
            </span>
          </Ficha>
        ))}
      </Rejilla>
    </Grupo>
  )
}

/** Un redondel de color. Los lectores leen el nombre que lleva al lado. */
export const Muestra = ({ color, borde }: { color: string; borde?: string }) => (
  <span
    aria-hidden
    style={{
      inlineSize: '1.5rem',
      blockSize: '1.5rem',
      borderRadius: '50%',
      background: color,
      border: `1px solid ${borde ?? 'var(--mui-palette-action-disabled)'}`,
      forcedColorAdjust: 'none'
    }}
  />
)

const HEX = /^#[0-9a-f]{6}$/i

const Campos = styled('div')({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '0.5rem',
  '& input': {
    minBlockSize: 44,
    border: '1px solid var(--mui-palette-text-secondary)',
    borderRadius: 'var(--mui-shape-borderRadius)',
    background: 'var(--mui-palette-background-paper)',
    color: 'var(--mui-palette-text-primary)'
  },
  '& input:focus-visible': { outline: '2px solid var(--mui-palette-primary-main)', outlineOffset: 2 },
  '& input[type=color]': { inlineSize: 56, padding: 4, cursor: 'pointer' },

  // Un rem como mínimo: por debajo de 16 px, el iPhone amplía la página al tocar el campo.
  '& input[type=text]': { inlineSize: '7.5rem', padding: '0 0.75rem', fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 'max(1rem, 16px)' }
})

/** Un color libre: el selector del aparato y su código, que es la vía de teclado. */
export const CampoColor = (props: {
  titulo: string
  valor: string | undefined
  muestra: string
  idioma: Idioma
  alElegir: (hex: string) => void
  alQuitar?: () => void
}) => {
  const t = TEXTOS[props.idioma]
  const id = useId()
  const actual = props.valor ?? ''
  const [texto, setTexto] = useState(actual)
  const mal = texto !== '' && texto !== actual && !HEX.test(texto)

  useEffect(() => setTexto(actual), [actual])

  const escribir = (crudo: string) => {
    const limpio = crudo.trim()
    const nuevo = limpio && !limpio.startsWith('#') ? `#${limpio}` : limpio

    setTexto(nuevo)
    if (HEX.test(nuevo)) props.alElegir(nuevo)
  }

  return (
    <Grupo>
      <legend>{props.titulo}</legend>
      <Campos>
        <input type='color' aria-label={props.titulo} value={(props.valor ?? props.muestra).toLowerCase()} onChange={e => props.alElegir(e.target.value)} />
        <input
          type='text'
          aria-label={`${t.codigo}: ${props.titulo}`}
          placeholder='#rrggbb'
          autoComplete='off'
          autoCapitalize='none'
          spellCheck={false}
          maxLength={7}
          value={texto}
          aria-invalid={mal}
          aria-describedby={mal ? id : undefined}
          onChange={e => escribir(e.target.value)}
          onBlur={() => setTexto(actual)}
        />
        {props.valor && props.alQuitar && (
          <Button size='small' onClick={props.alQuitar} sx={{ minBlockSize: 44 }}>
            {t.quitar}
          </Button>
        )}
      </Campos>
      {mal && (
        <p id={id} style={{ margin: '0.25rem 0 0', fontSize: '0.8125rem' }}>
          {t.codigoMal}
        </p>
      )}
    </Grupo>
  )
}
