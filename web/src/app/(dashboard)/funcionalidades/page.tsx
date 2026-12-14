'use client'

// «Lo que sabe hacer el clon» (14/12/2026, orden de MAD: más pantallas del panel privado en el
// escaparate, sin datos personales). Gemela pública de /funcionalidades del panel privado.
//
// Ninguna cifra a mano: llegan en overview.funcionalidades, calculadas por el índice cero-a-cien del
// panel privado y copiadas por el exportador tras validarlas. Los títulos internos NO viajan: aquí
// solo hay recuentos por área y peldaño, y con nombre las funcionalidades cuya ficha declara
// `publico: true` + `titulo_publico`. Dato viejo o ausente: «en revisión».
//
// Web moderna (skill interfaz-moderna-materialize, guías consultadas el 14/12/2026):
//   · responsive-table — tabla semántica con <caption>, envuelta en una región con nombre
//     (aria-labelledby) y desplazable con teclado (tabIndex 0) en pantallas estrechas.
//   · progress — cada barra lleva nombre accesible; no recibe foco ni texto de reserva dentro.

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
import { usePanelData, PELDANOS_FUNCIONALIDAD } from '@/lib/data'
import type { FuncionalidadesPublicas, PeldanoFuncionalidad } from '@/lib/data'

// Component Imports
import Link from '@/components/Link'

type Lang = 'es' | 'en'
type Texto = Record<Lang, string>

const AREAS: Record<string, Texto & { icono: string }> = {
  'Motor, flota y operación': { es: 'Motor, flota y operación', en: 'Engine, fleet and operations', icono: 'ri-cpu-line' },
  'Frontales, paneles y webs': { es: 'Pantallas, paneles y webs', en: 'Screens, dashboards and websites', icono: 'ri-layout-line' },
  'Canales de entrada y salida': { es: 'Canales de entrada y salida', en: 'Incoming and outgoing channels', icono: 'ri-chat-3-line' },
  'Conocimiento, cargas y memoria': { es: 'Conocimiento y memoria', en: 'Knowledge and memory', icono: 'ri-book-open-line' },
  'Skills de método y entrega': { es: 'Método y entrega', en: 'Method and delivery', icono: 'ri-tools-line' }
}

/** Los seis peldaños de la rúbrica, de menos a más. Es la misma escala que usa el panel privado. */
const PELDANO: Record<PeldanoFuncionalidad, Texto & { detalle: Texto; color: 'secondary' | 'info' | 'primary' | 'success' | 'warning' }> = {
  idea: {
    es: 'Idea',
    en: 'Idea',
    color: 'secondary',
    detalle: { es: 'Está escrita, todavía sin construir.', en: 'Written down, not built yet.' }
  },
  especificada: {
    es: 'Especificada',
    en: 'Specified',
    color: 'info',
    detalle: { es: 'Tiene una especificación antes de programarla.', en: 'Has a specification before any code is written.' }
  },
  construida: {
    es: 'Construida',
    en: 'Built',
    color: 'primary',
    detalle: { es: 'El código o la herramienta existe y se puede señalar.', en: 'The code or tool exists and can be pointed to.' }
  },
  en_vivo: {
    es: 'Funciona en vivo',
    en: 'Working live',
    color: 'primary',
    detalle: { es: 'Se ha visto funcionar en el sistema real, con fecha.', en: 'Seen working in the real system, with a date.' }
  },
  probada_usuario: {
    es: 'Probada como usuario',
    en: 'Tested as a user',
    color: 'success',
    detalle: { es: 'Alguien la usó de principio a fin, como la usaría MAD.', en: 'Someone used it end to end, the way MAD would.' }
  },
  guardia: {
    es: 'Acabada',
    en: 'Finished',
    color: 'warning',
    detalle: {
      es: 'Tiene una guardia que avisa si se rompe, y se ha visto avisar.',
      en: 'Has a guard that warns if it breaks, and it has been seen warning.'
    }
  }
}

/** Traducción de los títulos públicos. Un título nuevo sin traducir sale en español, marcado como tal. */
const TITULOS_EN: Record<string, string> = {
  'El panel privado de MAD': "MAD's private dashboard",
  'Especificar antes de programar': 'Specify before coding',
  'Este escaparate, renovado cada noche': 'This showcase, refreshed every night',
  'La web loquedigalaia.com, en 21 idiomas': 'The loquedigalaia.com website, in 21 languages',
  'Los retos como unidad de trabajo': 'Challenges as the unit of work',
  'Mejorar un programa con pruebas y probándolo en pareja': 'Improving software with tests and pair testing',
  'Ordenar notas y recordatorios desde el panel': 'Sorting notes and reminders from the dashboard',
  'Pantallas en modo claro y con alto contraste': 'Screens in light mode and high contrast',
  'Un resumen técnico de IA para leer con el café': 'A technical AI briefing to read over coffee',
  'Una ficha del hardware del clon que se puede compartir': "A shareable sheet of the clone's hardware",
  'Contestar qué hizo el clon ayer': 'Answering what the clone did yesterday',
  'Un gerente que reparte el trabajo entre agentes sin tocarlo': 'A manager that hands work out to agents without touching it'
}

const tx = (t: Texto, lang: Lang) => t[lang]
const nombreArea = (area: string, lang: Lang) => (AREAS[area] ? AREAS[area][lang] : area)

const titulo = (t: string, lang: Lang) =>
  lang === 'en' && TITULOS_EN[t] ? { texto: TITULOS_EN[t], lang: 'en' } : { texto: t, lang: 'es' }

/** Cómo se cuenta cada peldaño en la tabla: singular y plural, que «8 construida» no se lee. */
const CUENTA: Record<PeldanoFuncionalidad, Record<Lang, [string, string]>> = {
  idea: { es: ['idea', 'ideas'], en: ['idea', 'ideas'] },
  especificada: { es: ['especificada', 'especificadas'], en: ['specified', 'specified'] },
  construida: { es: ['construida', 'construidas'], en: ['built', 'built'] },
  en_vivo: { es: ['en vivo', 'en vivo'], en: ['live', 'live'] },
  probada_usuario: { es: ['probada como usuario', 'probadas como usuario'], en: ['user-tested', 'user-tested'] },
  guardia: { es: ['acabada', 'acabadas'], en: ['finished', 'finished'] }
}

const resumenNiveles = (porNivel: Record<PeldanoFuncionalidad, number>, lang: Lang) =>
  PELDANOS_FUNCIONALIDAD.filter(p => porNivel[p] > 0)
    .toReversed()
    .map(p => `${porNivel[p]} ${CUENTA[p][lang][porNivel[p] === 1 ? 0 : 1]}`)
    .join(' · ')

const Contenido = ({ bloque, lang }: { bloque: Extract<FuncionalidadesPublicas, { estado: 'ok' }>; lang: Lang }) => {
  const sinMedir = bloque.total - bloque.medidas
  const fecha = new Date(bloque.generado).toLocaleDateString(lang === 'en' ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric' })

  const cifras = [
    { valor: bloque.total, es: 'funcionalidades', en: 'capabilities', nota: { es: 'Todas las que tiene fichadas.', en: 'Every one with a record.' } },
    { valor: bloque.areas.length, es: 'áreas', en: 'areas', nota: { es: 'De la conversación a la memoria.', en: 'From conversation to memory.' } },
    { valor: bloque.medidas, es: 'medidas con evidencia', en: 'measured with evidence', nota: { es: 'Con su peldaño probado en la ficha.', en: 'With their step proven in the record.' } },
    { valor: sinMedir, es: 'sin medir todavía', en: 'not measured yet', nota: { es: 'Sin evidencia no se les pone nota.', en: 'No evidence, no score.' } }
  ]

  return (
    <>
      <Grid size={12}>
        <Card>
          <CardContent className='flex flex-col gap-4'>
            <Grid container spacing={4} data-funcionalidades-cifras>
              {cifras.map(c => (
                <Grid key={c.es} size={{ xs: 6, md: 3 }}>
                  <Typography variant='h4' component='p'>{c.valor}</Typography>
                  <Typography fontWeight={600}>{c[lang]}</Typography>
                  <Typography variant='body2' color='text.secondary'>{tx(c.nota, lang)}</Typography>
                </Grid>
              ))}
            </Grid>
            <Typography variant='body2' color='text.secondary'>
              {lang === 'es' ? `Medido por el propio panel del clon el ${fecha}.` : `Measured by the clone's own dashboard on ${fecha}.`}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={12}>
        <Card>
          <CardContent className='flex flex-col gap-4'>
            <Typography variant='h5' component='h2' id='funcionalidades-areas'>
              {lang === 'es' ? 'Por áreas' : 'By area'}
            </Typography>
            <TableContainer tabIndex={0} role='region' aria-labelledby='funcionalidades-areas'>
              <Table size='small' data-funcionalidades-areas={bloque.areas.length}>
                <caption className='sr-only'>
                  {lang === 'es'
                    ? 'Funcionalidades del clon por área: cuántas hay, cuántas están medidas y en qué peldaño.'
                    : "The clone's capabilities by area: how many, how many are measured and at which step."}
                </caption>
                <TableHead>
                  <TableRow>
                    <TableCell component='th' scope='col'>{lang === 'es' ? 'Área' : 'Area'}</TableCell>
                    <TableCell component='th' scope='col' align='right'>{lang === 'es' ? 'Funcionalidades' : 'Capabilities'}</TableCell>
                    <TableCell component='th' scope='col' align='right'>{lang === 'es' ? 'Medidas' : 'Measured'}</TableCell>
                    <TableCell component='th' scope='col'>{lang === 'es' ? 'Peldaño de las medidas' : 'Step of the measured ones'}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {bloque.areas.map(a => (
                    <TableRow key={a.area}>
                      <TableCell component='th' scope='row'>
                        <span className='inline-flex items-center gap-2'>
                          <i className={AREAS[a.area]?.icono ?? 'ri-apps-line'} aria-hidden='true' />
                          {nombreArea(a.area, lang)}
                        </span>
                      </TableCell>
                      <TableCell align='right'>{a.total}</TableCell>
                      <TableCell align='right'>{a.medidas}</TableCell>
                      <TableCell>{a.medidas ? resumenNiveles(a.porNivel, lang) : (lang === 'es' ? 'sin medir todavía' : 'not measured yet')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={12}>
        <Card>
          <CardContent className='flex flex-col gap-4'>
            <Typography variant='h5' component='h2'>{lang === 'es' ? 'Algunas, con nombre' : 'Some of them, by name'}</Typography>
            <Typography color='text.secondary' className='max-is-3xl'>
              {lang === 'es'
                ? 'Solo aparecen las que MAD deja contar fuera, con un nombre pensado para quien no conoce el sistema. Las demás se quedan en el recuento.'
                : 'Only the ones MAD lets us show outside, with a name meant for someone who does not know the system. The rest stay in the count.'}
            </Typography>
            {bloque.destacadas.length === 0 ? (
              <Alert severity='info' role='status'>
                {lang === 'es' ? 'Todavía no hay ninguna marcada para contarse fuera.' : 'None has been marked to be shown outside yet.'}
              </Alert>
            ) : (
              <ul className='flex flex-col gap-4 list-none p-0 m-0' data-funcionalidades-destacadas={bloque.destacadas.length}>
                {bloque.destacadas.map(d => {
                  const t = titulo(d.titulo_publico, lang)
                  const peldano = d.nivel ? PELDANO[d.nivel] : null

                  return (
                    <li key={d.titulo_publico} data-funcionalidad-publica>
                      <div className='flex flex-wrap items-center gap-2 mbe-1'>
                        <Typography component='h3' variant='h6' lang={t.lang}>{t.texto}</Typography>
                        {peldano && <Chip size='small' variant='tonal' color={peldano.color} label={tx(peldano, lang)} />}
                        <Chip size='small' variant='outlined' label={nombreArea(d.area, lang)} />
                      </div>
                      <div className='flex items-center gap-3'>
                        <LinearProgress
                          variant='determinate'
                          value={d.porcentaje ?? 0}
                          className='flex-1'
                          aria-label={`${t.texto}: ${d.porcentaje ?? '—'} %`}
                        />
                        <Typography fontWeight={600}>{d.porcentaje === null ? '—' : `${d.porcentaje} %`}</Typography>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </Grid>
    </>
  )
}

const FuncionalidadesPage = () => {
  const { lang } = useLang()
  const { data, cargando } = usePanelData()
  const bloque = data.overview?.funcionalidades

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardContent className='flex flex-col gap-2'>
            <Typography component='h1' variant='h4'>{lang === 'es' ? 'Lo que sabe hacer el clon' : 'What the clone can do'}</Typography>
            <Typography color='text.secondary' className='max-is-2xl'>
              {lang === 'es'
                ? 'Cada capacidad del clon tiene una ficha y sube peldaños solo con pruebas: de idea a acabada. Aquí se cuenta cuántas hay y hasta dónde han llegado, sin el detalle interno.'
                : "Each of the clone's capabilities has a record and only climbs a step with proof: from idea to finished. Here we show how many there are and how far they have got, without the internal detail."}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {!cargando && (bloque?.estado === 'ok' ? (
        <Contenido bloque={bloque} lang={lang} />
      ) : (
        <Grid size={12}>
          <Alert severity='info' role='status' data-funcionalidades-en-revision>
            <Typography fontWeight={600}>{lang === 'es' ? 'En revisión' : 'Under review'}</Typography>
            <Typography variant='body2'>
              {lang === 'es'
                ? 'El recuento de hoy no ha pasado las comprobaciones. Vuelve mañana: se publica cada noche.'
                : "Today's count did not pass its checks. Come back tomorrow: it is published every night."}
            </Typography>
          </Alert>
        </Grid>
      ))}

      <Grid size={12}>
        <Card>
          <CardContent className='flex flex-col gap-4'>
            <Typography variant='h5' component='h2'>{lang === 'es' ? 'Los seis peldaños' : 'The six steps'}</Typography>
            <Typography color='text.secondary' className='max-is-3xl'>
              {lang === 'es'
                ? 'El peldaño lo pone la evidencia que cita la ficha, no quien la escribe. Una prueba vieja caduca y la funcionalidad baja.'
                : 'The step is set by the evidence the record cites, not by whoever writes it. Old proof expires and the capability goes down.'}
            </Typography>
            <ol className='flex flex-col gap-3 p-0 m-0 list-none' data-peldanos>
              {PELDANOS_FUNCIONALIDAD.map((p, i) => (
                <li key={p} className='flex items-start gap-3'>
                  <Chip size='small' variant='tonal' color={PELDANO[p].color} label={`${i + 1} · ${tx(PELDANO[p], lang)}`} />
                  <Typography variant='body2' color='text.secondary'>{tx(PELDANO[p].detalle, lang)}</Typography>
                </li>
              ))}
            </ol>
            <Typography variant='body2'>
              <Link href='/retos' className='inline-flex items-center min-bs-[44px]'>
                {lang === 'es' ? 'Para qué sirven: los retos →' : 'What they are for: the challenges →'}
              </Link>
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )
}

export default FuncionalidadesPage
