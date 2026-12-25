'use client'

// El enlace del pie que vuelve a abrir el guion inicial cuando se quiera, también después
// de haber dicho «no volver a mostrar». Idéntico en los tres frontales.
//
// Se pinta solo en el navegador, ya montado: así el HTML que sirve el servidor es el mismo
// que antes de existir el guion (el panel compara el de /hablar con una línea base, G-P6).

import { useEffect, useState } from 'react'

import { EVENTO_ABRIR } from './guion-logica.mjs'

const VerGuion = ({ texto }: { texto: string }) => {
  const [montado, setMontado] = useState(false)

  useEffect(() => setMontado(true), [])

  if (!montado) return null

  return (
    <button
      type='button'
      data-ver-guion
      onClick={() => window.dispatchEvent(new Event(EVENTO_ABRIR))}
      className='text-textSecondary text-sm underline cursor-pointer bg-transparent border-0 p-0'

      // 44 px de alto: el dedo acierta en el móvil sin que el texto cambie de tamaño.
      style={{ display: 'inline-flex', alignItems: 'center', minBlockSize: 44 }}
    >
      {texto}
    </button>
  )
}

export default VerGuion
