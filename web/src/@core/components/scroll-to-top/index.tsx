'use client'

// React Imports
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

// MUI Imports
import Zoom from '@mui/material/Zoom'
import { styled } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import useScrollTrigger from '@mui/material/useScrollTrigger'
import type { Theme } from '@mui/material/styles'

interface ScrollToTopProps {
  className?: string
  children: ReactNode
}

// Respeta la muesca y la barra del sistema (guía form-factor-adaptation).
const ScrollToTopStyled = styled('div')(({ theme }) => ({
  zIndex: 'var(--mui-zIndex-fab)',
  position: 'fixed',
  insetInlineEnd: `max(${theme.spacing(10)}, env(safe-area-inset-right, 0px))`,
  insetBlockEnd: `max(${theme.spacing(14)}, env(safe-area-inset-bottom, 0px))`,
  [theme.breakpoints.down('sm')]: {
    insetInlineEnd: `max(${theme.spacing(4)}, env(safe-area-inset-right, 0px))`,
    insetBlockEnd: `max(${theme.spacing(4)}, env(safe-area-inset-bottom, 0px))`
  }
}))

const ScrollToTop = (props: ScrollToTopProps) => {
  // Props
  const { children, className } = props

  // Hooks
  // Lejos del principio: más de 400 px desplazados.
  const lejos = useScrollTrigger({
    threshold: 400,
    disableHysteresis: true
  })

  // Con histéresis, MUI devuelve true mientras el último movimiento fue hacia abajo.
  const bajando = useScrollTrigger({ threshold: 400 })

  // En móvil el botón flota sobre el texto (I-01, acta del 22/11/2026): mientras se lee
  // hacia abajo se aparta y vuelve al subir, que es cuando se quiere ir al principio.
  // En escritorio hay margen a la derecha y se comporta como siempre.
  const estrecha = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  // Si tiene el foco no se esconde: el foco no puede quedarse en un control invisible.
  const [conFoco, setConFoco] = useState(false)

  // Solo se aparta cuando se baja leyendo con el dedo o la rueda. Quien avanza con el
  // teclado (Tab, Fin, flechas) lo sigue teniendo a mano: si no, no podría alcanzarlo.
  const [conTeclado, setConTeclado] = useState(false)

  useEffect(() => {
    const teclado = () => setConTeclado(true)
    const desplazamiento = () => setConTeclado(false)

    window.addEventListener('keydown', teclado)
    window.addEventListener('wheel', desplazamiento, { passive: true })
    window.addEventListener('touchstart', desplazamiento, { passive: true })

    return () => {
      window.removeEventListener('keydown', teclado)
      window.removeEventListener('wheel', desplazamiento)
      window.removeEventListener('touchstart', desplazamiento)
    }
  }, [])

  const visible = lejos && (!estrecha || !bajando || conFoco || conTeclado)

  const handleClick = () => {
    const anchor = document.querySelector('body')

    if (anchor) {
      anchor.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <Zoom in={visible}>
      <ScrollToTopStyled
        className={className}
        onClick={handleClick}
        onFocus={() => setConFoco(true)}
        onBlur={() => setConFoco(false)}
        role='presentation'
      >
        {children}
      </ScrollToTopStyled>
    </Zoom>
  )
}

export default ScrollToTop
