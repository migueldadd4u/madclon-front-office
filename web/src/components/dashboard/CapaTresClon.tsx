'use client'

// CapaTresClon — lo que hay debajo de una pieza de la anatomía (CAPA 3).
// Vive dentro del mismo drawer de AnatomiaClon: no es otra ventana, es un
// nivel más de la misma visita.
//
// Solo tres piezas tienen capa 3, porque solo tres tienen dato nuevo debajo
// (PROMPT-CAPA3 §2):
//   · cerebro     → el reparto de modelos de tokens.json → por_clon[].modelos
//   · conexiones  → salud por conexión: ultimo_ok y ultimo_fallo (clones.json)
//   · rutinas     → estado y última corrida por rutina (overview.json → crons)
// Puertas y peso NO la tienen: no fuerces profundidad donde no hay dato nuevo.
//
// Límites de honestidad (zonas rojas del prompt):
//   · los % de modelos se muestran TAL CUAL vienen (cadena redondeada), nunca
//     con decimales inventados;
//   · serie.json es del sistema entero: prohibido pintar históricos por clon;
//   · la frase de una rutina nace SOLO de su nombre público; si el nombre no
//     se puede traducir sin inventar, esa rutina se muestra sin frase;
//   · los nombres de conexiones salen de CONEXIONES_BUILD, nunca del vault.

import Typography from '@mui/material/Typography'

import BarraEntra from '@/components/dashboard/BarraEntra'
import CountUp from '@/components/dashboard/CountUp'
import PuntoVivo from '@/components/dashboard/PuntoVivo'

import { useLang } from '@/lib/i18n'
import type { StrKey } from '@/lib/i18n'
import type { ClonePerfil, PanelData } from '@/lib/data'
import { CONEXIONES_BUILD } from '@/lib/copia-publica'

export type PiezaCapa3 = 'cerebro' | 'conexiones' | 'rutinas'

export const PIEZAS_CON_CAPA3: PiezaCapa3[] = ['cerebro', 'conexiones', 'rutinas']

/** Titular de la pieza en la capa 3 (migas y título con foco). */
export const TITULO_PIEZA: Record<PiezaCapa3, StrKey> = {
  cerebro: 'c3_cerebro_titulo',
  conexiones: 'c3_conexiones_titulo',
  rutinas: 'c3_rutinas_titulo'
}

/** Nombre corto en posesivo, para componer frases («de su cerebro»). */
export const NOMBRE_PIEZA: Record<PiezaCapa3, StrKey> = {
  cerebro: 'c3_nombre_cerebro',
  conexiones: 'c3_nombre_conexiones',
  rutinas: 'c3_nombre_rutinas'
}

type Color = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'secondary'

type Props = {
  pieza: PiezaCapa3
  clon: ClonePerfil
  datos: PanelData
  color: Color
  ahora: number
}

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

/** «gpt-5.6-luna 100 % · grok-4.3 0 %» → [{ nombre, pct }] — tal cual, sin decimales. */
export function parseModelos(cadena: string): { nombre: string; pct: number }[] {
  return cadena
    .split('·')
    .map(trozo => trozo.trim())
    .filter(Boolean)
    .map(trozo => {
      const m = /^(.*)\s+(\d+)\s*%$/.exec(trozo)

      return m ? { nombre: m[1].trim(), pct: parseInt(m[2], 10) } : null
    })
    .filter((x): x is { nombre: string; pct: number } => x !== null && x.pct > 0)
}

const CapaTresClon = ({ pieza, clon, datos, color, ahora }: Props) => {
  const { lang, t } = useLang()
  const reemplaza = (texto: string, k: string, v: string) => texto.replace(`{${k}}`, v)

  // «hace 3 h» — mismo criterio que AnatomiaClon (misma unidad de tiempo visible)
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

  if (pieza === 'cerebro') {
    const fila = datos.tokens.por_clon.find(c => c.clon === clon.perfil)

    if (!fila || !fila.modelos) {
      return (
        <Typography variant='body2' color='text.secondary'>
          {t('c3_cerebro_sin_medicion')}
        </Typography>
      )
    }

    const modelos = parseModelos(fila.modelos)

    return (
      <div className='flex flex-col gap-2'>
        <Typography variant='caption' color='text.secondary'>
          {t('c3_cerebro_sub')}
        </Typography>
        <ul className='flex flex-col gap-2' style={{ margin: 0, padding: 0, listStyle: 'none' }}>
          {modelos.map(m => (
            <li key={m.nombre} className='flex items-center gap-2'>
              <Typography variant='body2' className='font-mono' sx={{ minWidth: 160 }}>
                {m.nombre}
              </Typography>
              <div className='flex-auto'>
                <BarraEntra value={Math.max(m.pct, 1)} color={color} label={`${m.nombre}: ${m.pct} %`} />
              </div>
              <Typography variant='caption' className='font-mono' sx={{ minWidth: 44, textAlign: 'right' }}>
                <CountUp to={m.pct} /> %
              </Typography>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  if (pieza === 'conexiones') {
    const integraPorClave = new Map(datos.clones.integraciones.map(i => [i.clave, i]))
    const conexiones = [clon.correo, ...clon.calendarios].filter((c): c is string => Boolean(c))

    if (conexiones.length === 0) {
      return (
        <Typography variant='body2' color='text.secondary'>
          {reemplaza(t('anat_sin_conexiones'), 'canales', clon.canales.join(', '))}
        </Typography>
      )
    }

    return (
      <div className='flex flex-col gap-2'>
        <Typography variant='caption' color='text.secondary'>
          {t('c3_conexiones_sub')}
        </Typography>
        <ul className='flex flex-col gap-3' style={{ margin: 0, padding: 0, listStyle: 'none' }}>
          {conexiones.map(clave => {
            const integ = integraPorClave.get(clave)
            const ok = integ?.estado?.includes('🟢') ?? false
            const publico = CONEXIONES_BUILD[clave]
            const nombre = (lang === 'en' ? publico?.en_nombre : publico?.es_nombre) ?? t('anat_conexion_sin_nombre')

            return (
              <li key={clave} className='flex items-start gap-2'>
                <span className='mbs-1'>{ok ? <PuntoVivo /> : <PuntoRojo />}</span>
                <div className='flex-auto'>
                  <Typography variant='body2'>{nombre}</Typography>
                  <Typography variant='caption' color='text.secondary' display='block'>
                    {reemplaza(t('c3_conexion_ok'), 'x', haceX(integ?.ultimo_ok ?? null))}
                  </Typography>
                  <Typography variant='caption' color='text.secondary' display='block'>
                    {integ?.ultimo_fallo
                      ? reemplaza(t('c3_conexion_ultimo_fallo'), 'x', haceX(integ.ultimo_fallo))
                      : t('c3_conexion_sin_fallo')}
                  </Typography>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  // pieza === 'rutinas'
  const propias = datos.overview.crons.filter(c => c.ambito === clon.perfil)
  const rutinas = propias.length > 0 ? propias : datos.overview.crons.filter(c => c.ambito === 'global')

  return (
    <div className='flex flex-col gap-2'>
      <Typography variant='caption' color='text.secondary'>
        {t('c3_rutinas_sub')}
      </Typography>
      {propias.length === 0 && (
        <Typography variant='body2' color='text.secondary'>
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
              <Typography variant='caption' color='text.secondary'>
                {ok ? t('c3_rutina_estado_ok') : t('c3_rutina_estado_error')}
                {' · '}
                {reemplaza(t('anat_rutina_ultima'), 'x', r.ultima)}
              </Typography>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default CapaTresClon
