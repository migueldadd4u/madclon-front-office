'use client'

// La Aduana del clon, en público: lo que le entra, lo que hace y lo que sale en
// las últimas 24 horas. Del lote solo llegan identificadores de una lista
// cerrada, estados, recuentos y horas; los nombres viven aquí, horneados
// (lib/aduana-public.mjs), y un flujo nuevo del privado no sale hasta tener uno.

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import { useLang } from '@/lib/i18n'
import { fmt } from '@/lib/data'
import { ADUANA_NODOS, ADUANA_ZONAS, isPublicAduana } from '@/lib/aduana-public.mjs'
import type { AduanaEstado, AduanaZona } from '@/lib/aduana-public.mjs'

const ESTADO: Record<AduanaEstado, { es: string; en: string; color: 'success' | 'warning' | 'error' | 'default' }> = {
  verde: { es: 'En orden', en: 'OK', color: 'success' },
  ambar: { es: 'Con retraso', en: 'Delayed', color: 'warning' },
  rojo: { es: 'En alerta', en: 'Alert', color: 'error' },
  gris: { es: 'Sin dato', en: 'No data', color: 'default' },
  quieto: { es: 'Sin movimiento', en: 'No movement', color: 'default' },
  pendiente: { es: 'Sin conectar', en: 'Not connected', color: 'default' }
}

const ZONA: Record<AduanaZona, { es: string; en: string; icon: string }> = {
  entra: { es: 'Lo que entra', en: 'What comes in', icon: 'ri-login-box-line' },
  procesa: { es: 'Lo que hace', en: 'What it does', icon: 'ri-cpu-line' },
  sale: { es: 'Lo que sale', en: 'What goes out', icon: 'ri-logout-box-r-line' }
}

export default function AduanaPublica({ aduana }: { aduana: unknown }) {
  const { lang } = useLang()
  const es = (spanish: string, english: string) => (lang === 'es' ? spanish : english)
  const locale = lang === 'es' ? 'es-ES' : 'en-GB'
  const num = (n: number | null) => (n === null ? es('sin dato', 'no data') : fmt(n, lang))
  const data = isPublicAduana(aduana) ? aduana : null

  const titulo = (
    <>
      <Typography id='aduana-titulo' component='h2' variant='h5' className='mbe-2'>
        {es('Lo que entra, lo que hace y lo que sale · últimas 24 h', 'What comes in, what it does and what goes out · last 24 h')}
      </Typography>
      <Typography variant='body2' color='text.secondary' className='mbe-4'>
        {es(
          'La aduana del clon cuenta lo que le llega por cada canal, el trabajo que hace con ello y lo que manda fuera. Solo recuentos, horas y estados: nunca el contenido ni con quién.',
          'The clone’s customs desk counts what reaches it on each channel, the work it does with it and what it sends out. Only counts, hours and states: never the content or who it was with.'
        )}
      </Typography>
    </>
  )

  if (!data)
    return (
      <Card component='section' aria-labelledby='aduana-titulo' data-aduana='sin-dato'>
        <CardContent>
          {titulo}
          <Typography role='status' fontWeight={600}>
            {es('Sin dato en esta publicación: la aduana no se pudo medir o el lote es anterior a esta sección.', 'No data in this publication: the customs desk could not be measured or the batch predates this section.')}
          </Typography>
        </CardContent>
      </Card>
    )

  const fin = Date.parse(data.sampled_at)
  const hora = (i: number) => new Date(fin - (24 - i) * 3600000).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' })
  const resumen = (Object.keys(ESTADO) as AduanaEstado[]).filter(e => data.cuenta[e] > 0)

  return (
    <Card component='section' aria-labelledby='aduana-titulo' data-aduana='ok'>
      <CardContent>
        {titulo}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
          {resumen.map(e => (
            <Chip key={e} size='small' variant='outlined' color={ESTADO[e].color} label={`${fmt(data.cuenta[e], lang)} ${data.cuenta[e] === 1 ? es('flujo', 'flow') : es('flujos', 'flows')} · ${es(ESTADO[e].es, ESTADO[e].en).toLowerCase()}`} />
          ))}
        </Box>
        <Typography variant='caption' color='text.secondary' component='p' className='mbe-5'>
          {es('Medido', 'Measured')}: {new Date(fin).toLocaleString(locale, { timeZone: 'Europe/Madrid' })} · Europe/Madrid
        </Typography>
        <Grid container spacing={6}>
          {ADUANA_ZONAS.map(zona => {
            const serie = data.horas[zona]
            const max = Math.max(...serie, 1)
            const pico = serie.indexOf(Math.max(...serie))
            const nodos = data.nodos.filter(n => n.zona === zona)

            return (
              <Grid key={zona} size={{ xs: 12, md: 4 }}>
                <Box component='section' aria-labelledby={`aduana-${zona}`}>
                  <Typography id={`aduana-${zona}`} component='h3' variant='h6' sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <i aria-hidden className={ZONA[zona].icon} />
                    {es(ZONA[zona].es, ZONA[zona].en)}
                  </Typography>
                  <Typography variant='h3' component='p' className='font-mono' sx={{ fontVariantNumeric: 'tabular-nums' }}>
                    {fmt(data.totales[zona], lang)}
                  </Typography>
                  <Typography variant='body2' color='text.secondary' className='mbe-3'>
                    {es('en 24 horas', 'in 24 hours')}
                    {serie[pico] > 0 && ` · ${es('hora con más movimiento desde las', 'busiest hour from')} ${hora(pico)}`}
                  </Typography>
                  <Box aria-hidden sx={{ display: 'flex', alignItems: 'flex-end', gap: '2px', blockSize: 48, mb: 4 }}>
                    {serie.map((v, i) => (
                      <Box
                        key={i}
                        sx={{ flex: 1, minInlineSize: 0, blockSize: `${Math.max(v > 0 ? 6 : 2, (100 * v) / max)}%`, bgcolor: v > 0 ? 'primary.main' : 'action.disabledBackground', borderRadius: '2px 2px 0 0', opacity: i === 23 ? 1 : 0.75 }}
                      />
                    ))}
                  </Box>
                  <Box component='ul' sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 2 }}>
                    {nodos.map(n => (
                      <Box component='li' key={n.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, minInlineSize: 0 }}>
                        <Box sx={{ minInlineSize: 0 }}>
                          <Typography variant='body2' sx={{ overflowWrap: 'anywhere' }}>
                            {es(ADUANA_NODOS[n.id].es, ADUANA_NODOS[n.id].en)}
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {num(n.h24)} {es('en 24 h', 'in 24 h')} · {num(n.d7)} {es('en 7 días', 'in 7 days')}
                            {n.aparte && ` · ${es('aparte, no suma', 'separate, not added')}`}
                          </Typography>
                        </Box>
                        <Chip size='small' variant='outlined' color={ESTADO[n.estado].color} label={es(ESTADO[n.estado].es, ESTADO[n.estado].en)} sx={{ flexShrink: 0 }} />
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Grid>
            )
          })}
        </Grid>
        <Typography variant='body2' color='text.secondary' className='mbs-5'>
          {es(
            'Las tres cifras grandes son orientativas: suman cosas distintas (un mensaje, una llamada, un apunte de un agente). Lo marcado «aparte» ya lo cuenta otro flujo y no suma. «Sin dato» significa que no se pudo medir, nunca cero. Las barras son las 24 horas anteriores a la medición, de la más antigua a la más reciente.',
            'The three large figures are indicative: they add up different things (a message, a call, an agent’s note). Items marked “separate” are already counted by another flow and are not added. “No data” means it could not be measured, never zero. The bars are the 24 hours before the measurement, oldest to newest.'
          )}
        </Typography>
      </CardContent>
    </Card>
  )
}
