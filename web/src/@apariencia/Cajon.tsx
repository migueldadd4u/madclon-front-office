'use client'

// El cajón «Apariencia». No es modal: la gracia es ver la página cambiar mientras se
// elige. A un lado en el escritorio, abajo en el móvil.

import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Portal from '@mui/material/Portal'
import Slider from '@mui/material/Slider'
import { styled } from '@mui/material/styles'
import Switch from '@mui/material/Switch'
import Typography from '@mui/material/Typography'

import { useSettings } from '@core/hooks/useSettings'

import { ID_CAJON, useApariencia } from './Contexto'
import { CampoColor, Muestra, Opciones } from './controles'
import { COLORES, coloresUsados, componer, ids, limpiar, moverBloque, pilaDeLetra, TAMANO } from './nucleo'
import type { Apariencia, Letra } from './nucleo'
import { ordenarBloques } from './orden'
import { TEXTOS } from './textos'
import type { Idioma } from './textos'

const Panel = styled(Paper)(({ theme }) => ({
  position: 'fixed',
  zIndex: theme.zIndex.modal - 10,
  insetBlock: 0,
  insetInlineEnd: 0,
  inlineSize: 'min(25rem, 100vw)',
  display: 'flex',
  flexDirection: 'column',
  borderRadius: 0,
  borderInlineStart: '1px solid var(--mui-palette-divider)',
  boxShadow: 'var(--mui-customShadows-xl)',
  animation: 'clon-cajon-lado 180ms ease-out',
  '@keyframes clon-cajon-lado': { from: { transform: 'translateX(2rem)', opacity: 0 } },
  '@keyframes clon-cajon-abajo': { from: { transform: 'translateY(2rem)', opacity: 0 } },
  [theme.breakpoints.down('sm')]: {
    insetBlockStart: 'auto',
    inlineSize: '100%',
    blockSize: '58vh',
    '@supports (height: 1svh)': { blockSize: '58svh' },
    borderInlineStart: 0,
    borderBlockStart: '1px solid var(--mui-palette-divider)',
    borderStartStartRadius: 16,
    borderStartEndRadius: 16,
    animationName: 'clon-cajon-abajo'
  },
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  '@media print': { display: 'none' }
}))

const Contenido = styled('div')({
  flex: 1,
  minBlockSize: 0,
  overflowY: 'auto',
  overscrollBehavior: 'contain',
  paddingInline: '1.25rem',
  paddingBlockEnd: 'max(1.25rem, env(safe-area-inset-bottom))',

  // Lo que en este ancho no cambiaría nada, no se ofrece.
  '@media (max-width: 1199px)': { '& .solo-con-menu': { display: 'none' } },
  '@media (max-width: 1440px)': { '& .solo-en-ancho': { display: 'none' } }
})

const Plegable = styled('details')({
  borderBlockEnd: '1px solid var(--mui-palette-divider)',
  '& > summary': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    minBlockSize: 48,
    cursor: 'pointer',
    listStyle: 'none',
    color: 'var(--mui-palette-text-primary)'
  },
  '& > summary::-webkit-details-marker': { display: 'none' },
  '& > summary:focus-visible': { outline: '2px solid var(--mui-palette-primary-main)', outlineOffset: -2 },
  '&[open] > summary > i': { transform: 'rotate(180deg)' },
  '& > div': { display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingBlock: '0.25rem 1.25rem' }
})

const Seccion = ({ titulo, abierta, children }: { titulo: string; abierta?: boolean; children: ReactNode }) => (
  <Plegable open={abierta}>
    <summary>
      <Typography component='h3' variant='subtitle1' sx={{ fontWeight: 600 }}>
        {titulo}
      </Typography>
      <i className='ri-arrow-down-s-line' aria-hidden />
    </summary>
    <div>{children}</div>
  </Plegable>
)

const CASA = 'casa'
const OTRO = 'otro'

const CLASE_CONTRASTE = 'fo-contraste'
const CLAVE_CONTRASTE = 'madclon-contraste'

const contrastePuesto = () => document.documentElement.classList.contains(CLASE_CONTRASTE)

/** El alto contraste de siempre: misma clase y misma clave, para no perder el de nadie. */
const ponerContraste = (activo: boolean) => {
  document.documentElement.classList.toggle(CLASE_CONTRASTE, activo)

  try {
    localStorage.setItem(CLAVE_CONTRASTE, activo ? '1' : '0')
  } catch {
    // Sin almacenamiento dura lo que dure la visita.
  }
}

/** Referencia y no efecto: el portal monta su contenido después de los efectos del cajón. */
const recibirFoco = (titulo: HTMLElement | null) => titulo?.focus({ preventScroll: true })

type CamposDeLetra = Pick<Apariencia, 'letra' | 'tamano' | 'trazo' | 'espaciado' | 'colorTexto' | 'colorTitulos'>

const SIN_LETRA = { letra: null, tamano: null, trazo: null, espaciado: null, colorTexto: null, colorTitulos: null }

const PREAJUSTES: Record<'comoda' | 'contraste', { campos: CamposDeLetra; contraste: boolean }> = {
  comoda: { campos: { letra: 'legible', tamano: 110, espaciado: 'amplio', colorTexto: '#333333', colorTitulos: '#1A1A1A' }, contraste: false },
  contraste: { campos: { letra: 'sistema', tamano: 115, colorTexto: '#000000', colorTitulos: '#000000' }, contraste: true }
}

/** El preajuste que coincide con lo puesto, si hay alguno. */
const preajusteDe = (a: Apariencia, contraste: boolean) => {
  const igual = (campos: CamposDeLetra) => (Object.keys(SIN_LETRA) as (keyof CamposDeLetra)[]).every(c => a[c] === campos[c])

  if (igual({}) && !contraste) return CASA

  return (['comoda', 'contraste'] as const).find(p => PREAJUSTES[p].contraste === contraste && igual(PREAJUSTES[p].campos)) ?? null
}

/** `null` en un campo lo devuelve a lo de la casa. */
type Cambio = { [C in keyof Apariencia]?: Apariencia[C] | null }

const useCambios = () => {
  const { config, ultima, poner } = useApariencia()

  return {
    cambiar: (parte: Cambio) => poner(componer(limpiar({ ...ultima(), ...parte }), config)),
    restablecer: () => poner(componer({}, config))
  }
}

const Bloques = ({ idioma }: { idioma: Idioma }) => {
  const t = TEXTOS[idioma]
  const { apariencia, bloques } = useApariencia()
  const { cambiar } = useCambios()
  const [aviso, setAviso] = useState('')
  const lista = useRef<HTMLUListElement>(null)
  const enfocar = useRef<string | null>(null)

  const orden = ordenarBloques(bloques.map(b => b.id), apariencia.orden)
  const escondidos = apariencia.escondidos ?? []

  // Al recolocar la fila el navegador puede soltar el foco: se devuelve al mismo botón.
  useEffect(() => {
    if (!enfocar.current) return

    lista.current?.querySelector<HTMLButtonElement>(`[data-mover="${enfocar.current}"]`)?.focus()
    enfocar.current = null
  })

  const mover = (id: string, titulo: string, paso: 1 | -1) => {
    const nuevo = moverBloque(orden, id, paso)
    const puesto = nuevo.indexOf(id)

    if (puesto === orden.indexOf(id)) return

    enfocar.current = `${id}:${paso}`
    cambiar({ orden: nuevo })
    setAviso(t.movido(titulo, puesto + 1, nuevo.length))
  }

  return (
    <Seccion titulo={t.portada}>
      <Typography variant='body2'>{t.portadaAyuda}</Typography>
      <ul ref={lista} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {orden.map((id, i) => {
          const bloque = bloques.find(b => b.id === id)

          if (!bloque) return null

          return (
            <li key={id} data-orden={id} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <FormControlLabel
                sx={{ flex: 1, minInlineSize: 0, marginInlineEnd: 0 }}
                label={bloque.titulo}
                control={
                  <Switch
                    size='small'
                    checked={bloque.fijo || !escondidos.includes(id)}
                    disabled={bloque.fijo}
                    slotProps={{ input: { 'aria-label': t.ver(bloque.titulo) } }}
                    onChange={(_, ver) => cambiar({ escondidos: ver ? escondidos.filter(e => e !== id) : [...escondidos, id] })}
                  />
                }
              />
              {([-1, 1] as const).map(paso => {
                const tope = paso === -1 ? i === 0 : i === orden.length - 1

                return (
                  <IconButton
                    key={paso}
                    data-mover={`${id}:${paso}`}
                    aria-label={paso === -1 ? t.subir(bloque.titulo) : t.bajar(bloque.titulo)}
                    aria-disabled={tope}
                    onClick={() => mover(id, bloque.titulo, paso)}
                    sx={{ inlineSize: 44, blockSize: 44, opacity: tope ? 0.4 : 1 }}
                  >
                    <i className={paso === -1 ? 'ri-arrow-up-line' : 'ri-arrow-down-line'} aria-hidden />
                  </IconButton>
                )
              })}
            </li>
          )
        })}
      </ul>
      <p role='status' className='sr-only'>
        {aviso}
      </p>
    </Seccion>
  )
}

const Cajon = ({ idioma, alCerrar }: { idioma: Idioma; alCerrar: () => void }) => {
  const t = TEXTOS[idioma]
  const { config, apariencia, bloques } = useApariencia()
  const { cambiar, restablecer } = useCambios()
  const { settings, updateSettings, resetSettings } = useSettings()
  const [contraste, setContraste] = useState(contrastePuesto)
  const [aviso, setAviso] = useState('')

  const alPulsar = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || e.nativeEvent.isComposing) return

    e.stopPropagation()
    alCerrar()
  }

  const cambiarContraste = (activo: boolean) => {
    ponerContraste(activo)
    setContraste(activo)
  }

  const colores = Object.entries(COLORES)
  const { color, estilo, letra } = apariencia
  const colorElegido = color ? (colores.find(([, hex]) => hex === color)?.[0] ?? OTRO) : CASA
  const usados = coloresUsados(apariencia, config)
  const pintados = [usados.claro.primario?.main, usados.oscuro.primario?.main]
  const seAjusta = color !== undefined && pintados.some(p => p !== color)
  const horizontal = settings.layout === 'horizontal'

  const elegirPreajuste = (cual: string) => {
    const p = cual === 'comoda' || cual === 'contraste' ? PREAJUSTES[cual] : null

    cambiar({ ...SIN_LETRA, ...p?.campos })
    cambiarContraste(p?.contraste ?? false)
  }

  const volver = () => {
    restablecer()
    resetSettings()
    cambiarContraste(false)
    setAviso(t.restablecido)
  }

  return (
    <Portal>
      <Panel id={ID_CAJON} role='dialog' aria-labelledby={`${ID_CAJON}-titulo`} onKeyDown={alPulsar}>
        <header style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 0.75rem 0.5rem 1.25rem' }}>
          <Typography ref={recibirFoco} id={`${ID_CAJON}-titulo`} component='h2' variant='h5' tabIndex={-1} sx={{ flex: 1, outline: 'none' }}>
            {t.titulo}
          </Typography>
          <IconButton aria-label={t.cerrar} onClick={alCerrar} sx={{ inlineSize: 44, blockSize: 44 }}>
            <i className='ri-close-line' aria-hidden />
          </IconButton>
        </header>

        <Contenido>
          <Typography variant='body2' sx={{ marginBlockEnd: '0.5rem' }}>
            {t.entrada}
          </Typography>

          <Seccion titulo={t.color} abierta>
            <Opciones
              titulo={t.modo}
              valor={settings.mode ?? 'light'}
              alElegir={mode => updateSettings({ mode })}
              opciones={(['light', 'dark', 'system'] as const).map(valor => ({ valor, texto: t.modos[valor] }))}
            />
            <Opciones
              titulo={t.principal}
              columnas={3}
              valor={colorElegido}
              alElegir={v => v !== OTRO && cambiar({ color: COLORES[v as keyof typeof COLORES] ?? null })}
              opciones={[
                { valor: CASA, texto: t.casa, muestra: <Muestra color={config.casa.claro} /> },
                ...colores.map(([valor, hex]) => ({ valor, texto: t.colores[valor as keyof typeof COLORES], muestra: <Muestra color={hex} /> }))
              ]}
            />
            <CampoColor
              titulo={t.otro}
              valor={color}
              muestra={config.casa.claro}
              idioma={idioma}
              alElegir={hex => cambiar({ color: hex })}
              alQuitar={() => cambiar({ color: null })}
            />
            {seAjusta && <Typography variant='body2'>{t.ajustado(pintados[0] ?? '', pintados[1] ?? '')}</Typography>}
            <Opciones
              titulo={t.estilo}
              columnas={3}
              valor={estilo ?? CASA}
              alElegir={v => cambiar({ estilo: v === CASA ? null : v })}
              opciones={[
                { valor: CASA, texto: t.casa },
                ...ids.estilos.map(valor => {
                  const { fondo, tinta } = coloresUsados({ estilo: valor }, config).claro.fondos

                  return { valor, texto: t.estilos[valor], muestra: <Muestra color={fondo} borde={tinta} /> }
                })
              ]}
            />
            <Opciones
              titulo={t.tarjetas}
              columnas={2}
              valor={settings.skin ?? 'default'}
              alElegir={skin => updateSettings({ skin })}
              opciones={[
                { valor: 'default', texto: t.sombra },
                { valor: 'bordered', texto: t.borde }
              ]}
            />
            {!horizontal && settings.mode !== 'dark' && (
              <FormControlLabel
                className='solo-con-menu'
                label={t.menuOscuro}
                control={<Switch checked={Boolean(settings.semiDark)} onChange={(_, semiDark) => updateSettings({ semiDark })} />}
              />
            )}
          </Seccion>

          <Seccion titulo={t.letra}>
            <Opciones
              titulo={t.preajustes}
              valor={preajusteDe(apariencia, contraste)}
              alElegir={elegirPreajuste}
              opciones={[
                { valor: CASA, texto: t.casa },
                { valor: 'comoda', texto: t.comoda },
                { valor: 'contraste', texto: t.contraste }
              ]}
            />
            <FormControlLabel label={t.altoContraste} control={<Switch checked={contraste} onChange={(_, activo) => cambiarContraste(activo)} />} />
            <div>
              <Typography id={`${ID_CAJON}-tamano`} sx={{ fontWeight: 500, color: 'text.primary' }}>
                {t.tamano}: {apariencia.tamano ?? TAMANO.normal} %
              </Typography>
              <div style={{ paddingInline: '0.75rem' }}>
                <Slider
                  aria-labelledby={`${ID_CAJON}-tamano`}
                  getAriaValueText={v => `${v} %`}
                  min={TAMANO.minimo}
                  max={TAMANO.maximo}
                  step={TAMANO.paso}
                  marks={[{ value: TAMANO.normal }]}
                  value={apariencia.tamano ?? TAMANO.normal}
                  onChange={(_, v) => cambiar({ tamano: v as number })}
                />
              </div>
            </div>
            <Opciones
              titulo={t.familia}
              columnas={3}
              valor={letra ?? CASA}
              alElegir={v => cambiar({ letra: v === CASA ? null : (v as Letra) })}
              opciones={[{ valor: CASA, texto: t.casa }, ...ids.letras.map(valor => ({ valor, texto: t.letras[valor], letra: pilaDeLetra(valor) }))]}
            />
            <Opciones
              titulo={t.trazo}
              valor={apariencia.trazo ?? CASA}
              alElegir={v => cambiar({ trazo: v === CASA ? null : v })}
              opciones={[{ valor: CASA, texto: t.normal }, ...ids.trazos.map(valor => ({ valor, texto: t.trazos[valor] }))]}
            />
            <Opciones
              titulo={t.espaciado}
              valor={apariencia.espaciado ?? CASA}
              alElegir={v => cambiar({ espaciado: v === CASA ? null : v })}
              opciones={[{ valor: CASA, texto: t.normal }, ...ids.espaciados.map(valor => ({ valor, texto: t.espaciados[valor] }))]}
            />
            <CampoColor
              titulo={t.colorTexto}
              valor={apariencia.colorTexto}
              muestra={usados.claro.fondos.tinta}
              idioma={idioma}
              alElegir={hex => cambiar({ colorTexto: hex })}
              alQuitar={() => cambiar({ colorTexto: null })}
            />
            <CampoColor
              titulo={t.colorTitulos}
              valor={apariencia.colorTitulos}
              muestra={usados.claro.fondos.tinta}
              idioma={idioma}
              alElegir={hex => cambiar({ colorTitulos: hex })}
              alQuitar={() => cambiar({ colorTitulos: null })}
            />
          </Seccion>

          <Seccion titulo={t.distribucion}>
            {config.menus.length > 1 && (
              <Opciones
                className='solo-con-menu'
                titulo={t.menu}
                valor={settings.layout ?? 'vertical'}
                alElegir={layout => updateSettings({ layout })}
                opciones={config.menus.map(valor => ({ valor, texto: t.menus[valor] }))}
              />
            )}
            <Opciones
              className='solo-en-ancho'
              titulo={t.ancho}
              columnas={2}
              valor={settings.contentWidth ?? 'compact'}
              alElegir={ancho => updateSettings({ contentWidth: ancho, navbarContentWidth: ancho, footerContentWidth: ancho })}
              opciones={[
                { valor: 'compact', texto: t.centrado },
                { valor: 'wide', texto: t.completo }
              ]}
            />
            <Opciones
              titulo={t.cabecera}
              columnas={2}
              valor={apariencia.cabecera ?? CASA}
              alElegir={v => cambiar({ cabecera: v === CASA ? null : v })}
              opciones={[
                { valor: CASA, texto: t.fija },
                { valor: 'suelta', texto: t.suelta }
              ]}
            />
            {config.pie && (
              <FormControlLabel
                label={t.verPie}
                control={<Switch checked={apariencia.pie !== 'oculto'} onChange={(_, ver) => cambiar({ pie: ver ? null : 'oculto' })} />}
              />
            )}
          </Seccion>

          {bloques.length > 1 && <Bloques idioma={idioma} />}

          <Button fullWidth variant='outlined' onClick={volver} sx={{ marginBlockStart: '1.25rem', minBlockSize: 44 }}>
            {t.restablecer}
          </Button>
          <Typography role='status' variant='body2' sx={{ marginBlockStart: '0.5rem', minBlockSize: '1.5em' }}>
            {aviso}
          </Typography>
        </Contenido>
      </Panel>
    </Portal>
  )
}

export default Cajon
