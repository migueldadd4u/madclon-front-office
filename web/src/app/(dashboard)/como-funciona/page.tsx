'use client'

// «Cómo funciona el clon» (14/12/2026, orden de MAD: más pantallas del panel privado en el
// escaparate). Versión pública del mapa funcional del panel privado (/como-funciona, foto del
// 31/10/2026), reescrita para fuera: sin nombres de personas ni de clientes, sin fechas de pruebas
// puntuales y sin cifras de pilotos que caducan. Lo que cambia cada día no se cuenta aquí: se enlaza
// a la pantalla que lo mide (/hardware, /novedades, /funcionalidades, /salud).
//
// Web moderna (skill interfaz-moderna-materialize, guías consultadas el 14/12/2026): el recorrido
// y los ciclos son listas ordenadas (<ol>), las flechas son decorativas (aria-hidden) y cada enlace
// tiene un objetivo táctil de 44 px.

// MUI Imports
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'

// Hook Imports
import { useLang } from '@/lib/i18n'

// Component Imports
import Link from '@/components/Link'

type Lang = 'es' | 'en'
type Texto = Record<Lang, string>
type Paso = { etiqueta: Texto; titulo: Texto; texto: Texto; icono: string }

type Seccion = {
  id: string
  numero: string
  titulo: Texto
  entrada: Texto
  pasos: Paso[]
  pie: Texto
  enlace?: { href: string; texto: Texto }
}

const SECCIONES: Seccion[] = [
  {
    id: 'recorrido',
    numero: '01',
    titulo: { es: 'El recorrido de un encargo', en: 'The path of a request' },
    entrada: {
      es: 'MAD plantea un encargo. El clon reúne contexto, usa sus capacidades y deja un resultado que se puede comprobar.',
      en: 'MAD sets a task. The clone gathers context, uses its capabilities and leaves a result that can be checked.'
    },
    pasos: [
      {
        etiqueta: { es: 'Entrada', en: 'Input' },
        titulo: { es: 'El encargo', en: 'The request' },
        texto: { es: 'Qué hace falta y con qué condiciones. Si falta un dato imprescindible, se pregunta; lo demás avanza.', en: 'What is needed and under which conditions. If something essential is missing, it asks; the rest moves on.' },
        icono: 'ri-chat-1-line'
      },
      {
        etiqueta: { es: 'Recibe', en: 'Receives' },
        titulo: { es: 'Canales', en: 'Channels' },
        texto: { es: 'Panel, mensajería y correo. Son puertas de entrada y de salida, y que funcione una no demuestra que funcionen las demás.', en: 'Dashboard, messaging and email. They are ways in and out, and one working does not prove the others do.' },
        icono: 'ri-door-open-line'
      },
      {
        etiqueta: { es: 'Coordina', en: 'Coordinates' },
        titulo: { es: 'Agentes', en: 'Agents' },
        texto: { es: 'Interpretan el encargo y reparten los pasos. Comparten el estado por escrito, no de memoria.', en: 'They interpret the request and split the steps. They share state in writing, not from memory.' },
        icono: 'ri-team-line'
      },
      {
        etiqueta: { es: 'Resuelve', en: 'Solves' },
        titulo: { es: 'Modelos y herramientas', en: 'Models and tools' },
        texto: { es: 'Un modelo propone el siguiente paso y una herramienta lo ejecuta. Los permisos marcan hasta dónde.', en: 'A model proposes the next step and a tool carries it out. Permissions set how far it can go.' },
        icono: 'ri-tools-line'
      },
      {
        etiqueta: { es: 'Entrega', en: 'Delivers' },
        titulo: { es: 'Resultado', en: 'Result' },
        texto: { es: 'Una respuesta, un documento o un cambio. Cuenta lo que le llega a MAD, no el fichero preparado.', en: 'An answer, a document or a change. What counts is what reaches MAD, not the file that was prepared.' },
        icono: 'ri-checkbox-circle-line'
      }
    ],
    pie: {
      es: 'Lo que sale hacia otras personas (envíos, publicaciones, decisiones) espera la autorización de MAD.',
      en: 'Anything going out to other people (messages, posts, decisions) waits for MAD’s approval.'
    },
    enlace: { href: '/preguntas', texto: { es: '¿El clon decide por su cuenta? →', en: 'Does the clone decide on its own? →' } }
  },
  {
    id: 'maquinas',
    numero: '02',
    titulo: { es: 'Dónde se trabaja y dónde se recupera', en: 'Where work happens and where it is recovered' },
    entrada: {
      es: 'Cada dato necesita un sitio donde trabajar con él y una recuperación probada. Guardar una copia no basta: hay que haber vuelto a sacarla.',
      en: 'Every piece of data needs a place to work on it and a tested way back. Keeping a copy is not enough: it has to have been restored.'
    },
    pasos: [
      {
        etiqueta: { es: 'Trabajo diario', en: 'Daily work' },
        titulo: { es: 'El ordenador principal', en: 'The main computer' },
        texto: { es: 'Notas, búsqueda, código, aplicaciones y los servicios que atienden al momento.', en: 'Notes, search, code, apps and the services that answer right away.' },
        icono: 'ri-macbook-line'
      },
      {
        etiqueta: { es: 'Cálculo', en: 'Compute' },
        titulo: { es: 'Las máquinas de IA', en: 'The AI machines' },
        texto: { es: 'Modelos abiertos que corren en casa y trabajos largos por lotes.', en: 'Open models running at home and long batch jobs.' },
        icono: 'ri-cpu-line'
      },
      {
        etiqueta: { es: 'Respaldo', en: 'Backup' },
        titulo: { es: 'La nube, cifrada', en: 'The cloud, encrypted' },
        texto: { es: 'Lo versionado se sube a su repositorio; el resto, cifrado y con versiones para recuperar.', en: 'Versioned work goes to its repository; the rest is encrypted, with versions to restore.' },
        icono: 'ri-cloud-line'
      }
    ],
    pie: {
      es: 'Antes de retirar la copia de seguridad de siempre, se comprueba que lo nuevo cubre lo mismo y se ha restaurado.',
      en: 'Before retiring the old backup, the new one is checked to cover the same and to have been restored.'
    },
    enlace: { href: '/hardware', texto: { es: 'Las máquinas, medidas cada noche →', en: 'The machines, measured every night →' } }
  },
  {
    id: 'memoria',
    numero: '03',
    titulo: { es: 'La memoria: cada hecho con su fuente', en: 'Memory: every fact with its source' },
    entrada: {
      es: 'El clon distingue cuatro cosas: lo que sabe, lo que ha pasado, cómo encontrarlo y el documento original.',
      en: 'The clone tells four things apart: what it knows, what has happened, how to find it and the original document.'
    },
    pasos: [
      {
        etiqueta: { es: '1', en: '1' },
        titulo: { es: 'Notas y conocimiento', en: 'Notes and knowledge' },
        texto: { es: 'Acuerdos, proyectos y contactos, con su fuente. Cada tema tiene un dueño y sus reglas.', en: 'Agreements, projects and contacts, with their source. Each topic has an owner and its rules.' },
        icono: 'ri-book-open-line'
      },
      {
        etiqueta: { es: '2', en: '2' },
        titulo: { es: 'Historia de trabajo', en: 'Work history' },
        texto: { es: 'Conversaciones y ejecuciones. Sirven para reconstruir qué se hizo y por qué.', en: 'Conversations and runs. They help rebuild what was done and why.' },
        icono: 'ri-history-line'
      },
      {
        etiqueta: { es: '3', en: '3' },
        titulo: { es: 'Índices', en: 'Indexes' },
        texto: { es: 'Sirven para encontrar un documento y su versión. Siempre devuelven al original, nunca lo sustituyen.', en: 'They find a document and its version. They always lead back to the original, never replace it.' },
        icono: 'ri-search-line'
      },
      {
        etiqueta: { es: '4', en: '4' },
        titulo: { es: 'Originales', en: 'Originals' },
        texto: { es: 'PDF, audio, vídeo: se guardan con su huella para saber que no han cambiado.', en: 'PDF, audio, video: kept with their fingerprint to know they have not changed.' },
        icono: 'ri-file-text-line'
      }
    ],
    pie: {
      es: 'Una cita tiene que llevar a la versión exacta que la respalda.',
      en: 'A quote has to lead to the exact version that backs it.'
    }
  },
  {
    id: 'modelos',
    numero: '04',
    titulo: { es: 'La tarea elige el modelo', en: 'The task picks the model' },
    entrada: {
      es: 'No todo necesita el modelo más grande. Antes de usar uno se hacen cinco preguntas.',
      en: 'Not everything needs the biggest model. Five questions come before using one.'
    },
    pasos: [
      { etiqueta: { es: 'Calidad', en: 'Quality' }, titulo: { es: '¿Resuelve esta tarea?', en: 'Does it solve this task?' }, texto: { es: 'Extraer, resumir, razonar, programar o conversar piden cosas distintas.', en: 'Extracting, summarising, reasoning, coding or chatting need different things.' }, icono: 'ri-medal-line' },
      { etiqueta: { es: 'Contexto', en: 'Context' }, titulo: { es: '¿Cabe la petición real?', en: 'Does the real request fit?' }, texto: { es: 'El tamaño del texto y de las herramientas cuenta.', en: 'The size of the text and the tools matters.' }, icono: 'ri-file-list-3-line' },
      { etiqueta: { es: 'Privacidad', en: 'Privacy' }, titulo: { es: '¿Puede salir este contenido?', en: 'Can this content leave?' }, texto: { es: 'Si no, se queda en un modelo local.', en: 'If not, it stays on a local model.' }, icono: 'ri-lock-line' },
      { etiqueta: { es: 'Operación', en: 'Operation' }, titulo: { es: '¿Está disponible y llega a tiempo?', en: 'Is it available and fast enough?' }, texto: { es: 'Si el primero falla, entra el siguiente de la lista.', en: 'If the first one fails, the next on the list steps in.' }, icono: 'ri-time-line' },
      { etiqueta: { es: 'Coste', en: 'Cost' }, titulo: { es: '¿Qué consume?', en: 'What does it use up?' }, texto: { es: 'Suscripción, cuota o máquina propia.', en: 'Subscription, quota or own machine.' }, icono: 'ri-coins-line' }
    ],
    pie: {
      es: 'Es la política que se quiere aplicar; que llegue a cada petición se mide, no se da por hecho.',
      en: 'This is the intended policy; whether it reaches every request is measured, not assumed.'
    },
    enlace: { href: '/tokens', texto: { es: 'Lo que consume, contado →', en: 'What it uses, counted →' } }
  },
  {
    id: 'continuidad',
    numero: '05',
    titulo: { es: 'El trabajo sobrevive a la sesión', en: 'Work outlives the session' },
    entrada: {
      es: 'Varios agentes trabajan a la vez y por turnos. Lo que hace uno lo puede continuar otro porque queda escrito.',
      en: 'Several agents work at once and in turns. What one does, another can continue because it is written down.'
    },
    pasos: [
      { etiqueta: { es: 'Define', en: 'Defines' }, titulo: { es: 'Tarea continuable', en: 'A task that can be resumed' }, texto: { es: 'Objetivo, dueño, fuentes, límite y siguiente paso. Lo escrito manda sobre la memoria del chat.', en: 'Goal, owner, sources, limit and next step. What is written wins over chat memory.' }, icono: 'ri-file-edit-line' },
      { etiqueta: { es: 'Ejecuta', en: 'Runs' }, titulo: { es: 'Un horario o un agente', en: 'A schedule or an agent' }, texto: { es: 'Programar no demuestra que se ejecutó, y ejecutar no demuestra que sirvió.', en: 'Scheduling does not prove it ran, and running does not prove it helped.' }, icono: 'ri-play-circle-line' },
      { etiqueta: { es: 'Comprueba', en: 'Checks' }, titulo: { es: 'Evidencia', en: 'Evidence' }, texto: { es: 'Resultado real, prueba y fecha. Una guardia avisa de fallos y de datos viejos.', en: 'Real result, proof and date. A guard warns about failures and stale data.' }, icono: 'ri-shield-check-line' },
      { etiqueta: { es: 'Continúa', en: 'Continues' }, titulo: { es: 'Relevo o cierre', en: 'Handover or close' }, texto: { es: 'Queda escrito qué está hecho, qué falta y quién puede seguir.', en: 'It is written what is done, what is left and who can carry on.' }, icono: 'ri-arrow-go-forward-line' }
    ],
    pie: {
      es: 'Optimizar no es tener más procesos encendidos: es que MAD reciba más valor.',
      en: 'Optimising is not running more processes: it is MAD getting more value.'
    },
    enlace: { href: '/novedades', texto: { es: 'Lo que llega a producción y sus cinco pruebas →', en: 'What reaches production and its five checks →' } }
  }
]

const SeccionCard = ({ s, lang }: { s: Seccion; lang: Lang }) => {
  const flujo = s.id === 'recorrido' || s.id === 'continuidad'

  return (
    <Card component='section' aria-labelledby={`como-${s.id}`} data-como-seccion={s.id}>
      <CardContent className='flex flex-col gap-4'>
        <div className='flex items-baseline gap-3'>
          <Typography variant='overline' color='primary' aria-hidden='true'>{s.numero}</Typography>
          <Typography variant='h5' component='h2' id={`como-${s.id}`}>{s.titulo[lang]}</Typography>
        </div>
        <Typography color='text.secondary' className='max-is-3xl'>{s.entrada[lang]}</Typography>
        <ol className='grid gap-4 p-0 m-0 list-none' style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(12rem, 1fr))' }}>
          {s.pasos.map((p, i) => (
            <li key={p.titulo.es} className='flex gap-2'>
              <div className='flex flex-col gap-1 flex-1'>
                <div className='flex items-center gap-2'>
                  <i className={`${p.icono} text-xl text-primary`} aria-hidden='true' />
                  <Chip size='small' variant='tonal' color='primary' label={p.etiqueta[lang]} />
                </div>
                <Typography fontWeight={600}>{p.titulo[lang]}</Typography>
                <Typography variant='body2' color='text.secondary'>{p.texto[lang]}</Typography>
              </div>
              {flujo && i < s.pasos.length - 1 && (
                <i className='ri-arrow-right-line text-xl text-disabled self-center max-sm:hidden' aria-hidden='true' />
              )}
            </li>
          ))}
        </ol>
        <Typography variant='body2' className='max-is-3xl'>{s.pie[lang]}</Typography>
        {s.enlace && (
          <Typography variant='body2'>
            <Link href={s.enlace.href} className='inline-flex items-center min-bs-[44px]'>{s.enlace.texto[lang]}</Link>
          </Typography>
        )}
      </CardContent>
    </Card>
  )
}

const ComoFuncionaPage = () => {
  const { lang } = useLang()

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardContent className='flex flex-col gap-2'>
            <Typography component='h1' variant='h4'>{lang === 'es' ? 'Cómo funciona el clon' : 'How the clone works'}</Typography>
            <Typography color='text.secondary' className='max-is-2xl'>
              {lang === 'es'
                ? 'El mapa del clon por dentro, en cinco partes. Explica cómo está pensado; lo que cambia cada día se mide en las otras pantallas, a las que se enlaza desde cada parte.'
                : 'A map of the clone from the inside, in five parts. It explains how it is designed; what changes every day is measured on the other pages, linked from each part.'}
            </Typography>
            <nav aria-label={lang === 'es' ? 'Partes de esta página' : 'Parts of this page'} className='flex flex-wrap gap-2 mbs-2'>
              {SECCIONES.map(s => (
                <Chip key={s.id} component='a' href={`#como-${s.id}`} clickable variant='outlined' label={`${s.numero} · ${s.titulo[lang]}`} className='min-bs-[44px]' />
              ))}
            </nav>
          </CardContent>
        </Card>
      </Grid>
      {SECCIONES.map(s => (
        <Grid key={s.id} size={12}>
          <SeccionCard s={s} lang={lang} />
        </Grid>
      ))}
    </Grid>
  )
}

export default ComoFuncionaPage
