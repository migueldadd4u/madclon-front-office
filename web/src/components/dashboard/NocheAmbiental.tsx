'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// MUI Imports
import IconButton from '@mui/material/IconButton'

// Hook Imports
import { useLang } from '@/lib/i18n'

// «Noche ambiental» — fondo vivo de la franja «Esta noche, mientras Miguel
// dormía». Mismo patrón que HeroAmbiental (bienvenida), en tres capas:
//  1. Póster estático (siempre presente): cielo nocturno con luna suave y
//     auroras teal, generado por exporter/noche_poster.py.
//  2. Estrellas titilando en canvas: solo alpha, sin layout. Se apagan con
//     prefers-reduced-motion, con la franja fuera de pantalla
//     (IntersectionObserver, guía efficient-background-processing), con la
//     pestaña oculta, cuando el vídeo toma el relevo y con el botón de pausa.
//  3. Slot de vídeo opcional: /media/noche-loop.webm|mp4 + flag "noche" en
//     /media/manifest.json. Sin flag, el vídeo ni se pide por red.
// El fondo es decorativo (aria-hidden). El control de pausa va FUERA de esa
// capa, es bilingüe y alcanzable con teclado (guía motion, WCAG 2.2.2).

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

const NocheAmbiental = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const raizRef = useRef<HTMLDivElement>(null)
  const [hayVideo, setHayVideo] = useState(false)
  const [videoListo, setVideoListo] = useState(false)
  const [videoFallo, setVideoFallo] = useState(false)
  const [pausado, setPausado] = useState(false)

  const [quieto, setQuieto] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  const { lang } = useLang()
  const etiquetaPausa = lang === 'en' ? 'Pause the moving sky' : 'Parar el movimiento del cielo'
  const etiquetaSigue = lang === 'en' ? 'Resume the moving sky' : 'Reanudar el movimiento del cielo'

  // prefers-reduced-motion: sin canvas animado ni vídeo; el póster basta
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')

    setQuieto(mq.matches)
    const alCambiar = (e: MediaQueryListEvent) => setQuieto(e.matches)

    mq.addEventListener('change', alCambiar)

    return () => mq.removeEventListener('change', alCambiar)
  }, [])

  // ¿Hay clip? Manda media/manifest.json (committed): "noche": true lo activa
  useEffect(() => {
    if (quieto) return

    let cancelado = false

    fetch(`${BASE}/media/manifest.json`)
      .then(r => (r.ok ? r.json() : null))
      .then(j => !cancelado && setHayVideo(j?.noche === true))
      .catch(() => {})

    return () => {
      cancelado = true
    }
  }, [quieto])

  // Pausar el vídeo por elección de MAD, al salir de pantalla o al ocultarse
  // la pestaña. El observador nace con el vídeo, no tras canplay: así autoplay
  // no se le escapa una reproducción fuera de pantalla mientras carga.
  useEffect(() => {
    const v = videoRef.current
    const raiz = raizRef.current

    if (!v || !raiz || !hayVideo || quieto) return

    let enPantalla = false

    const sincroniza = () => {
      if (!pausado && enPantalla && !document.hidden) void v.play().catch(() => {})
      else v.pause()
    }

    const io = new IntersectionObserver(
      entradas => {
        enPantalla = entradas.some(e => e.isIntersecting)
        sincroniza()
      },
      { rootMargin: '200px 0px' }
    )

    io.observe(raiz)
    document.addEventListener('visibilitychange', sincroniza)
    sincroniza()

    return () => {
      v.pause()
      io.disconnect()
      document.removeEventListener('visibilitychange', sincroniza)
    }
  }, [hayVideo, quieto, pausado])

  // Estrellas titilando: el rAF se CANCELA de verdad fuera de pantalla, con
  // pestaña oculta, con vídeo activo o cuando MAD para el movimiento.
  useEffect(() => {
    if (quieto || videoListo || pausado) return

    const canvas = canvasRef.current

    if (!canvas) return

    const ctx = canvas.getContext('2d')

    if (!ctx) return

    let raf = 0
    let corriendo = false
    let enPantalla = false
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const medir = () => {
      const { clientWidth: w, clientHeight: h } = canvas

      canvas.width = Math.max(1, Math.round(w * dpr))
      canvas.height = Math.max(1, Math.round(h * dpr))
    }

    medir()
    const ro = new ResizeObserver(medir)

    ro.observe(canvas)

    // 26 estrellas con posición y fase propias, sembradas de forma estable
    const estrellas = Array.from({ length: 26 }, (_, i) => ({
      x: ((i * 137.508) % 100) / 100,
      y: ((i * 61.803) % 100) / 100,
      r: 0.8 + ((i * 7) % 10) / 12,
      fase: i * 0.7
    }))

    const pintar = (ms: number) => {
      if (!corriendo) return

      const t = ms / 1000
      const w = canvas.width
      const h = canvas.height

      ctx.clearRect(0, 0, w, h)

      for (const e of estrellas) {
        const a = 0.25 + (Math.sin(t * 0.6 + e.fase) + 1) * 0.3

        ctx.fillStyle = `rgba(230,236,255,${a.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(e.x * w, e.y * h * 0.9, e.r * dpr, 0, Math.PI * 2)
        ctx.fill()
      }

      raf = requestAnimationFrame(pintar)
    }

    const sincroniza = () => {
      const debeCorrer = enPantalla && !document.hidden

      if (debeCorrer === corriendo) return

      corriendo = debeCorrer
      cancelAnimationFrame(raf)
      if (corriendo) raf = requestAnimationFrame(pintar)
    }

    const io = new IntersectionObserver(
      entradas => {
        enPantalla = entradas.some(e => e.isIntersecting)
        sincroniza()
      },
      { rootMargin: '200px 0px' }
    )

    if (raizRef.current) io.observe(raizRef.current)
    document.addEventListener('visibilitychange', sincroniza)

    return () => {
      corriendo = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', sincroniza)
    }
  }, [quieto, videoListo, pausado])

  return (
    <>
      <div ref={raizRef} aria-hidden='true' className='absolute inset-0 overflow-hidden' style={{ borderRadius: 'inherit' }}>
        {/* 1 · Póster estático: base en todos los casos */}
        <div
          className='absolute inset-0'
          style={{
            backgroundImage: `url(${BASE}/images/noche-ambiental.png)`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        />
        {/* 2 · Estrellas vivas (se apagan solas cuando el vídeo toma el relevo) */}
        <canvas ref={canvasRef} className='absolute inset-0 bs-full is-full' style={{ opacity: videoListo ? 0 : 1 }} />
        {/* 3 · Clip bajo la franja: carga diferida y dimensiones explícitas.
            Safari/Firefox ignoran loading=lazy; preload=metadata limita su
            descarga inicial y el IntersectionObserver frena la reproducción. */}
        {hayVideo && !quieto && !videoFallo && (
          <video
            ref={videoRef}
            muted
            loop
            autoPlay
            playsInline
            {...{ loading: 'lazy' as const }}
            width={1280}
            height={512}
            preload='metadata'
            disablePictureInPicture
            tabIndex={-1}
            poster={`${BASE}/images/noche-ambiental.png`}
            onCanPlay={() => setVideoListo(true)}
            onError={() => {
              setVideoFallo(true)
              setVideoListo(false)
            }}
            className='absolute inset-0 bs-full is-full object-cover'
            style={{ opacity: videoListo ? 1 : 0, transition: 'opacity 1.2s ease-in' }}
          >
            <source src={`${BASE}/media/noche-loop.webm`} type='video/webm' />
            <source src={`${BASE}/media/noche-loop.mp4`} type='video/mp4' />
          </video>
        )}
        {/* Velo de legibilidad: conserva el tinte indigo→teal de la franja y el
            texto manda. El papel del tema tapa lo suficiente para el contraste AA. */}
        <div
          className='absolute inset-0'
          style={{
            background:
              'linear-gradient(120deg, color-mix(in srgb, var(--mui-palette-background-paper) 90%, transparent) 0%, color-mix(in srgb, var(--mui-palette-background-paper) 80%, transparent) 55%, color-mix(in srgb, var(--mui-palette-background-paper) 62%, transparent) 100%)'
          }}
        />
      </div>
      {hayVideo && !quieto && !videoFallo && (
        <IconButton
          type='button'
          onClick={() => setPausado(p => !p)}
          aria-label={pausado ? etiquetaSigue : etiquetaPausa}
          title={pausado ? etiquetaSigue : etiquetaPausa}
          sx={{
            position: 'absolute',
            insetBlockStart: 8,
            insetInlineEnd: 8,
            zIndex: 1,
            inlineSize: 44,
            blockSize: 44,
            color: 'text.primary',
            backgroundColor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            '&:hover': { backgroundColor: 'action.hover' }
          }}
        >
          <i className={pausado ? 'ri-play-fill' : 'ri-pause-fill'} aria-hidden='true' />
        </IconButton>
      )}
    </>
  )
}

export default NocheAmbiental
