'use client'

// Portadas por bloques: el orden y lo escondido los decide la persona. El orden es
// el del documento, no uno pintado con CSS: el teclado y el lector siguen el mismo.

import { Fragment, useEffect } from 'react'
import type { ReactNode } from 'react'

import { useApariencia } from './Contexto'
import type { BloqueDePortada } from './Contexto'
import { ordenarBloques } from './orden'

/** `suelto`: ocupa el ancho entero; los demás seguidos comparten rejilla. */
type Elemento = BloqueDePortada & { nodo: ReactNode; suelto?: boolean }

/** «Escondido por ti: …», con la forma de recuperarlo. Sin nada escondido no pinta nada. */
export const BloquesEscondidos = ({ catalogo, className }: { catalogo: readonly BloqueDePortada[]; className?: string }) => {
  const { apariencia, abrir } = useApariencia()
  const escondidos = catalogo.filter(b => !b.fijo && apariencia.escondidos?.includes(b.id))

  if (!escondidos.length) return null

  return (
    <p className={className} data-bloques-escondidos style={{ color: 'var(--mui-palette-text-secondary)' }}>
      Escondido por ti: {escondidos.map(b => b.titulo).join(', ')}.{' '}
      <button
        type='button'
        onClick={() => abrir(true)}
        style={{ all: 'unset', cursor: 'pointer', textDecoration: 'underline', minBlockSize: 24, outline: 'revert' }}
      >
        Cambiarlo en Apariencia
      </button>
    </p>
  )
}

/**
 * Pinta los bloques en el orden de la persona, sin los que ha escondido. `catalogo`
 * son todos los que esta portada puede llegar a enseñar, aunque hoy falte alguno.
 * Con `columna`, los bloques no sueltos van en rejillas de ese ancho mínimo.
 */
export const BloquesDePortada = (props: { elementos: readonly Elemento[]; catalogo?: readonly BloqueDePortada[]; columna?: string }) => {
  const { apariencia, anotarBloques } = useApariencia()
  const catalogo = props.catalogo ?? props.elementos
  const clave = JSON.stringify(catalogo.map(({ id, titulo, fijo }) => ({ id, titulo, fijo })))

  // El cajón los enseña mientras se ve esta portada, y no en las demás pantallas.
  useEffect(() => {
    anotarBloques(JSON.parse(clave) as BloqueDePortada[])

    return () => anotarBloques([])
  }, [anotarBloques, clave])

  const visibles = ordenarBloques(catalogo.map(b => b.id), apariencia.orden)
    .filter(id => !apariencia.escondidos?.includes(id) || catalogo.some(b => b.id === id && b.fijo))
    .flatMap(id => props.elementos.filter(e => e.id === id))

  if (!props.columna) return visibles.map(e => <Fragment key={e.id}>{e.nodo}</Fragment>)

  // Los seguidos que no van sueltos se juntan en una rejilla.
  const tramos: Elemento[][] = []

  for (const e of visibles) {
    const ultimo = tramos.at(-1)

    if (!e.suelto && ultimo && !ultimo[0].suelto) ultimo.push(e)
    else tramos.push([e])
  }

  return tramos.map(tramo =>
    tramo[0].suelto ? (
      <Fragment key={tramo[0].id}>{tramo[0].nodo}</Fragment>
    ) : (
      <div key={tramo[0].id} className='grid gap-4' style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${props.columna}, 1fr))` }}>
        {tramo.map(e => (
          <Fragment key={e.id}>{e.nodo}</Fragment>
        ))}
      </div>
    )
  )
}
