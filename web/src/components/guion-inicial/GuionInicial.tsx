'use client'

// Guion inicial — «1, haz clic aquí; 2, haz clic aquí» para quien entra por primera vez.
//
// Una tarjeta pequeña, NO modal, atada al sitio donde hay que pulsar, con su número. Avanza
// cuando la persona pulsa el sitio señalado o «Siguiente». Sale en cada visita hasta que
// alguien pulsa «No volver a mostrar» (orden de MAD, 25/12/2026); «Ahora no» la quita solo
// hasta la próxima visita. El enlace del pie (`VerGuion`) la vuelve a abrir cuando se quiera.
//
// Este fichero, su CSS y `guion-logica.mjs` son IDÉNTICOS en los tres frontales; los pasos y
// los textos los pone cada uno (`GuionDelSitio`). Especificación: sdd/guion-inicial/.
//
// Web moderna (guía `persistent-app-tours`): no modal, `role="dialog"` con su título, sin robar
// el foco al cargar, cada paso se entiende sin mirar la pantalla, y al cerrar el foco vuelve al
// control señalado. Se ata con el Popper de la plantilla y no con CSS Anchor Positioning,
// que aún no está en todos los navegadores.

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'

import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Popper from '@mui/material/Popper'
import type { PopperProps } from '@mui/material/Popper'
import Typography from '@mui/material/Typography'

import {
  CLAVE,
  CLAVE_FORZAR,
  EVENTO_ABRIR,
  NO_MAS,
  conNumeros,
  debeAbrirSola,
  escribirSesion,
  estadoDelDestino,
  leerSesion,
  numeracion,
  pasoQueExiste
} from './guion-logica.mjs'
import estilos from './GuionInicial.module.css'

export type PasoGuion = {

  /** Selector CSS del sitio donde hay que pulsar. Si no existe para quien mira, el paso se salta. */
  destino: string
  titulo: string

  /** Qué hay ahí y qué hacer. Tiene que entenderse sin ver la pantalla. */
  texto: string
}

export type TextosGuion = {
  nombre: string

  /** Con `{n}` y `{total}`. */
  paso: string

  /** Lo que se dice cuando el destino está en el menú plegado (móvil). */
  abreMenu: string
  anterior: string
  siguiente: string
  ahoraNo: string
  noMas: string
  finTitulo: string
  finTexto: string
  repetir: string
}

type Props = { pasos: PasoGuion[]; textos: TextosGuion }

type Caja = { top: number; left: number; width: number; height: number }
type InstanciaPopper = NonNullable<PopperProps['popperRef']> extends React.Ref<infer I> ? I : never

/** Botón que abre el menú lateral en pantallas estrechas (NavToggle de la plantilla). */
const ABRE_MENU = '[data-abre-menu]'
const CADA_MS = 300

const medir = (selector: string) => {
  const el = document.querySelector<HTMLElement>(selector)

  return { el, estado: estadoDelDestino(el?.getBoundingClientRect(), window.innerWidth) }
}

const leer = (almacen: 'localStorage' | 'sessionStorage', clave: string) => {
  try {
    return window[almacen].getItem(clave)
  } catch {
    return null
  }
}

const guardar = (almacen: 'localStorage' | 'sessionStorage', clave: string, valor: string) => {
  try {
    window[almacen].setItem(clave, valor)
  } catch {
    // Sin almacenamiento (modo privado estricto) la guía sigue funcionando; solo no recuerda.
  }
}

const GuionInicial = ({ pasos, textos }: Props) => {
  const idTitulo = useId()
  const idTexto = useId()
  const total = pasos.length

  const [abierto, setAbierto] = useState(false)
  const [paso, setPaso] = useState(0)
  const [destino, setDestino] = useState<HTMLElement | null>(null)
  const [enMenu, setEnMenu] = useState(false)
  const [caja, setCaja] = useState<Caja | null>(null)

  const tarjeta = useRef<HTMLDivElement | null>(null)
  const popper = useRef<InstanciaPopper | null>(null)
  const ausencias = useRef(0)

  const existe = useCallback((i: number) => medir(pasos[i].destino).estado !== 'ausente', [pasos])

  // Al llegar: ¿sale sola? Se decide en el navegador, nunca en el servidor.
  useEffect(() => {
    const sesion = leerSesion(leer('sessionStorage', CLAVE))

    setPaso(Math.min(sesion.paso, total))

    if (
      debeAbrirSola({
        permanente: leer('localStorage', CLAVE),
        sesionOculta: sesion.oculto,
        automatizado: navigator.webdriver === true,
        forzado: leer('localStorage', CLAVE_FORZAR) === '1'
      })
    ) {
      setAbierto(true)
    }

    const reabrir = () => {
      setPaso(0)
      setAbierto(true)
    }

    window.addEventListener(EVENTO_ABRIR, reabrir)

    return () => window.removeEventListener(EVENTO_ABRIR, reabrir)
  }, [total])

  // La sesión recuerda el paso y si se cerró «por ahora» (no al montar: aún no se ha leído).
  const montado = useRef(false)

  useEffect(() => {
    if (!montado.current) {
      montado.current = true

      return
    }

    guardar('sessionStorage', CLAVE, escribirSesion({ oculto: !abierto, paso }))
  }, [abierto, paso])

  // Mientras está abierta: dónde está el sitio señalado ahora mismo (el menú se pliega, la
  // página cambia, la ventana se estrecha). Se mira a intervalos cortos y solo se repinta si cambia.
  useEffect(() => {
    if (!abierto) return

    const mirar = () => {
      let el: HTMLElement | null = null
      let menu = false

      if (paso < total) {
        const m = medir(pasos[paso].destino)

        if (m.estado === 'visible') {
          el = m.el
        } else if (m.estado === 'fuera') {
          const boton = medir(ABRE_MENU)

          if (boton.estado === 'visible') {
            el = boton.el
            menu = true
          }
        } else if (++ausencias.current >= 2) {
          // No existe para quien mira (un invitado no tiene todo el menú): al siguiente que sí.
          const sig = pasoQueExiste(total, paso + 1, 1, existe)

          ausencias.current = 0
          setPaso(sig === -1 ? total : sig)

          return
        }

        if (m.estado !== 'ausente') ausencias.current = 0
      }

      const r = el?.getBoundingClientRect()
      const nueva = r ? { top: r.top, left: r.left, width: r.width, height: r.height } : null

      setDestino(el)
      setEnMenu(menu)
      setCaja(antes =>
        antes && nueva && antes.top === nueva.top && antes.left === nueva.left && antes.width === nueva.width && antes.height === nueva.height
          ? antes
          : nueva
      )
      void popper.current?.update()
    }

    mirar()
    const reloj = window.setInterval(mirar, CADA_MS)

    window.addEventListener('resize', mirar)
    window.addEventListener('scroll', mirar, { passive: true, capture: true })

    return () => {
      window.clearInterval(reloj)
      window.removeEventListener('resize', mirar)
      window.removeEventListener('scroll', mirar, { capture: true })
    }
  }, [abierto, paso, pasos, total, existe])

  // Un destino más abajo de la ventana (menú largo) se trae a la vista una vez por paso.
  useEffect(() => {
    if (!abierto || !destino) return
    const r = destino.getBoundingClientRect()

    if (r.top < 0 || r.bottom > window.innerHeight) destino.scrollIntoView({ block: 'nearest' })
  }, [abierto, destino])

  const avanzar = useCallback(() => {
    const sig = pasoQueExiste(total, paso + 1, 1, existe)

    setPaso(sig === -1 ? total : sig)
  }, [paso, total, existe])

  const retroceder = () => {
    const ant = pasoQueExiste(total, Math.min(paso, total) - 1, -1, existe)

    if (ant !== -1) setPaso(ant)
  }

  // Pulsar el sitio señalado es avanzar. El clic sigue su camino: la página hace lo suyo.
  useEffect(() => {
    if (!abierto || !destino || enMenu) return

    const alPulsar = (e: MouseEvent) => {
      if (e.target instanceof Node && destino.contains(e.target)) avanzar()
    }

    document.addEventListener('click', alPulsar, true)

    return () => document.removeEventListener('click', alPulsar, true)
  }, [abierto, destino, enMenu, avanzar])

  const cerrar = (paraSiempre: boolean) => {
    if (paraSiempre) guardar('localStorage', CLAVE, NO_MAS)

    // Si el foco estaba en la tarjeta, vuelve al control señalado y no se pierde.
    if (tarjeta.current?.contains(document.activeElement)) destino?.focus()
    setAbierto(false)
  }

  // Sin destino a la vista, la tarjeta se queda abajo a la izquierda, sin tapar el contenido.
  const esquina = useMemo(
    () => ({
      getBoundingClientRect: () => new DOMRect(16, window.innerHeight - (window.innerWidth < 600 ? 76 : 16), 0, 0)
    }),
    []
  )

  if (!abierto) return null

  const fin = paso >= total
  const cuenta = fin ? null : numeracion(total, paso, existe)
  const actual = fin ? null : pasos[paso]
  const primero = fin ? false : pasoQueExiste(total, paso - 1, -1, existe) === -1

  return (
    <>
      {caja && cuenta && (
        <div className={estilos.marco} style={caja} aria-hidden='true' data-guion-marco>
          <span className={estilos.numero}>{cuenta.n}</span>
        </div>
      )}
      <Popper
        open
        anchorEl={destino ?? esquina}
        placement={destino ? 'right-start' : 'top-start'}
        popperRef={popper}
        className={estilos.capa}
        modifiers={[
          { name: 'offset', options: { offset: [0, 14] } },
          { name: 'flip', options: { fallbackPlacements: ['bottom-start', 'top-start', 'left-start', 'bottom', 'top'] } },
          { name: 'preventOverflow', options: { padding: 8, altAxis: true } }
        ]}
      >
        <Paper
          ref={tarjeta}
          role='dialog'
          aria-labelledby={idTitulo}
          aria-describedby={idTexto}
          elevation={8}
          className={estilos.tarjeta}
          data-guion-inicial={fin ? 'fin' : paso}
        >
          <div className={estilos.cabecera}>
            <Typography variant='caption' color='text.secondary'>
              {textos.nombre}
              {cuenta ? ` · ${conNumeros(textos.paso, cuenta.n, cuenta.total)}` : ''}
            </Typography>
            <IconButton size='small' aria-label={textos.ahoraNo} title={textos.ahoraNo} onClick={() => cerrar(false)}>
              <i className='ri-close-line' aria-hidden='true' />
            </IconButton>
          </div>
          <div aria-live='polite'>
            <Typography id={idTitulo} component='h2' variant='subtitle1' sx={{ fontWeight: 600, marginBlock: 0.5 }}>
              {actual ? actual.titulo : textos.finTitulo}
            </Typography>
            <Typography id={idTexto} variant='body2' color='text.secondary'>
              {enMenu ? `${textos.abreMenu} ` : ''}
              {actual ? actual.texto : textos.finTexto}
            </Typography>
          </div>
          <div className={estilos.botones}>
            {fin ? (
              <Button size='small' variant='outlined' color='inherit' onClick={() => setPaso(Math.max(0, pasoQueExiste(total, 0, 1, existe)))}>
                {textos.repetir}
              </Button>
            ) : (
              <>
                <Button size='small' variant='text' color='inherit' onClick={retroceder} disabled={primero}>
                  {textos.anterior}
                </Button>
                {/* Blanco sobre el morado de marca se queda en 4,07:1 a este tamaño; con el tono
                    que ya usa el botón de la portada, y texto blanco fijo, pasa de 4,5:1 en claro y en oscuro
                    (el tema oscuro del panel pone tinta oscura en los botones rellenos). */}
                <Button size='small' variant='contained' onClick={avanzar} sx={{ bgcolor: '#5A5FE8', color: '#FFF', '&:hover': { bgcolor: '#4C51D9' } }}>
                  {textos.siguiente}
                </Button>
              </>
            )}
          </div>
          <div className={estilos.pie}>
            <Button size='small' variant='text' color='inherit' onClick={() => cerrar(false)}>
              {textos.ahoraNo}
            </Button>
            <Button size='small' variant='text' color='inherit' onClick={() => cerrar(true)} data-guion-no-mas>
              {textos.noMas}
            </Button>
          </div>
        </Paper>
      </Popper>
    </>
  )
}

export default GuionInicial
