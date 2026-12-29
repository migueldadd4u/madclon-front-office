'use client'

// La apariencia puesta, para el botón, el cajón y las portadas. Aquí solo vive lo que
// hace falta en cada visita: el motor que valida y calcula colores (`nucleo`) y los
// textos bajan con el cajón, o si otra pestaña ha cambiado algo.

import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import type { Apariencia, ConfigApariencia } from './nucleo'
import type { Idioma } from './textos'

/** `fijo`: se puede mover, pero no esconder. */
export type BloqueDePortada = { id: string; titulo: string; fijo?: boolean }

/** Una elección con lo que sale de ella: lo que se guarda y la hoja que la pinta. */
export type Puesta = { apariencia: Apariencia; texto: string; hoja: string }

type ContextoApariencia = {
  config: ConfigApariencia
  apariencia: Apariencia

  /** Lo último elegido, aunque todavía no se haya pintado. */
  ultima: () => Apariencia
  poner: (puesta: Puesta) => void
  abierto: boolean
  abrir: (abierto: boolean) => void

  /** El idioma lo dice el botón, que es quien vive en la cabecera. */
  ponerIdioma: (idioma: Idioma) => void

  /** Los bloques de la portada que se está viendo; vacío en el resto de pantallas. */
  bloques: readonly BloqueDePortada[]
  anotarBloques: (bloques: readonly BloqueDePortada[]) => void
}

type Props = { config: ConfigApariencia; inicial: Puesta; estatico: boolean; children: ReactNode }

export const traerCajon = () => import('./Cajon')
const Cajon = lazy(traerCajon)

export const ID_BOTON = 'boton-apariencia'
export const ID_CAJON = 'cajon-apariencia'

const Contexto = createContext<ContextoApariencia | null>(null)

/** El texto guardado, sin validar: solo sirve para saber si ha cambiado. */
function textoGuardado(id: string, estatico: boolean): string {
  try {
    if (estatico) return String((JSON.parse(localStorage.getItem(id) ?? '{}') as { eleccion?: string }).eleccion ?? '')

    const galleta = document.cookie.split('; ').find(c => c.startsWith(`${id}=`))

    return galleta ? decodeURIComponent(galleta.slice(id.length + 1)) : ''
  } catch {
    return ''
  }
}

function guardar({ texto, hoja }: Puesta, config: ConfigApariencia, estatico: boolean) {
  try {
    if (!estatico) {
      const segura = location.protocol === 'https:' ? '; secure' : ''
      const vida = texto ? config.dias * 86400 : 0

      document.cookie = `${config.id}=${encodeURIComponent(texto)}; path=/; max-age=${vida}; samesite=lax${segura}`
    } else if (texto) {
      localStorage.setItem(config.id, JSON.stringify({ eleccion: texto, hoja }))
    } else {
      localStorage.removeItem(config.id)
    }
  } catch {
    // Almacenamiento bloqueado: la elección vale mientras dure la visita.
  }
}

export const ContextoDeApariencia = ({ config, inicial, estatico, children }: Props) => {
  const [puesta, setPuesta] = useState(inicial)
  const [alDia, setAlDia] = useState(!estatico)
  const [abierto, abrir] = useState(false)
  const [idioma, ponerIdioma] = useState<Idioma>('es')
  const [bloques, anotarBloques] = useState<readonly BloqueDePortada[]>([])
  const actual = useRef(inicial)
  const reloj = useRef(0)

  const escribirYa = useCallback(() => {
    if (!reloj.current) return

    clearTimeout(reloj.current)
    reloj.current = 0
    guardar(actual.current, config, estatico)
  }, [config, estatico])

  // Se ve al momento y se guarda al soltar: arrastrar un color no escribe cien veces.
  const poner = useCallback(
    (nueva: Puesta) => {
      actual.current = nueva
      setPuesta(nueva)
      clearTimeout(reloj.current)
      reloj.current = window.setTimeout(escribirYa, 200)
    },
    [escribirYa]
  )

  useEffect(() => {
    let vivo = true

    // Lo guardado manda sobre lo pintado: lo pudo cambiar otra pestaña u otra ventana.
    const leer = async () => {
      const texto = textoGuardado(config.id, estatico)

      if (texto !== actual.current.texto) {
        const { componer, leerApariencia } = await import('./nucleo')

        const leida = componer(leerApariencia(texto), config)

        // Si mientras bajaba el motor la persona ha elegido algo, manda lo suyo.
        if (vivo && !reloj.current && leida.texto !== actual.current.texto) {
          actual.current = leida
          setPuesta(leida)
        }
      }

      if (vivo) setAlDia(true)
    }

    const alVolver = () => {
      if (document.visibilityState === 'hidden') escribirYa()
      else if (!reloj.current) leer().catch(() => {})
    }

    // Safari recorta la vida de lo que escribe la página: cada visita la renueva.
    leer()
      .then(() => vivo && !reloj.current && actual.current.texto && guardar(actual.current, config, estatico))
      .catch(() => {})

    document.addEventListener('visibilitychange', alVolver)
    window.addEventListener('focus', alVolver)
    window.addEventListener('pagehide', escribirYa)

    return () => {
      vivo = false
      document.removeEventListener('visibilitychange', alVolver)
      window.removeEventListener('focus', alVolver)
      window.removeEventListener('pagehide', escribirYa)
    }
  }, [config, escribirYa, estatico])

  // En las webs estáticas, la hoja adelantada se retira cuando la buena ya está puesta.
  useEffect(() => {
    if (alDia) document.getElementById('clon-apariencia-previa')?.remove()
  }, [alDia])

  const valor = useMemo(
    () => ({
      config,
      apariencia: puesta.apariencia,
      ultima: () => actual.current.apariencia,
      poner,
      abierto,
      abrir,
      ponerIdioma,
      bloques,
      anotarBloques
    }),
    [config, puesta, poner, abierto, bloques]
  )

  const cerrar = useCallback(() => {
    abrir(false)
    document.getElementById(ID_BOTON)?.focus()
  }, [])

  return (
    <Contexto.Provider value={valor}>
      {puesta.hoja && <style id='clon-apariencia' dangerouslySetInnerHTML={{ __html: puesta.hoja }} />}
      {children}
      {abierto && (
        <Suspense fallback={null}>
          <Cajon idioma={idioma} alCerrar={cerrar} />
        </Suspense>
      )}
    </Contexto.Provider>
  )
}

export const useApariencia = (): ContextoApariencia => {
  const contexto = useContext(Contexto)

  if (!contexto) throw new Error('useApariencia necesita un ProveedorApariencia por encima')

  return contexto
}
