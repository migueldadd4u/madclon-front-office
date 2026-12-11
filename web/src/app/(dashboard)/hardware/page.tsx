'use client'

import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import LinearProgress from '@mui/material/LinearProgress'

import ParaQuienDecide from '@/components/dashboard/ParaQuienDecide'
import { useLang } from '@/lib/i18n'
import { usePublishedHardware } from '@/lib/usePublishedHardware'
import { HARDWARE_INVENTORY, HARDWARE_BENCHMARK, FP4_PFLOPS } from '@/lib/hardware-public.mjs'

const GIB = 1024 ** 3
const AGENT_LABEL: Record<string, string> = { claude: 'Claude Code', codex: 'Codex', kimi: 'Kimi', gemini: 'Gemini', opencode: 'OpenCode', antigravity: 'Antigravity', hermes: 'Hermes' }
const STALE_MS = 36 * 60 * 60 * 1000

type Row = [string, string]

function Facts({ rows }: { rows: Row[] }) {
  return <Box component='dl' sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 2, m: 0, overflowWrap: 'anywhere' }}>
    {rows.map(([label, value]) => <Box key={label} sx={{ display: 'contents' }}>
      <Typography component='dt' variant='body2' color='text.secondary'>{label}</Typography>
      <Typography component='dd' variant='body2' sx={{ m: 0, textAlign: 'right', fontWeight: 600 }}>{value}</Typography>
    </Box>)}
  </Box>
}

function Gauge({ label, value, missing, locale }: { label: string; value: number | null; missing: string; locale: string }) {
  return <Box>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mb: 1 }}>
      <Typography component='span' variant='body2'>{label}</Typography>
      <Typography component='span' variant='body2' fontWeight={500} sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
        {value === null ? missing : `${value.toLocaleString(locale, { maximumFractionDigits: 1 })} %`}
      </Typography>
    </Box>
    {value === null
      ? <Box aria-hidden sx={{ height: 8, bgcolor: 'action.disabledBackground', borderRadius: 1 }} />
      : <LinearProgress variant='determinate' value={value} aria-label={label} sx={{ height: 8, borderRadius: 1 }} />}
  </Box>
}

export default function HardwarePage() {
  const { lang } = useLang()
  const { hardware: snapshot, retained, busy, error, checkedAt: now, refresh } = usePublishedHardware()
  const es = (spanish: string, english: string) => lang === 'es' ? spanish : english
  const locale = lang === 'es' ? 'es-ES' : 'en-GB'
  const missing = es('No disponible', 'Unavailable')
  const format = (value: number | null | undefined, unit = '') => value == null ? missing : `${value.toLocaleString(locale, { maximumFractionDigits: 1 })}${unit ? ` ${unit}` : ''}`
  const gib = (value: number | null | undefined) => format(value == null ? null : value / GIB, 'GiB')
  const bench = HARDWARE_BENCHMARK
  const agents = snapshot?.version === 2 ? snapshot.agentes : null

  return <Grid container spacing={6}>
    <Grid size={12}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 4 }}>
        <Box sx={{ flex: '1 1 260px' }}>
          <Typography component='h1' variant='h4' className='mbe-2'>Hardware</Typography>
          <Typography color='text.secondary'>{es('El Mac Studio, el DGX y el GEEKOM: capacidad, carga, espacio disponible y agentes trabajando.', 'Mac Studio, DGX and GEEKOM: capacity, workload, available storage and agents at work.')}</Typography>
        </Box>
        <Button variant='outlined' onClick={refresh} disabled={busy} startIcon={<i aria-hidden className='ri-refresh-line' />} sx={{ minHeight: 44, color: 'text.primary' }}>
          {busy ? es('Consultando…', 'Reading…') : es('Actualizar muestra publicada', 'Refresh published sample')}
        </Button>
      </Box>
    </Grid>
    <Grid size={12}>
      <ParaQuienDecide pagina='hardware' />
    </Grid>
    <Grid size={12}>
      <Alert severity='info'>{es('Al entrar y al pulsar el botón se consulta la última publicación del portal. No se vuelve a medir el hardware ni se actualiza en segundo plano. La fecha de cada equipo indica cuándo se midió.', 'Entering this page or pressing the button reads the portal’s latest publication. It does not measure the hardware again or refresh in the background. Each machine shows when it was measured.')}</Alert>
      <Box role='status' aria-live='polite' sx={{ mt: 2 }}>
        {busy && <Typography variant='body2'>{es('Consultando la publicación…', 'Reading the publication…')}</Typography>}
        {error && <Alert severity='warning'>{es('No se ha podido actualizar la muestra publicada. Si había una lectura anterior, se conserva con su fecha. Puedes volver a intentarlo con el botón.', 'The published sample could not be refreshed. Any previous reading keeps its original date. You can try again with the button.')}</Alert>}
        {retained && <Alert severity='warning'>{es('La fuente ha retenido los datos públicos. Se muestra solo la capacidad instalada.', 'The source has withheld public readings. Only installed capacity is shown.')}</Alert>}
      </Box>
    </Grid>
    {HARDWARE_INVENTORY.map(machine => {
      const host = snapshot?.hosts.find(h => h.id === machine.id)
      const time = host?.sampled_at ? Date.parse(host.sampled_at) : null
      const future = time !== null && now !== null && time > now + 300000
      const stale = time !== null && now !== null && now - time > STALE_MS
      const sample = future ? undefined : host
      const valid = sample?.sampled_at != null
      const partial = sample && Object.values(sample).some(v => v === null)
      const status = busy ? es('Cargando muestra', 'Loading sample') : !valid ? es('Sin muestra disponible', 'No sample available') : stale ? es('Muestra antigua', 'Old sample') : partial ? es('Muestra parcial', 'Partial sample') : es('Muestra publicada', 'Published sample')
      const ramUsed = sample?.ram_total_bytes != null && sample.ram_available_bytes != null ? sample.ram_total_bytes - sample.ram_available_bytes : null
      const ramPercent = ramUsed !== null && sample?.ram_total_bytes ? 100 * ramUsed / sample.ram_total_bytes : null
      const diskInUse = sample?.disk_total_bytes != null && sample.disk_available_bytes != null ? sample.disk_total_bytes - sample.disk_available_bytes : null
      const diskPercent = diskInUse !== null && sample?.disk_total_bytes ? 100 * diskInUse / sample.disk_total_bytes : null

      return <Grid key={machine.id} size={{ xs: 12, md: 6, xl: 4 }}>
        <Card sx={{ height: '100%', borderTop: '3px solid', borderColor: 'primary.main' }}><CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2, mb: 2 }}>
            <Box>
              <Typography variant='overline' color='text.secondary'>{machine.stack}</Typography>
              <Typography component='h2' variant='h5'>{machine.name}</Typography>
            </Box>
            <Chip size='small' variant='outlined' label={status} color={!valid || stale ? 'warning' : 'default'} />
          </Box>
          <Typography color='text.secondary'>{machine.chip} · {format(machine.cpuCores)} CPU · {format(machine.memory, machine.memoryUnit)}</Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 2, mb: 4 }}>
            {machine.id === 'mac'
              ? es('Función general: coordinación del clon, interfaces y servicios locales.', 'General role: clone coordination, interfaces and local services.')
              : machine.id === 'dgx'
                ? es('Función general: cálculo de IA y procesamiento de lotes.', 'General role: AI computation and batch processing.')
                : es('Función general: inferencia local con modelos abiertos.', 'General role: local inference with open models.')}
          </Typography>
          <Box sx={{ display: 'grid', gap: 3, mb: 5 }}>
            <Gauge label={es('CPU utilizada', 'CPU usage')} value={sample?.cpu_percent ?? null} missing={missing} locale={locale} />
            <Gauge label={es('GPU utilizada', 'GPU usage')} value={sample?.gpu_percent ?? null} missing={missing} locale={locale} />
            <Gauge label={es('RAM usada estimada', 'Estimated RAM used')} value={ramPercent} missing={missing} locale={locale} />
            <Gauge label={es('Disco ocupado', 'Disk in use')} value={diskPercent} missing={missing} locale={locale} />
          </Box>
          <Facts rows={[
            [es('Disco ocupado', 'Disk in use'), gib(diskInUse)],
            [es('Disco disponible', 'Disk available'), gib(sample?.disk_available_bytes)],
            [es('Disco raíz total', 'Root disk total'), gib(sample?.disk_total_bytes)],
            [es('RAM usada estimada', 'Estimated used RAM'), gib(ramUsed)],
            [es('RAM disponible estimada', 'Estimated available RAM'), gib(sample?.ram_available_bytes)],
            [es('Intercambio en disco usado', 'Swap used'), gib(sample?.swap_used_bytes)],
            [es('Temperatura GPU', 'GPU temperature'), format(sample?.gpu_temperature_c, '°C')],
            [es('Potencia GPU', 'GPU power'), format(sample?.gpu_power_w, 'W')]
          ]} />
          <Typography variant='caption' component='p' color='text.secondary' sx={{ mt: 3 }}>
            {es('Medido', 'Measured')}: {valid ? new Date(sample.sampled_at!).toLocaleString(locale, { timeZone: 'Europe/Madrid' }) + ' · Europe/Madrid' : missing}
          </Typography>
          <Box component='details' sx={{ mt: 3 }}>
            <Box component='summary' sx={{ cursor: 'pointer', minHeight: 44, display: 'list-item' }}>{es('Capacidad instalada y fuentes', 'Installed capacity and sources')}</Box>
            <Facts rows={[
              [es('Núcleos CPU instalados', 'Installed CPU cores'), format(machine.cpuCores)],
              [es('Procesador gráfico', 'Graphics processor'), machine.gpu],
              [es('Núcleos GPU', 'GPU cores'), format(machine.gpuCores)],
              [es('Memoria unificada nominal', 'Nominal unified memory'), format(machine.memory, machine.memoryUnit)],
              [es('RAM reconocida por el sistema', 'RAM recognized by the OS'), gib(sample?.ram_total_bytes)],
              [es('Ancho de banda nominal', 'Nominal bandwidth'), format(machine.bandwidthGBs, 'GB/s')]
            ]} />
            <Typography variant='body2' color='text.secondary' sx={{ mt: 2 }}>{machine.source} · {es('inventario verificado', 'inventory verified')} {machine.verifiedAt}</Typography>
          </Box>
        </CardContent></Card>
      </Grid>
    })}
    {agents && <Grid size={12}><Card component='section' aria-labelledby='agentes-ahora'><CardContent>
      <Typography id='agentes-ahora' component='h2' variant='h5' className='mbe-2'>{es('Agentes trabajando en la muestra', 'Agents at work in the sample')}</Typography>
      <Typography variant='body2' color='text.secondary' className='mbe-4'>{es('Sesiones de agentes de IA abiertas cuando se midió el hardware. Solo se publican recuentos por tipo de agente: nunca en qué trabaja cada uno ni en qué carpeta.', 'AI agent sessions open when the hardware was measured. Only counts per agent type are published: never what each one works on or in which folder.')}</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: 4 }}>
        {[
          [es('En el Mac Studio', 'On the Mac Studio'), agents.mac],
          [es('Esperando a MAD', 'Waiting for MAD'), agents.esperando],
          [es('En el DGX (sesiones de terminal)', 'On the DGX (terminal sessions)'), agents.dgx]
        ].map(([label, value]) => <Box key={label as string}>
          <Typography variant='h4' component='p' sx={{ fontVariantNumeric: 'tabular-nums' }}>{format(value as number | null)}</Typography>
          <Typography variant='body2' color='text.secondary'>{label}</Typography>
        </Box>)}
      </Box>
      {agents.por_tipo && <Typography variant='body2' className='mbs-4'>
        {es('Por tipo en el Mac', 'By type on the Mac')}: {Object.entries(agents.por_tipo).filter(([, n]) => n > 0).map(([type, n]) => `${AGENT_LABEL[type] ?? es('otros', 'others')} ${format(n)}`).join(' · ') || es('ninguno', 'none')}
      </Typography>}
    </CardContent></Card></Grid>}
    <Grid size={12}><Card><CardContent>
      <Typography component='h2' variant='h5' className='mbe-3'>{es('Cuánto pueden procesar', 'Processing capacity')}</Typography>
      <Typography className='mbe-3'>{es('El máximo práctico depende del modelo —la mente de IA que corre en la máquina—, la precisión, el contexto y la concurrencia. No hay un máximo universal medido. La RAM y la GPU de cada máquina comparten memoria; no se suman como reservas independientes. Cada máquina tiene su propia memoria: se reparten trabajos independientes, no forman un único equipo.', 'Practical capacity depends on the model —the AI mind running on the machine—, precision, context and concurrency. No universal maximum has been measured. RAM and GPU on each machine share memory; they are not separate pools. Each machine has its own memory: they share out independent jobs, they are not one combined machine.')}</Typography>
      <Typography variant='body2' color='text.secondary' className='mbe-5'>
        {es('NVIDIA publica hasta', 'NVIDIA specifies up to')} {format(FP4_PFLOPS, 'PFLOP')} {es('con precisión FP4 y dispersión: es una cifra teórica, no velocidad de generación de texto ni una medición de este equipo.', 'at FP4 precision with sparsity: a theoretical figure, not text generation speed or a measurement of this machine.')}
      </Typography>
      <Typography component='h3' variant='h6' className='mbe-3'>{es('Prueba histórica de generación de texto', 'Historical text generation test')} · {bench.date}</Typography>
      <Typography variant='body2' className='mbe-3'>{es('La velocidad se expresa en fragmentos de texto generados por segundo (tok/s).', 'Speed is shown as text fragments generated per second (tok/s).')}</Typography>
      <Typography variant='body2' className='mbe-4'>{bench.engine} · {bench.model} · {es('contexto', 'context')} {format(bench.context)} · {es('peticiones simultáneas', 'concurrent requests')}: {format(bench.concurrency)}</Typography>
      <Facts rows={[
        [es('Mac · una petición', 'Mac · single request'), bench.macSingle.map(v => format(v)).join(' / ') + ' tok/s'],
        [es('DGX · una petición', 'DGX · single request'), bench.dgxSingle.map(v => format(v)).join(' / ') + ' tok/s'],
        [es('Mac · rendimiento agregado', 'Mac · aggregate throughput'), format(bench.macAggregate, 'tok/s')],
        [es('DGX · rendimiento agregado', 'DGX · aggregate throughput'), format(bench.dgxAggregate, 'tok/s')]
      ]} />
      <Typography variant='body2' color='text.secondary' className='mbs-4'>{es('Fuente: registro corregido de puesta en marcha. Ensayos separados bajo esas condiciones; no son una medición actual, una suma de equipos ni una prueba de concurrencia máxima.', 'Source: corrected commissioning record. Separate tests under those conditions; not current measurements, a combined-machine total or a maximum-concurrency test.')}</Typography>
    </CardContent></Card></Grid>
    <Grid size={12}><Typography variant='body2' color='text.secondary'>{es('CPU: muestra breve. RAM disponible: estimación del sistema operativo; GPU y RAM comparten memoria. Disco ocupado = total menos disponible, e incluye reservas del sistema: no equivale solo a archivos guardados. Solo se mide el disco raíz, sin discos externos ni volúmenes de datos. No disponible en una cifra significa que la fuente no ofrece el dato o que la lectura falló; nunca se sustituye por cero. Funciones generales, no una lista de trabajos en curso. Solo se publican agregados.', 'CPU: short sample. Available RAM: OS estimate; GPU and RAM share memory. Disk in use = total minus available and includes system reservations, not just stored files. Only the root disk is measured, without external drives or data volumes. An unavailable value means the source does not provide it or the reading failed; it is never replaced with zero. General roles, not a list of current jobs. Only aggregates are published.')}</Typography></Grid>
  </Grid>
}
