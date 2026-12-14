'use client'

// «Qué hay de nuevo» (14/12/2026, orden de MAD: más pantallas del panel privado en el escaparate,
// sin datos personales). Gemela pública de /novedades del panel privado.
//
// Lo que llega a producción en el panel privado y en los servicios habla de negocio: de eso solo
// viajan recuentos (por semana, por destino, por prueba). Con título y explicación, solo lo que
// cambia en este escaparate, que ya es público. Lo filtra el exportador (novedades_publicas.py).
//
// Web moderna (skill interfaz-moderna-materialize, guías consultadas el 14/12/2026):
//   · responsive-table — la serie semanal es una tabla con <caption>, en región con nombre y
//     desplazable con teclado.
//   · progress — cada barra lleva nombre accesible y no recibe foco.

// MUI Imports
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Alert from '@mui/material/Alert'
import Chip from '@mui/material/Chip'
import LinearProgress from '@mui/material/LinearProgress'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'

// Hook Imports
import { useLang } from '@/lib/i18n'
import { usePanelData, PRUEBAS_NOVEDAD } from '@/lib/data'
import type { NovedadesPublicas, PruebaNovedad } from '@/lib/data'

// Component Imports
import Link from '@/components/Link'

type Lang = 'es' | 'en'
type Texto = Record<Lang, string>
type Ok = Extract<NovedadesPublicas, { estado: 'ok' }>

const PRUEBA: Record<PruebaNovedad, { titulo: Texto; detalle: Texto; icono: string }> = {
  terminado: {
    titulo: { es: 'Desarrollo terminado', en: 'Development finished' },
    detalle: { es: 'El agente que lo hizo cierra su trabajo diciendo que está listo para producción.', en: 'The agent that built it closes its work saying it is ready for production.' },
    icono: 'ri-checkbox-circle-line'
  },
  funcionamiento: {
    titulo: { es: 'Pruebas en verde', en: 'Tests pass' },
    detalle: { es: 'Su batería de pruebas se ejecuta sobre ese mismo cambio y sale bien.', en: 'Its test suite runs on that exact change and passes.' },
    icono: 'ri-flask-line'
  },
  github: {
    titulo: { es: 'En la rama principal', en: 'On the main branch' },
    detalle: { es: 'El cambio está subido y fusionado en el repositorio.', en: 'The change is pushed and merged in the repository.' },
    icono: 'ri-git-merge-line'
  },
  tailscale: {
    titulo: { es: 'Desplegado', en: 'Deployed' },
    detalle: { es: 'Lo que se sirve de verdad ya lleva ese cambio.', en: 'What is actually served already includes that change.' },
    icono: 'ri-rocket-line'
  },
  aviso: {
    titulo: { es: 'MAD avisado', en: 'MAD notified' },
    detalle: { es: 'MAD recibe un mensaje contándole qué hay de nuevo y dónde verlo.', en: 'MAD gets a message saying what is new and where to see it.' },
    icono: 'ri-whatsapp-line'
  }
}

const DESTINOS: { clave: keyof Ok['por_destino']; nombre: Texto; icono: string }[] = [
  { clave: 'panel', nombre: { es: 'Panel privado de MAD', en: "MAD's private dashboard" }, icono: 'ri-lock-line' },
  { clave: 'servicios', nombre: { es: 'Servicios del clon', en: "The clone's services" }, icono: 'ri-server-line' },
  { clave: 'escaparate', nombre: { es: 'Este escaparate', en: 'This showcase' }, icono: 'ri-store-2-line' },
  { clave: 'otros', nombre: { es: 'Otros', en: 'Other' }, icono: 'ri-more-line' }
]

const locale = (lang: Lang) => (lang === 'en' ? 'en-GB' : 'es-ES')

const fechaCorta = (iso: string, lang: Lang) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(locale(lang), { day: 'numeric', month: 'short' })

const Contenido = ({ b, lang }: { b: Ok; lang: Lang }) => {
  const enSemanas = b.por_semana.reduce((s, x) => s + x.n, 0)
  const maximo = Math.max(1, ...b.por_semana.map(x => x.n))

  const actualizado = new Date(b.actualizado).toLocaleString(locale(lang), {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Madrid'
  })

  const cifras = [
    { valor: b.total, titulo: { es: 'novedades en producción', en: 'changes in production' }, nota: { es: 'Desde que existe el pase de las cinco pruebas.', en: 'Since the five-check release process exists.' } },
    { valor: `${b.cinco_pruebas}/${b.total}`, titulo: { es: 'con las cinco pruebas', en: 'with all five checks' }, nota: { es: 'Lo que no las pasa no se anuncia.', en: 'Nothing that fails them is announced.' } },
    { valor: enSemanas, titulo: { es: 'en las últimas 8 semanas', en: 'in the last 8 weeks' }, nota: { es: 'Contadas por el día en que llegaron.', en: 'Counted by the day they landed.' } }
  ]

  return (
    <>
      <Grid size={12}>
        <Card>
          <CardContent className='flex flex-col gap-4'>
            <Grid container spacing={4} data-novedades-cifras>
              {cifras.map(c => (
                <Grid key={c.titulo.es} size={{ xs: 12, sm: 4 }}>
                  <Typography variant='h4' component='p'>{c.valor}</Typography>
                  <Typography fontWeight={600}>{c.titulo[lang]}</Typography>
                  <Typography variant='body2' color='text.secondary'>{c.nota[lang]}</Typography>
                </Grid>
              ))}
            </Grid>
            <div className='flex flex-wrap gap-2' data-novedades-destinos>
              {DESTINOS.filter(d => b.por_destino[d.clave] > 0).map(d => (
                <Chip key={d.clave} variant='tonal' color='primary' icon={<i className={d.icono} />} label={`${d.nombre[lang]} · ${b.por_destino[d.clave]}`} />
              ))}
            </div>
            <Typography variant='body2' color='text.secondary'>
              {lang === 'es' ? `Última novedad registrada: ${actualizado}.` : `Last change recorded: ${actualizado}.`}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, lg: 6 }}>
        <Card className='bs-full'>
          <CardContent className='flex flex-col gap-4'>
            <Typography variant='h5' component='h2' id='novedades-semanas'>{lang === 'es' ? 'Semana a semana' : 'Week by week'}</Typography>
            <TableContainer tabIndex={0} role='region' aria-labelledby='novedades-semanas'>
              <Table size='small' data-novedades-semanas={b.por_semana.length}>
                <caption className='sr-only'>
                  {lang === 'es' ? 'Novedades llegadas a producción en cada una de las últimas 8 semanas.' : 'Changes that reached production in each of the last 8 weeks.'}
                </caption>
                <TableHead>
                  <TableRow>
                    <TableCell component='th' scope='col'>{lang === 'es' ? 'Semana del' : 'Week of'}</TableCell>
                    <TableCell component='th' scope='col' align='right'>{lang === 'es' ? 'Novedades' : 'Changes'}</TableCell>
                    <TableCell component='th' scope='col' className='is-1/2'><span className='sr-only'>{lang === 'es' ? 'Barra' : 'Bar'}</span></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {b.por_semana.map(s => (
                    <TableRow key={s.semana}>
                      <TableCell component='th' scope='row'>{fechaCorta(s.semana, lang)}</TableCell>
                      <TableCell align='right'>{s.n}</TableCell>
                      <TableCell>
                        <LinearProgress
                          variant='determinate'
                          value={(s.n / maximo) * 100}
                          aria-label={lang === 'es' ? `Semana del ${fechaCorta(s.semana, lang)}: ${s.n}` : `Week of ${fechaCorta(s.semana, lang)}: ${s.n}`}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, lg: 6 }}>
        <Card className='bs-full'>
          <CardContent className='flex flex-col gap-4'>
            <Typography variant='h5' component='h2'>{lang === 'es' ? 'Las cinco pruebas' : 'The five checks'}</Typography>
            <Typography color='text.secondary'>
              {lang === 'es'
                ? 'Una tarea pasa cada hora y solo anuncia lo que supera las cinco, en este orden.'
                : 'A job runs every hour and only announces what passes all five, in this order.'}
            </Typography>
            <ol className='flex flex-col gap-3 p-0 m-0 list-none' data-novedades-pruebas>
              {PRUEBAS_NOVEDAD.map((p, i) => (
                <li key={p} className='flex items-start gap-3'>
                  <i className={`${PRUEBA[p].icono} text-xl text-primary`} aria-hidden='true' />
                  <div>
                    <Typography fontWeight={600}>
                      {`${i + 1}. ${PRUEBA[p].titulo[lang]} · ${b.por_prueba[p]}/${b.total}`}
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>{PRUEBA[p].detalle[lang]}</Typography>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={12}>
        <Card>
          <CardContent className='flex flex-col gap-4'>
            <Typography variant='h5' component='h2'>{lang === 'es' ? 'Lo último en este escaparate' : 'Latest in this showcase'}</Typography>
            <Typography color='text.secondary' className='max-is-3xl'>
              {lang === 'es'
                ? 'De lo que llega al panel privado y a los servicios solo se cuenta el número: habla de clientes y de trabajo en curso. Lo que cambia aquí sí se cuenta entero.'
                : 'Of what reaches the private dashboard and the services, only the number is shown: it is about clients and ongoing work. What changes here is shown in full.'}
            </Typography>
            {lang === 'en' && b.escaparate.length > 0 && (
              <Typography variant='body2' color='text.secondary'>The descriptions below are kept in Spanish, as they were recorded.</Typography>
            )}
            {b.escaparate.length === 0 ? (
              <Alert severity='info' role='status'>{lang === 'es' ? 'Todavía no hay novedades del escaparate.' : 'No showcase changes yet.'}</Alert>
            ) : (
              <ul className='flex flex-col gap-4 list-none p-0 m-0' data-novedades-escaparate={b.escaparate.length}>
                {b.escaparate.map(e => (
                  <li key={`${e.fecha}-${e.titulo}`} lang='es'>
                    <Typography variant='body2' color='text.secondary'>
                      <time dateTime={e.fecha}>{new Date(`${e.fecha}T12:00:00`).toLocaleDateString(locale(lang), { day: 'numeric', month: 'long', year: 'numeric' })}</time>
                    </Typography>
                    <Typography component='h3' variant='h6'>{e.titulo}</Typography>
                    {e.que_hace && <Typography color='text.secondary'>{e.que_hace}</Typography>}
                    {e.donde && (
                      <Link href={e.donde} className='inline-flex items-center min-bs-[44px]'>
                        {lang === 'es' ? 'Verlo →' : 'See it →'}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </Grid>
    </>
  )
}

const NovedadesPage = () => {
  const { lang } = useLang()
  const { data, cargando } = usePanelData()
  const bloque = data.overview?.novedades

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardContent className='flex flex-col gap-2'>
            <Typography component='h1' variant='h4'>{lang === 'es' ? 'Qué hay de nuevo' : "What's new"}</Typography>
            <Typography color='text.secondary' className='max-is-2xl'>
              {lang === 'es'
                ? 'Cada cambio del clon que llega a producción pasa antes cinco pruebas y se le anuncia a MAD. Aquí se cuenta cuántos llegan y qué ha cambiado en este escaparate.'
                : "Every change to the clone that reaches production first passes five checks and is announced to MAD. Here we count how many land and what changed in this showcase."}
            </Typography>
            <Typography variant='body2'>
              <Link href='/funcionalidades' className='inline-flex items-center min-bs-[44px]'>
                {lang === 'es' ? 'Lo que sabe hacer el clon →' : 'What the clone can do →'}
              </Link>
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {!cargando && (bloque?.estado === 'ok' ? (
        <Contenido b={bloque} lang={lang} />
      ) : (
        <Grid size={12}>
          <Alert severity='info' role='status' data-novedades-en-revision>
            <Typography fontWeight={600}>{lang === 'es' ? 'En revisión' : 'Under review'}</Typography>
            <Typography variant='body2'>
              {lang === 'es'
                ? 'El registro de novedades no se ha podido leer hoy. Se vuelve a publicar cada noche.'
                : 'The change log could not be read today. It is published again every night.'}
            </Typography>
          </Alert>
        </Grid>
      ))}
    </Grid>
  )
}

export default NovedadesPage
