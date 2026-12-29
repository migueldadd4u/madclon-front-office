'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

// MUI Imports
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'

// Component Imports
import CountUp from '@/components/dashboard/CountUp'
import BarraEntra from '@/components/dashboard/BarraEntra'
import PuntoVivo from '@/components/dashboard/PuntoVivo'
import MigaDeCapas from '@/components/dashboard/MigaDeCapas'
import CapaTresClon, { NOMBRE_PIEZA, TITULO_PIEZA } from '@/components/dashboard/CapaTresClon'
import type { PiezaCapa3 } from '@/components/dashboard/CapaTresClon'

// Hook Imports
import { useLang } from '@/lib/i18n'
import type { StrKey } from '@/lib/i18n'

// Data Imports
import { fmtCorto } from '@/lib/data'
import type { ClonePerfil, PanelData } from '@/lib/data'
import { OFICIOS_BUILD, CONEXIONES_BUILD } from '@/lib/copia-publica'

// Anatomía de un clon — el modal que se abre al pulsar su tarjeta en la Flota.
// Compone la ficha completa cruzando SOLO los JSON públicos ya exportados:
// puertas (canales), conexiones en vivo (correo/agendas × integraciones),
// rutinas de madrugada (crons por ámbito), cerebro (gateway propio) y
// peso en la orquesta (tokens 30 d). Nada sale del vault: si un dato no
// está en los JSON, la sección dice la verdad con gracia en vez de inventarlo.
// Es la CAPA 2 del panel, y no puede ser una trampa (REGLAS-COPY.md §4): se abre
// como panel lateral con la Flota viva y legible al lado en escritorio y tablet
// (a pantalla completa por debajo de 834 px, donde no cabe otra cosa), con migas
// de pan pulsables, distintivo de dueño pegado arriba al hacer scroll, salto
// lateral entre clones, el mini-mapa de la orquesta al pie de todos los modales
// (cada nodo de otro clon es un botón que salta a su anatomía sin cerrar, con
// el clon abierto señalado por halo y aria-current) y el gesto de atrás del
// navegador cableado.
// Tres piezas con dato nuevo debajo (cerebro, conexiones y rutinas) invitan a
// bajar a la CAPA 3 dentro del mismo drawer (CapaTresClon): «atrás» sube UN
// nivel, las migas crecen a tres niveles y el salto lateral ←→ conserva la
// pieza. Puertas y peso no llevan invitación: no hay dato nuevo debajo.
// Accesibilidad: foco atrapado, Esc y clic fuera suben un nivel (o cierran en
// la capa 2), el foco vuelve a la tarjeta al cerrar y al botón que abrió la
// pieza al subir de la capa 3, los nodos del mapa se activan con Enter
// (keydown) y Espacio (keyup) como un botón nativo y tienen foco visible,
// aria-labelledby con el nombre del clon (o el titular de la pieza), y
// transición desactivada con prefers-reduced-motion.

type Color = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'secondary'

// Mapas de marca por perfil — fuente única, la página de la flota los importa de aquí.
export const ICONOS_CLON: Record<string, string> = {
  clon: 'ri-robot-2-line',
  ceo: 'ri-briefcase-4-line',
  patrimonio: 'ri-bank-line',
  padre: 'ri-parent-line',
  ideas: 'ri-lightbulb-flash-line',
  licitador: 'ri-auction-line',
  tecnico: 'ri-tools-line'
}

export const COLORES_CLON: Record<string, Color> = {
  clon: 'primary',
  ceo: 'info',
  patrimonio: 'success',
  padre: 'error',
  ideas: 'warning',
  licitador: 'secondary',
  tecnico: 'info'
}

type Props = {
  clon: ClonePerfil
  datos: PanelData
  icono: string
  color: Color
  open: boolean
  onClose: () => void

  /** Capa 3: la pieza abierta, si la hay, y cómo bajar y subir de nivel. */
  pieza?: PiezaCapa3 | null
  onAbrirPieza?: (pieza: PiezaCapa3) => void
  onSubirNivel?: () => void

  /** Salto lateral entre clones hermanos, sin volver a la capa 1. */
  onAnterior?: () => void
  onSiguiente?: () => void
  posicion?: { i: number; total: number }

  /** El mini-mapa: saltar a OTRO clon desde cualquier modal, sin cerrarlo. */
  onNavegar?: (perfil: string) => void
}

const CIERRE: Record<string, StrKey> = {
  clon: 'anat_cierre_clon',
  ceo: 'anat_cierre_ceo',
  patrimonio: 'anat_cierre_patrimonio',
  padre: 'anat_cierre_padre',
  ideas: 'anat_cierre_ideas',
  licitador: 'anat_cierre_licitador',
  tecnico: 'anat_cierre_tecnico'
}

// Órbita del mini-mapa: los seis oficios alrededor del director (ángulos en grados).
const ORBITA = [
  { perfil: 'ceo', ang: 90 },
  { perfil: 'patrimonio', ang: 30 },
  { perfil: 'padre', ang: 330 },
  { perfil: 'ideas', ang: 270 },
  { perfil: 'licitador', ang: 210 },
  { perfil: 'tecnico', ang: 150 }
] as const

const MAPA_CX = 180
const MAPA_CY = 85
const MAPA_RX = 130
const MAPA_RY = 55

const Seccion = ({ icono, titulo, sub, children }: { icono: string; titulo: string; sub: string; children: ReactNode }) => (
  <section className='flex flex-col gap-1'>
    <div className='flex items-center gap-2'>
      <i className={`${icono} text-xl text-primary`} aria-hidden />
      <Typography variant='h6' component='h3'>{titulo}</Typography>
    </div>
    <Typography variant='caption' color='text.secondary'>{sub}</Typography>
    <div className='mbs-1'>{children}</div>
  </section>
)

/** Puntito rojo quieto (fallo): el estado real va siempre también en texto. */
const PuntoRojo = ({ size = 9 }: { size?: number }) => (
  <span
    aria-hidden
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      backgroundColor: 'var(--mui-palette-error-main)',
      flexShrink: 0,
      display: 'inline-block'
    }}
  />
)

// Un nodo del mini-mapa de la orquesta. Tres modos:
//   abierto        → distintivo quieto con aria-current: NO es botón ni enfocable
//   otro clon      → botón accesible (área de captura de 24 px, foco visible)
//   sin onNavegar  → círculo quieto de contexto
// El anillo .anillo-foco se enciende desde el sx del svg con :focus/:focus-visible.
const NodoMapa = ({
  perfil,
  nombre,
  x,
  y,
  radioVisual,
  etiquetaDy,
  etiquetaSize,
  etiquetaWeight,
  etiquetaPrimaria,
  abierto,
  onNavegar,
  colorNodo,
  textoPrimario,
  textoSecundario
}: {
  perfil: string
  nombre: string
  x: number
  y: number
  radioVisual: number
  etiquetaDy: number
  etiquetaSize: number
  etiquetaWeight: number
  etiquetaPrimaria?: boolean
  abierto: boolean
  onNavegar?: (perfil: string) => void
  colorNodo: string
  textoPrimario: string
  textoSecundario: string
}) => {
  const { t } = useLang()
  const boton = !abierto && Boolean(onNavegar)
  const ir = () => onNavegar?.(perfil)

  // Enter en keydown y Espacio en keyup: igual que un <button> nativo
  // (guideline "accessibility": «Enter should be a keydown handler and Space
  // should be a keyup handler», 2.1.1 Keyboard).
  const alBajarTecla = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      ir()
    } else if (e.key === ' ') {
      e.preventDefault() // sin esto la página salta al pulsar Espacio
    }
  }

  const alSoltarTecla = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === ' ') {
      e.preventDefault()
      ir()
    }
  }

  return (
    <g
      data-mapa-nodo={perfil}
      {...(abierto ? { 'aria-current': 'true' as const } : {})}
      {...(boton
        ? {
            role: 'button' as const,
            tabIndex: 0,
            'aria-label': t('anat_abrir_aria').replace('{nombre}', nombre),
            onClick: ir,
            onKeyDown: alBajarTecla,
            onKeyUp: alSoltarTecla
          }
        : {})}
    >
      {/* área de captura de 24 px de diámetro (mínimo de objetivo táctil, 2.5.8):
          un fill transparente sí recibe puntero y teclado; 'none' no */}
      <circle cx={x} cy={y} r={12} fill='transparent' />
      {/* anillo de foco: invisible hasta que el sx del svg lo enciende */}
      <circle className='anillo-foco' cx={x} cy={y} r={radioVisual + 4} fill='none' stroke={textoPrimario} strokeWidth={1.5} opacity={0} />
      <circle className='nodo-visual' cx={x} cy={y} r={radioVisual} fill={colorNodo} opacity={abierto ? 1 : 0.85} />
      <text
        x={x}
        y={y + etiquetaDy}
        textAnchor='middle'
        fontSize={etiquetaSize}
        fontWeight={etiquetaWeight}
        fill={abierto || etiquetaPrimaria ? textoPrimario : textoSecundario}
        style={{ textTransform: 'capitalize' }}
      >
        {perfil}
      </text>
    </g>
  )
}

const AnatomiaClon = ({
  clon,
  datos,
  icono,
  color,
  open,
  onClose,
  pieza,
  onAbrirPieza,
  onSubirNivel,
  onAnterior,
  onSiguiente,
  posicion,
  onNavegar
}: Props) => {
  const { lang, t } = useLang()
  const theme = useTheme()
  const estrecho = useMediaQuery('(max-width: 833px)')
  const [ahora, setAhora] = useState(() => Date.now())
  const [reduced, setReduced] = useState(false)

  // La capa 3 solo existe si la página sabe bajar y subir de nivel.
  const piezaActiva = pieza && onSubirNivel ? pieza : null

  // Botones que abren cada pieza (para devolverles el foco al subir) y título
  // de la capa 3 (para recibirlo al bajar).
  const abridores = useRef<Partial<Record<PiezaCapa3, HTMLButtonElement | null>>>({})
  const tituloC3 = useRef<HTMLHeadingElement | null>(null)
  const piezaPrevia = useRef<PiezaCapa3 | null>(null)
  const raizCapa2 = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const id = setInterval(() => setAhora(Date.now()), 30_000)

    return () => clearInterval(id)
  }, [])

  // Foco de la capa 3: al bajar, al título de la pieza (tabIndex -1, solo
  // programático); al subir, de vuelta al botón que la abrió. Si ese botón no
  // existe (deep-link a una pieza sin invitación, p. ej. conexiones vacías),
  // el foco se queda donde estaba: las migas siguen montadas y operativas.
  useEffect(() => {
    if (piezaActiva && piezaActiva !== piezaPrevia.current) {
      tituloC3.current?.focus()
    } else if (!piezaActiva && piezaPrevia.current) {
      abridores.current[piezaPrevia.current]?.focus()
    }

    piezaPrevia.current = piezaActiva
  }, [piezaActiva])

  // Flechas ← → para moverse entre clones sin salir de la capa. Con la capa 3
  // abierta el salto conserva la pieza (lo resuelve la página en `saltar`).
  // Nunca actúa dentro de un campo de texto ni con modificadores.
  useEffect(() => {
    if (!open || !onAnterior || !onSiguiente) return

    const alPulsar = (e: globalThis.KeyboardEvent) => {
      const dentroDeTexto = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement

      if (dentroDeTexto || e.metaKey || e.ctrlKey || e.altKey) return

      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        onAnterior()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        onSiguiente()
      }
    }

    window.addEventListener('keydown', alPulsar)

    return () => window.removeEventListener('keydown', alPulsar)
  }, [open, onAnterior, onSiguiente])

  // Al cambiar de clon (salto lateral o mini-mapa) el paper conserva su
  // scroll: la raíz de la capa 2 vuelve a la vista para no estrenar un clon a
  // media página. scrollIntoView sube al ancestro que scrollea (el paper,
  // blockSize 100% + overflowY auto) hasta la raíz, que vive justo tras las
  // migas: «arriba» es esa posición (las migas son sticky y no se ocultan con
  // el scroll), no necesariamente scrollTop 0. behavior 'instant' porque
  // 'auto' hereda el desplazamiento suave del usuario; y overflowAnchor 'none'
  // en el paper para que el scroll anchoring del navegador no re-ancla el
  // contenido sustituido.
  useEffect(() => {
    if (open && !piezaActiva) raizCapa2.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [clon.perfil, open, piezaActiva])

  // «hace 3 h» / «3 h ago» — mismo lenguaje que el Latido de la portada
  const haceX = (iso: string | null): string => {
    if (!iso) return t('anat_sin_senal')
    const d = new Date(iso).getTime()

    if (Number.isNaN(d)) return t('anat_sin_senal')

    const min = Math.max(0, Math.round((ahora - d) / 60_000))

    if (min < 1) return t('latido_ahora')
    if (min < 60) return lang === 'en' ? `${min} ${t('latido_min')} ${t('latido_ago')}` : `${t('latido_ago')} ${min} ${t('latido_min')}`
    if (min < 60 * 48) return lang === 'en' ? `${Math.round(min / 60)} ${t('latido_h')} ${t('latido_ago')}` : `${t('latido_ago')} ${Math.round(min / 60)} ${t('latido_h')}`

    return lang === 'en' ? `${Math.round(min / 1440)} ${t('latido_d')} ${t('latido_ago')}` : `${t('latido_ago')} ${Math.round(min / 1440)} ${t('latido_d')}`
  }

  const reemplaza = (texto: string, k: string, v: string) => texto.replace(`{${k}}`, v)

  // --- palabras: del build, no del lote (ver scripts/build-copia-publica.mjs) ---
  const oficio = OFICIOS_BUILD[clon.perfil]

  // --- conexiones en vivo: correo + agendas cruzados con integraciones ---
  // El cruce va por `clave` (derivado estable), no por el nombre: desde el
  // 13/08/2026 el nombre es copia pública curada y el del vault no se publica.
  const integraPorClave = new Map(datos.clones.integraciones.map(i => [i.clave, i]))
  const conexiones = [clon.correo, ...clon.calendarios].filter((c): c is string => Boolean(c))

  // --- rutinas: las suyas por ámbito; si no tiene, las compartidas del sistema ---
  const propias = datos.overview.crons.filter(c => c.ambito === clon.perfil)
  const rutinas = propias.length > 0 ? propias : datos.overview.crons.filter(c => c.ambito === 'global')

  // --- cerebro: su gateway; el del director es el router a secas ---
  const gateways = datos.overview.gateways ?? []
  const esRouter = clon.perfil === 'clon'
  const gateway = esRouter ? 'gateway' : `gateway-${clon.perfil}`
  const gatewayVivo = gateways.includes(gateway)

  // --- peso en la orquesta: tokens 30 d y porcentaje del sistema entero ---
  const total = datos.tokens.por_clon.reduce((s, c) => s + (c.tokens ?? 0), 0)
  const usado = datos.tokens.por_clon.find(c => c.clon === clon.perfil)?.tokens ?? 0
  const frac = total > 0 ? usado / total : 0
  const nf = new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'es-ES', { maximumFractionDigits: 1 })
  const deCada10 = Math.round(frac * 10)

  const frasePeso = deCada10 >= 1
    ? reemplaza(t('anat_peso_frase_10'), 'x', nf.format(deCada10))
    : reemplaza(t('anat_peso_frase_1000'), 'x', nf.format(Math.max(1, Math.round(frac * 1000))))

  // comparador silencioso: las barras gemelas atenuadas del resto dan escala,
  // sin interacción — solo contexto (excluye «motor» y «sin atribuir»: no son clones)
  const flotaEscala = datos.clones.clones
    .map(c => ({ perfil: c.perfil, tokens: datos.tokens.por_clon.find(p => p.clon === c.perfil)?.tokens ?? 0 }))
    .sort((a, b) => b.tokens - a.tokens)

  const tituloId = `anat-titulo-${clon.perfil}`
  const nombreDe = (perfil: string) => perfil.charAt(0).toUpperCase() + perfil.slice(1)
  const nombreVisible = nombreDe(clon.perfil)

  // El mini-mapa ilumina al clon abierto: en el centro si es el director, en
  // su puesto de la órbita si es otro (el halo y aria-current lo señalan).
  const abiertoEnOrbita = ORBITA.find(o => o.perfil === clon.perfil)

  const haloX = abiertoEnOrbita
    ? MAPA_CX + MAPA_RX * Math.cos((abiertoEnOrbita.ang * Math.PI) / 180)
    : MAPA_CX

  const haloY = abiertoEnOrbita
    ? MAPA_CY - MAPA_RY * Math.sin((abiertoEnOrbita.ang * Math.PI) / 180)
    : MAPA_CY

  // La invitación a bajar a la capa 3: un botón de verdad (≥44 px, foco visible,
  // data-capa3-abrir para el gate), no un texto que parece enlace. Solo en las
  // tres piezas con dato nuevo debajo; puertas y peso no llevan a ningún sitio.
  const invitacion = (p: PiezaCapa3) =>
    onAbrirPieza ? (
      <div className='mbs-1'>
        <Button
          size='small'
          variant='text'
          data-capa3-abrir={p}
          ref={(el: HTMLButtonElement | null) => {
            abridores.current[p] = el
          }}
          onClick={() => onAbrirPieza(p)}
          aria-label={`${t('anat_profundizar_aria').replace('{pieza}', t(NOMBRE_PIEZA[p]))} — ${nombreVisible}`}
          endIcon={<i className='ri-arrow-right-line' aria-hidden />}
          sx={{ minBlockSize: 44, paddingInline: 2, color: 'text.primary', '& i': { color: 'primary.light' } }}
        >
          {t('anat_profundizar')}
        </Button>
      </div>
    ) : null

  return (
    <Drawer
      open={open}
      onClose={piezaActiva && onSubirNivel ? onSubirNivel : onClose}
      anchor={estrecho ? 'bottom' : 'right'}
      transitionDuration={reduced ? 0 : 225}

      // Sin velo oscuro a propósito: la capa 1 sigue siendo contexto legible,
      // no un fondo apagado. El clic fuera sube un nivel (o cierra) igual.
      sx={{ '& .MuiBackdrop-root.MuiBackdrop-root': { backgroundColor: 'transparent' } }}
      slotProps={{
        paper: {
          ...({ 'data-capa': '2' } as Record<string, string>),
          role: 'dialog',
          'aria-modal': true,
          'aria-labelledby': tituloId,
          sx: {
            // El umbral es 834 px (el del eje 3), no un breakpoint de MUI: por
            // debajo no cabe nada al lado y el drawer va a pantalla completa.
            inlineSize: estrecho ? '100%' : 'min(560px, 62vw)',

            // Siempre al 100% del alto del viewport: con 'auto' el paper fijo
            // crecía con el contenido más allá de la pantalla, MUI bloqueaba el
            // scroll del body y lo que quedaba bajo el pliegue era inalcanzable
            // por ratón (cazado en producción el 01/12/2026 a 1440 px).
            blockSize: '100%',
            overflowY: 'auto',

            // El scroll anchoring del navegador re-ancla el scroll tras cambiar
            // de clon (el contenido se sustituye y Chromium conserva la posición
            // relativa), anulando el «vuelve arriba» del salto: fuera, aquí el
            // que manda es el efecto de clon.perfil.
            overflowAnchor: 'none',
            boxShadow: 24,
            borderStartStartRadius: { xs: 0, md: 8 },
            borderEndStartRadius: { xs: 0, md: 8 }
          }
        }
      }}
    >
      {/* 1-2-4 de la regla de capas: dónde estoy, de quién es, cómo me muevo.
          Con la capa 3 abierta las migas crecen un nivel y «volver» sube UNO. */}
      <MigaDeCapas
        niveles={
          piezaActiva && onSubirNivel
            ? [
                { nombre: t('capa_flota'), capa: t('capa_1'), alSubir: onClose },
                { nombre: nombreVisible, capa: t('capa_2'), alSubir: onSubirNivel },
                { nombre: t(TITULO_PIEZA[piezaActiva]), capa: t('capa_3') }
              ]
            : [
                { nombre: t('capa_flota'), capa: t('capa_1'), alSubir: onClose },
                { nombre: nombreVisible, capa: t('capa_2') }
              ]
        }
        dueno={nombreVisible}
        icono={icono}
        color={color}
        alSubir={piezaActiva && onSubirNivel ? onSubirNivel : onClose}
        alAnterior={onAnterior}
        alSiguiente={onSiguiente}
        posicion={posicion}
      />

      {piezaActiva ? (

        /* ——— CAPA 3: lo que hay debajo de la pieza ——— */
        <div key={piezaActiva} data-capa='3' className='fo-capa3-entra flex flex-col gap-4 plb-5 pli-5 sm:pli-6'>
          <Typography
            variant='h5'
            component='h3'
            id={tituloId}
            tabIndex={-1}
            ref={tituloC3}
            sx={{ outline: 'none' }}
          >
            {t(TITULO_PIEZA[piezaActiva])}
          </Typography>
          <CapaTresClon pieza={piezaActiva} clon={clon} datos={datos} color={color} ahora={ahora} />
        </div>
      ) : (

      /* ——— CAPA 2: la anatomía entera ——— */
      <div ref={raizCapa2} className='flex flex-col gap-5 plb-5 pli-5 sm:pli-6'>
        {/* cabecera: nombre, oficio y misión */}
        <div className='flex items-start gap-3'>
          <div className='flex-auto'>
            <Typography variant='h5' id={tituloId} className='capitalize'>{nombreVisible}</Typography>
            <Typography variant='body2' color='text.secondary'>
              {lang === 'en' ? oficio?.en_rol : oficio?.es_rol}
            </Typography>
          </div>
        </div>

        {(lang === 'en' ? oficio?.en_mision : oficio?.es_mision) && (
          <Typography variant='body2' color='text.secondary'>
            {lang === 'en' ? oficio?.en_mision : oficio?.es_mision}
          </Typography>
        )}

        <Typography variant='body2' color='text.secondary'>
          <em>{t('anat_quees')}</em>
        </Typography>

        <Divider />

        {/* a. sus puertas */}
        <Seccion icono='ri-door-open-line' titulo={t('anat_puertas')} sub={t('anat_puertas_sub')}>
          <div className='flex flex-wrap gap-1'>
            {clon.canales.map(canal => (
              <Chip key={canal} size='small' variant='outlined' label={canal} />
            ))}
          </div>
        </Seccion>

        <Divider />

        {/* b. sus conexiones, en vivo */}
        <Seccion icono='ri-pulse-line' titulo={t('anat_conexiones')} sub={t('anat_conexiones_sub')}>
          {conexiones.length > 0 ? (
            <ul className='flex flex-col gap-2' style={{ margin: 0, padding: 0, listStyle: 'none' }}>
              {conexiones.map(clave => {
                const integ = integraPorClave.get(clave)
                const ok = integ?.estado?.includes('🟢') ?? false

                const estadoTexto = integ
                  ? ok
                    ? t('anat_senal').replace('{x}', haceX(integ.ultimo_ok))
                    : (integ.estado || t('anat_sin_senal')).replace(/^[🔴🟢⚪]\s*/u, '')
                  : t('anat_sin_senal')

                // Sin bloque en conexiones.md la fila sale sin nombre, nunca con
                // el del vault: mejor una conexión anónima que una filtrada.
                const publico = CONEXIONES_BUILD[clave]
                const nombre = (lang === 'en' ? publico?.en_nombre : publico?.es_nombre) ?? t('anat_conexion_sin_nombre')

                return (
                  <li key={clave} className='flex items-center gap-2'>
                    {ok ? <PuntoVivo /> : <PuntoRojo />}
                    <Typography variant='body2' className='flex-auto'>{nombre}</Typography>
                    <Typography variant='caption' color='text.secondary' className='font-mono'>{estadoTexto}</Typography>
                  </li>
                )
              })}
            </ul>
          ) : (
            <Typography variant='body2' color='text.secondary'>
              {reemplaza(t('anat_sin_conexiones'), 'canales', clon.canales.join(', '))}
            </Typography>
          )}
          {/* solo si hay conexiones que mirar debajo: la invitación nunca miente */}
          {conexiones.length > 0 && invitacion('conexiones')}
        </Seccion>

        <Divider />

        {/* c. sus rutinas de madrugada */}
        <Seccion icono='ri-moon-clear-line' titulo={t('anat_rutinas')} sub={t('anat_rutinas_sub')}>
          {propias.length === 0 && (
            <Typography variant='body2' color='text.secondary' className='mbe-1'>
              {t('anat_rutinas_compartidas')}
            </Typography>
          )}
          <ul className='flex flex-col gap-2' style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            {rutinas.map(r => {
              const ok = r.estado === 'ok'

              return (
                <li key={r.nombre} className='flex items-center gap-2'>
                  {ok ? <PuntoVivo /> : <PuntoRojo />}
                  <Typography variant='body2' className='flex-auto'>{r.nombre}</Typography>
                  <Typography variant='caption' color='text.secondary' className='font-mono'>
                    {reemplaza(t('anat_rutina_ultima'), 'x', r.ultima)}
                  </Typography>
                </li>
              )
            })}
          </ul>
          {invitacion('rutinas')}
        </Seccion>

        <Divider />

        {/* d. su cerebro */}
        <Seccion icono='ri-brain-line' titulo={t('anat_cerebro')} sub=''>
          <div className='flex flex-col gap-2'>
            <div>
              <Chip
                size='small'
                color={gatewayVivo ? color : 'default'}
                variant='tonal'
                label={<span className='font-mono'>{gateway}</span>}
              />
            </div>
            <Typography variant='body2' color='text.secondary'>
              {gatewayVivo
                ? reemplaza(t(esRouter ? 'anat_cerebro_router' : 'anat_cerebro_texto'), 'gateway', gateway)
                : t('anat_cerebro_ausente')}
            </Typography>
          </div>
          {invitacion('cerebro')}
        </Seccion>

        <Divider />

        {/* e. su peso en la orquesta */}
        <Seccion icono='ri-scales-3-line' titulo={t('anat_peso')} sub={reemplaza(t('anat_peso_sub'), 'pct', nf.format(frac * 100))}>
          <div className='flex flex-col gap-2'>
            <Typography variant='h6' className='font-mono'>
              <CountUp to={usado} format={fmtCorto} /> {t('flota_tokens')}
            </Typography>
            <BarraEntra
              value={Math.max(frac * 100, usado > 0 ? 2 : 0)}
              color={color}
              label={`${nombreVisible} — ${t('anat_peso')}: ${fmtCorto(usado)} ${t('flota_tokens')} (${nf.format(frac * 100)} %)`}
            />
            <Typography variant='body2' color='text.secondary'>{frasePeso}</Typography>

            {/* barras gemelas atenuadas: la escala de la orquesta entera */}
            <div className='flex flex-col gap-1 mbs-2'>
              <Typography variant='caption' color='text.secondary'>{t('anat_peso_escala')}</Typography>
              {flotaEscala.map(f => {
                const esSel = f.perfil === clon.perfil
                const fPct = total > 0 ? (f.tokens / total) * 100 : 0

                return (
                  <div key={f.perfil} className='flex items-center gap-2' style={{ opacity: esSel ? 1 : 0.4 }}>
                    <Typography
                      variant='caption'
                      className='capitalize'
                      color={esSel ? 'text.primary' : 'text.secondary'}
                      sx={{ minWidth: 76, fontWeight: esSel ? 600 : 400 }}
                    >
                      {f.perfil}
                    </Typography>
                    <div className='flex-auto'>
                      <BarraEntra
                        value={Math.max(fPct, f.tokens > 0 ? 1 : 0)}
                        color={COLORES_CLON[f.perfil] ?? 'primary'}
                        label={`${f.perfil}: ${nf.format(fPct)} %`}
                      />
                    </div>
                    <Typography variant='caption' color='text.secondary' className='font-mono' sx={{ minWidth: 48, textAlign: 'right' }}>
                      {nf.format(fPct)} %
                    </Typography>
                  </div>
                )
              })}
            </div>
          </div>
        </Seccion>

        <Divider />

        {/* frase de cierre de marca — el carácter del clon en una línea */}
        <Typography
          variant='body1'
          component='p'
          sx={{
            fontStyle: 'italic',
            fontWeight: 600,
            background: 'linear-gradient(90deg, #7A7FFF, #4E8FE8, #06C9A8)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent'
          }}
        >
          {t(CIERRE[clon.perfil] ?? 'anat_cierre_clon')}
        </Typography>

        {/* mini-mapa de la orquesta — al pie de TODOS los modales: «el director
            coordina a los demás» se ve sin leer, y cada nodo de otro clon es un
            botón que salta a su anatomía sin cerrar el drawer. El clon abierto
            ni es botón: lo señalan el halo y aria-current. */}
        <>
          <Divider />
          <Seccion
            icono='ri-organization-chart'
            titulo={t('anat_mapa_titulo')}
            sub={t('anat_mapa_sub').replace('{n}', String(ORBITA.length))}
          >
            <Box
              component='svg'
              viewBox='0 0 360 170'
              role='group'
              aria-label={t('anat_mapa_aria').replace('{n}', String(ORBITA.length))}
              sx={{
                inlineSize: '100%',
                maxInlineSize: 420,
                display: 'block',
                mx: 'auto',

                // nodos botón: cursor, foco visible y realce al pasar/focalizar
                '& g[data-mapa-nodo][role="button"]': { cursor: 'pointer', outline: 'none' },
                '& g[data-mapa-nodo][role="button"] .anillo-foco': { transition: 'opacity 120ms ease' },
                '& g[data-mapa-nodo][role="button"]:is(:focus, :focus-visible) .anillo-foco': { opacity: 1 },
                '& g[data-mapa-nodo][role="button"]:is(:hover, :focus-visible) .nodo-visual': { opacity: 1 }
              }}
            >
              <defs>
                <linearGradient id='anat-orbita' x1='0' y1='0' x2='1' y2='1'>
                  <stop offset='0%' stopColor='#7A7FFF' />
                  <stop offset='100%' stopColor='#06C9A8' />
                </linearGradient>
              </defs>
              <style>{'@keyframes anat-nodo-pulso { 0% { opacity: .8; transform: scale(1); } 70% { opacity: 0; transform: scale(2.4); } 100% { opacity: 0; transform: scale(2.4); } }'}</style>
              {ORBITA.map(o => {
                const rad = (o.ang * Math.PI) / 180
                const x = MAPA_CX + MAPA_RX * Math.cos(rad)
                const y = MAPA_CY - MAPA_RY * Math.sin(rad)

                return <line key={`linea-${o.perfil}`} x1={MAPA_CX} y1={MAPA_CY} x2={x} y2={y} stroke='url(#anat-orbita)' strokeWidth={1.2} opacity={0.45} />
              })}
              {/* halo del clon abierto — quieto con prefers-reduced-motion; el key
                  reinicia la animación al cambiar de clon */}
              <circle
                key={`halo-${clon.perfil}`}
                cx={haloX}
                cy={haloY}
                r={10}
                fill='none'
                stroke={theme.palette.primary.main}
                strokeWidth={1.5}
                style={{
                  transformOrigin: `${haloX}px ${haloY}px`,
                  animation: reduced ? 'none' : 'anat-nodo-pulso 2.4s ease-out infinite'
                }}
              />
              {/* el director: botón cuando el modal es de otro clon */}
              <NodoMapa
                perfil='clon'
                nombre='Clon'
                x={MAPA_CX}
                y={MAPA_CY}
                radioVisual={10}
                etiquetaDy={26}
                etiquetaSize={10}
                etiquetaWeight={600}
                etiquetaPrimaria
                abierto={esRouter}
                onNavegar={onNavegar}
                colorNodo={theme.palette.primary.main}
                textoPrimario={theme.palette.text.primary}
                textoSecundario={theme.palette.text.secondary}
              />
              {ORBITA.map(o => {
                const rad = (o.ang * Math.PI) / 180
                const x = MAPA_CX + MAPA_RX * Math.cos(rad)
                const y = MAPA_CY - MAPA_RY * Math.sin(rad)

                return (
                  <NodoMapa
                    key={`nodo-${o.perfil}`}
                    perfil={o.perfil}
                    nombre={nombreDe(o.perfil)}
                    x={x}
                    y={y}
                    radioVisual={6}
                    etiquetaDy={o.ang === 90 ? -12 : 18}
                    etiquetaSize={9}
                    etiquetaWeight={o.perfil === clon.perfil ? 600 : 400}
                    abierto={o.perfil === clon.perfil}
                    onNavegar={onNavegar}
                    colorNodo={theme.palette[COLORES_CLON[o.perfil] ?? 'primary'].main}
                    textoPrimario={theme.palette.text.primary}
                    textoSecundario={theme.palette.text.secondary}
                  />
                )
              })}
            </Box>
            {/* la pista solo aparece cuando el mapa de verdad navega */}
            {onNavegar && (
              <Typography
                variant='caption'
                color='text.secondary'
                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, mbs: 1 }}
              >
                <i className='ri-cursor-line' aria-hidden style={{ fontSize: '0.75rem' }} />
                {t('anat_mapa_pista')}
              </Typography>
            )}
          </Seccion>
        </>
      </div>
      )}
    </Drawer>
  )
}

export default AnatomiaClon
