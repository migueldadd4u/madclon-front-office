'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// MUI Imports
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'

import CustomAvatar from '@core/components/mui/Avatar'

// Component Imports
import DataGate from '@/components/dashboard/DataGate'
import ParaQuienDecide from '@/components/dashboard/ParaQuienDecide'
import CountUp from '@/components/dashboard/CountUp'
import BarraEntra from '@/components/dashboard/BarraEntra'
import AnatomiaClon, { COLORES_CLON as COLORES, ICONOS_CLON as ICONOS } from '@/components/dashboard/AnatomiaClon'
import { NOMBRE_PIEZA } from '@/components/dashboard/CapaTresClon'
import type { PiezaCapa3 } from '@/components/dashboard/CapaTresClon'

// Hook Imports
import { useLang } from '@/lib/i18n'

// Data Imports
import { fmtCorto } from '@/lib/data'
import { OFICIOS_BUILD } from '@/lib/copia-publica'

// Deep-link compartible, en dos niveles:
//   #clon-<perfil>          → la anatomía (capa 2)
//   #clon-<perfil>/<pieza>  → una pieza de la anatomía (capa 3)
// Los enlaces viejos (#clon-<perfil>) siguen abriendo la capa 2: la parte de la
// pieza es opcional en la regex y nunca rompe el formato anterior.
const RE_HASH = /^#clon-([a-z]+)(?:\/(cerebro|conexiones|rutinas))?$/

const FlotaPage = () => {
  const { t, lang } = useLang()
  const [perfilAbierto, setPerfilAbierto] = useState<string | null>(null)
  const [piezaAbierta, setPiezaAbierta] = useState<PiezaCapa3 | null>(null)
  const [anuncio, setAnuncio] = useState('')

  // Cuántas entradas del historial empujó ESTA sesión (0, 1 = capa 2, 2 = capa
  // 3). Es la única forma de no sacar a nadie de la web al subir niveles: si se
  // llegó por deep-link, las entradas de detrás no son nuestras y se sube con
  // replaceState en vez de con history.back().
  const empujadas = useRef(0)

  // El hash es HISTORIA REAL (pushState al abrir cada nivel): así el gesto de
  // atrás del navegador sube UN nivel (3→2, 2→1) en vez de sacarte de la web.
  // Los saltos laterales entre clones, en cambio, van con replaceState: son un
  // movimiento DENTRO de la misma capa, y «atrás» debe seguir subiendo niveles.
  useEffect(() => {
    const desdeHash = () => {
      const m = RE_HASH.exec(window.location.hash)

      setPerfilAbierto(m ? m[1] : null)
      setPiezaAbierta(m && m[2] ? (m[2] as PiezaCapa3) : null)

      // atrás/adelante sí camina por entradas nuestras: las que quedan vivas a
      // este nivel son las que empujamos al bajar
      empujadas.current = m ? (m[2] ? 2 : 1) : 0
    }

    // Primera carga: se abre lo que pida el hash, pero empujadas se queda en 0
    // a propósito (un deep-link no creó las entradas que tiene detrás).
    const m0 = RE_HASH.exec(window.location.hash)

    setPerfilAbierto(m0 ? m0[1] : null)
    setPiezaAbierta(m0 && m0[2] ? (m0[2] as PiezaCapa3) : null)

    window.addEventListener('hashchange', desdeHash)

    return () => window.removeEventListener('hashchange', desdeHash)
  }, [])

  const abrir = (perfil: string) => {
    setPerfilAbierto(perfil)
    setPiezaAbierta(null)
    window.history.pushState(null, '', `#clon-${perfil}`)
    empujadas.current = 1
  }

  // Bajar a la capa 3: mismo drawer, un nivel más de hash e historia real.
  const abrirPieza = (pieza: PiezaCapa3) => {
    if (!perfilAbierto) return
    setPiezaAbierta(pieza)
    window.history.pushState(null, '', `#clon-${perfilAbierto}/${pieza}`)
    empujadas.current = 2
  }

  // Subir de la capa 3 a la 2 (UN nivel, no todos). Por el historial si la
  // entrada es nuestra — así «atrás» y este botón son literalmente lo mismo —;
  // con replaceState si se llegó por deep-link, para no sacar a nadie de la web.
  const subirNivel = () => {
    setPiezaAbierta(null)
    if (!/\/(cerebro|conexiones|rutinas)$/.test(window.location.hash)) return

    if (empujadas.current >= 2) window.history.back()
    else window.history.replaceState(null, '', `#clon-${perfilAbierto}`)
  }

  // Subir a la capa 1 desde donde sea. Si las capas las abrió esta sesión, se
  // sube por el historial; si se llegó por deep-link (no hay nada nuestro
  // detrás), se limpia el hash sin dejar rastro.
  const cerrar = () => {
    setPerfilAbierto(null)
    setPiezaAbierta(null)
    setAnuncio('')
    if (!window.location.hash.startsWith('#clon-')) return

    if (empujadas.current > 0) window.history.go(-empujadas.current)
    else window.history.replaceState(null, '', window.location.pathname + window.location.search)
  }

  return (
  <DataGate necesita={['clones', 'tokens']}>
    {({ clones, tokens, ...resto }) => {
      const consumo = new Map(tokens.por_clon.map(c => [c.clon, c.tokens ?? 0]))
      const maxConsumo = Math.max(...consumo.values(), 1)
      const clonSel = clones.clones.find(c => c.perfil === perfilAbierto) ?? null
      const iSel = clones.clones.findIndex(c => c.perfil === perfilAbierto)

      // Eje 7: cuántos clones hay lo dice clones.json, no el texto. Si mañana son
      // ocho, el titular cambia solo esa noche.
      const cifra = (texto: string) => texto.replaceAll('{n}', String(clones.clones.length))

      // Movimiento lateral DENTRO de la misma capa: cambia de clon sin volver a
      // la capa 1 y CONSERVA la pieza si la capa 3 está abierta. Va con
      // replaceState a propósito (ver arriba) y se anuncia con aria-live.
      const saltar = (paso: number) => {
        const n = clones.clones.length
        const destino = clones.clones[(iSel + paso + n) % n]
        const nombre = destino.perfil.charAt(0).toUpperCase() + destino.perfil.slice(1)

        setPerfilAbierto(destino.perfil)
        window.history.replaceState(null, '', `#clon-${destino.perfil}${piezaAbierta ? `/${piezaAbierta}` : ''}`)

        const pos = t('capa_posicion').replace('{i}', String(((iSel + paso + n) % n) + 1)).replace('{total}', String(n))

        setAnuncio(
          piezaAbierta
            ? t('capa_anuncio_pieza')
                .replace('{pieza}', t(NOMBRE_PIEZA[piezaAbierta]))
                .replace('{nombre}', nombre)
                .replace('{pos}', pos)
            : t('capa_anuncio').replace('{nombre}', nombre).replace('{pos}', pos)
        )
      }

      // El mini-mapa del modal salta a UN clon concreto: mismo drawer abierto,
      // replaceState dentro de la capa 2 (el mapa no existe en la capa 3, así
      // que la pieza siempre queda en null; se limpia igual por coherencia con
      // el hash) y el mismo anuncio aria-live del salto lateral.
      const navegarA = (perfil: string) => {
        const i = clones.clones.findIndex(c => c.perfil === perfil)
        const destino = clones.clones[i]

        if (!destino) return

        setPerfilAbierto(perfil)
        setPiezaAbierta(null)
        window.history.replaceState(null, '', `#clon-${perfil}`)

        const nombre = destino.perfil.charAt(0).toUpperCase() + destino.perfil.slice(1)
        const pos = t('capa_posicion').replace('{i}', String(i + 1)).replace('{total}', String(clones.clones.length))

        setAnuncio(t('capa_anuncio').replace('{nombre}', nombre).replace('{pos}', pos))
      }

      return (
        <Grid container spacing={6}>
          <Grid size={12}>
            <Typography component='h1' variant='h4' className='mbe-1'>{cifra(t('flota_titulo'))}</Typography>
            <Typography color='text.secondary' className='max-is-3xl'>
              {cifra(t('flota_intro_1'))} <em>{t('flota_intro_2')}</em>{t('flota_intro_3')}
            </Typography>
            <Typography variant='caption' color='text.secondary' className='flex items-center gap-1 mbs-2'>
              <i className='ri-cursor-line' aria-hidden />
              {t('flota_intro_4')}
            </Typography>
          </Grid>

          {clones.clones.map(c => {
            const usado = consumo.get(c.perfil) ?? 0
            const pct = Math.max((usado / maxConsumo) * 100, usado > 0 ? 2 : 0)
            const nombreVisible = c.perfil.charAt(0).toUpperCase() + c.perfil.slice(1)

            // Rol y misión salen del build (exporter/misiones.md), no del lote:
            // el dato es cacheable hasta 24 h y estas palabras no cambian. Antes
            // era un solo campo en español, copiado del vault, que la versión
            // inglesa servía igual.
            const oficio = OFICIOS_BUILD[c.perfil]
            const rol = lang === 'en' ? oficio?.en_rol : oficio?.es_rol
            const mision = lang === 'en' ? oficio?.en_mision : oficio?.es_mision

            return (
              <Grid key={c.perfil} size={{ xs: 12, sm: 6, lg: 4 }}>
                <Card className='bs-full fo-card-hover'>
                  <CardActionArea
                    onClick={() => abrir(c.perfil)}
                    data-anatomia-abrir={c.perfil}
                    aria-label={t('anat_abrir_aria').replace('{nombre}', nombreVisible)}
                    sx={{ height: '100%', display: 'flex', alignItems: 'stretch', justifyContent: 'flex-start' }}
                  >
                    <CardContent className='flex flex-col gap-4 bs-full' sx={{ inlineSize: '100%' }}>
                      <div className='flex items-center gap-3'>
                        <CustomAvatar color={COLORES[c.perfil] ?? 'primary'} skin='light' size={42} variant='rounded'>
                          <i className={`${ICONOS[c.perfil] ?? 'ri-robot-2-line'} text-2xl`} />
                        </CustomAvatar>
                        <div>
                          <Typography variant='h6' className='capitalize'>{c.perfil}</Typography>
                          <Typography variant='caption' color='text.secondary'>{rol}</Typography>
                        </div>
                      </div>

                      {mision && (
                        <Typography variant='body2' color='text.secondary' className='flex-auto'>{mision}</Typography>
                      )}

                      <div className='flex flex-wrap gap-1'>
                        {c.canales.map(canal => (
                          <Chip key={canal} size='small' variant='outlined' label={canal} />
                        ))}
                        {c.correo && (
                          <Chip size='small' variant='outlined' icon={<i className='ri-mail-line' />} label={t('flota_correo')} />
                        )}
                        {c.calendarios.length > 0 && (
                          <Chip
                            size='small'
                            variant='outlined'
                            icon={<i className='ri-calendar-line' />}
                            label={`${c.calendarios.length} ${t(c.calendarios.length === 1 ? 'flota_agenda' : 'flota_agendas')}`}
                          />
                        )}
                      </div>

                      <div>
                        <div className='flex justify-between mbe-1'>
                          <Typography variant='caption' color='text.secondary'>{t('flota_trabajo')}</Typography>
                          <Typography variant='caption' className='font-mono'>
                            <CountUp to={usado} format={fmtCorto} /> {t('flota_tokens')}
                          </Typography>
                        </div>
                        <BarraEntra
                          value={pct}
                          color={COLORES[c.perfil] ?? 'primary'}
                          label={`${c.perfil} — ${t('flota_trabajo')}: ${fmtCorto(usado)} ${t('flota_tokens')}`}
                        />
                      </div>

                      <div className='flex justify-end'>
                        <span
                          className='flex items-center gap-1 text-xs'
                          style={{
                            border: '1px solid var(--mui-palette-primary-main)',
                            color: 'var(--mui-palette-text-primary)',
                            borderRadius: 999,
                            padding: '3px 12px'
                          }}
                        >
                          {t('anat_ver')}
                          <i className='ri-arrow-right-s-line' aria-hidden />
                        </span>
                      </div>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            )
          })}

          <Grid size={12}>
            <ParaQuienDecide pagina='flota' dato={{ n: String(clones.clones.length) }} />
          </Grid>

          {clonSel && (
            <AnatomiaClon
              clon={clonSel}
              datos={{ clones, tokens, ...resto }}
              icono={ICONOS[clonSel.perfil] ?? 'ri-robot-2-line'}
              color={COLORES[clonSel.perfil] ?? 'primary'}
              open
              onClose={cerrar}
              pieza={piezaAbierta}
              onAbrirPieza={abrirPieza}
              onSubirNivel={subirNivel}
              onAnterior={() => saltar(-1)}
              onSiguiente={() => saltar(1)}
              onNavegar={navegarA}
              posicion={{ i: iSel + 1, total: clones.clones.length }}
            />
          )}

          {/* lo que cambia al saltar de clon se dice en voz alta para quien no lo ve */}
          <div role='status' aria-live='polite' className='sr-only'>
            {anuncio}
          </div>
        </Grid>
      )
    }}
  </DataGate>
  )
}

export default FlotaPage
