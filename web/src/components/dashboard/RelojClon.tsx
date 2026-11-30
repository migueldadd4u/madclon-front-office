'use client'

// El reloj de misión: los días, horas, minutos y segundos que el clon lleva
// despierto, corriendo en vivo delante del visitante. Nace del mismo dato que
// la tarjeta «días de vida» (overview.historia.nacimiento o el primer capítulo
// de la línea de tiempo): ni una cifra escrita a mano.
//
// Accesibilidad y batería (cotejo con Modern Web Guidance, 30/11/2026):
// - Los dígitos que corren van aria-hidden; el lector de pantalla recibe una
//   frase quieta con los días y la fecha de nacimiento (role='status').
// - El reloj es información en tiempo real (esencial, excepción de WCAG 2.2.2);
//   aun así, con prefers-reduced-motion se quita la unidad de segundos y el
//   latido, y el paso baja a medio minuto — la tarjeta se queda calmada.
// - El intervalo SOLO corre cuando la tarjeta está en pantalla
//   (IntersectionObserver) y la pestaña es visible (visibilitychange): fuera de
//   vista o en segundo plano, ni un tick (guía efficient-background-processing).
// - Los dígitos usan tabular-nums para que el ancho no baile al cambiar.

// React Imports
import { useEffect, useRef, useState } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import { visuallyHidden } from '@mui/utils'

// Hook Imports
import { useLang } from '@/lib/i18n'
import type { Lang } from '@/lib/i18n'

// Data Imports
import { fmt } from '@/lib/data'

type Props = { nacimientoISO: string }

const reemplaza = (plantilla: string, valores: Record<string, string>) =>
  Object.entries(valores).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, v), plantilla)

const fechaLarga = (iso: string, lang: Lang) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

/** Descompone el tiempo despierto en sus cuatro unidades. */
const partes = (ms: number) => ({
  dias: Math.floor(ms / 86_400_000),
  horas: Math.floor(ms / 3_600_000) % 24,
  min: Math.floor(ms / 60_000) % 60,
  seg: Math.floor(ms / 1_000) % 60
})

const RelojClon = ({ nacimientoISO }: Props) => {
  const { lang, t } = useLang()
  const nacimiento = new Date(`${nacimientoISO}T00:00:00`).getTime()

  // null hasta montar: el HTML del build y el primer pintado coinciden siempre.
  const [ahora, setAhora] = useState<number | null>(null)
  const [calmo, setCalmo] = useState(false)
  const raiz = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    setCalmo(reducido)

    const paso = reducido ? 30_000 : 1_000
    let id: number | null = null

    const arrancar = () => {
      if (id !== null) return
      setAhora(Date.now())
      id = window.setInterval(() => setAhora(Date.now()), paso)
    }

    const parar = () => {
      if (id !== null) window.clearInterval(id)
      id = null
    }

    // Solo late cuando se ve y la pestaña está delante.
    const observador = new IntersectionObserver(entradas => {
      for (const entrada of entradas) {
        if (entrada.isIntersecting && !document.hidden) arrancar()
        else if (!entrada.isIntersecting) parar()
      }
    })

    const alCambiarVisibilidad = () => (document.hidden ? parar() : arrancar())

    if (raiz.current) observador.observe(raiz.current)
    document.addEventListener('visibilitychange', alCambiarVisibilidad)

    return () => {
      observador.disconnect()
      document.removeEventListener('visibilitychange', alCambiarVisibilidad)
      parar()
    }
  }, [])

  const p = partes(Math.max(0, (ahora ?? nacimiento) - nacimiento))

  const unidades: { valor: string; etiqueta: string }[] = [
    { valor: fmt(p.dias), etiqueta: t('reloj_u_dias') },
    { valor: String(p.horas), etiqueta: t('reloj_u_horas') },
    { valor: String(p.min), etiqueta: t('reloj_u_min') }
  ]

  if (!calmo) unidades.push({ valor: String(p.seg), etiqueta: t('reloj_u_seg') })

  return (
    <Card ref={raiz}>
      <CardContent
        className='flex flex-col gap-3'
        role='status'
        aria-label={reemplaza(t('reloj_sr'), { dias: fmt(p.dias), fecha: fechaLarga(nacimientoISO, lang) })}
      >
        <Box className='flex items-center gap-2' aria-hidden>
          <Box
            component='span'
            sx={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              bgcolor: 'success.main',
              animation: 'latido-pulso 1.8s ease-out infinite',
              '@keyframes latido-pulso': {
                '0%': { boxShadow: '0 0 0 0 rgba(86, 202, 118, 0.55)' },
                '70%': { boxShadow: '0 0 0 9px rgba(86, 202, 118, 0)' },
                '100%': { boxShadow: '0 0 0 0 rgba(86, 202, 118, 0)' }
              },
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' }
            }}
          />
          <Typography component='h2' variant='h6'>
            {t('reloj_titulo')}
          </Typography>
        </Box>

        <Box className='flex flex-wrap items-end gap-x-8 gap-y-3' aria-hidden>
          {unidades.map(u => (
            <Box key={u.etiqueta} className='flex flex-col'>
              <Typography
                variant='h4'
                className='font-mono'
                sx={{ fontVariantNumeric: 'tabular-nums', minBlockSize: '1.25em' }}
              >
                {ahora === null ? '···' : u.valor}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {u.etiqueta}
              </Typography>
            </Box>
          ))}
        </Box>

        <Typography variant='body2' color='text.secondary' aria-hidden>
          {reemplaza(t('reloj_caption'), { fecha: fechaLarga(nacimientoISO, lang) })}
        </Typography>

        {/* La frase quieta que nombra la tarjeta para lectores de pantalla. */}
        <Typography component='span' sx={visuallyHidden}>
          {reemplaza(t('reloj_sr'), { dias: fmt(p.dias), fecha: fechaLarga(nacimientoISO, lang) })}
        </Typography>
      </CardContent>
    </Card>
  )
}

export default RelojClon
