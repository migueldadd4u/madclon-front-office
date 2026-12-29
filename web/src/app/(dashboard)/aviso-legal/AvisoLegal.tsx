'use client'

// Aviso legal de elclondemad.com (24/12/2026, orden de MAD: «En el aviso legal del dominio
// pon enlaces a loquedigalaia, add4u y miguelangeldominguez.info para este proyecto y los
// datos "legales" usas los de add4u de su web»).
//
// - Los datos del titular NO se escriben aquí: vienen de `@/lib/aviso-legal`, copiados del
//   aviso legal vigente de Add4u. Esta página solo pone la prosa, redactada para este sitio.
// - Los enlaces externos van ESCRITOS en el `href`, no en una constante: así el gate de
//   contención los ve y los contrasta con sus salidas declaradas
//   (scripts/public-safety.mjs → SALIDAS_NAVEGABLES_DECLARADAS). Cualquier otro destino
//   externo, aquí o en otro fichero, sigue tumbando el build.
// - Lo que se dice de cookies y almacenamiento está comprobado en el código y en el
//   navegador: si el sitio empieza a guardar otra cosa, este texto se cambia en el mismo
//   commit.
//
// Web moderna (skill interfaz-moderna-materialize, guías `accessibility` y `html`
// consultadas el 24/12/2026): un solo h1 y h2 en orden, sin saltos; los datos del titular
// son una lista de definiciones (<dl>) y los enlaces del proyecto una lista (<ul>); cada
// enlace tiene un objetivo táctil de 44 px y un texto que dice adónde lleva.

// MUI Imports
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'

// Hook Imports
import { useLang } from '@/lib/i18n'

// Data Imports
import { ACTUALIZADO, ALMACENAMIENTO, DOMINIO, NORMAS, TITULAR } from '@/lib/aviso-legal'

type Lang = 'es' | 'en'
type Texto = Record<Lang, string>
type Seccion = { id: string; titulo: Texto; parrafos: Texto[] }

// Subrayado: en un texto legal un enlace tiene que verse como enlace sin depender del color.
const ENLACE = 'inline-flex items-center min-bs-[44px] underline underline-offset-4 hover:text-primary'

// Rellena los huecos {clave} de una frase con los datos fijos del aviso.
const rellena = (frase: string, lang: Lang) =>
  frase
    .replace('{dominio}', DOMINIO)
    .replace('{titular}', TITULAR.razonSocial)
    .replace('{lssi}', NORMAS.lssi[lang])
    .replace('{rgpd}', NORMAS.rgpd[lang])
    .replace('{lopdgdd}', NORMAS.lopdgdd[lang])
    .replace('{correo}', TITULAR.correo.visible)
    .replace('{cookie_preferencia}', ALMACENAMIENTO.cookiePreferencia)
    .replace('{cookie_apariencia}', ALMACENAMIENTO.cookieApariencia)
    .replace('{fecha}', ACTUALIZADO[lang])

const ENTRADA: Texto = {
  es: 'Quién responde de este sitio, para qué sirve y en qué condiciones se puede usar.',
  en: 'Who answers for this website, what it is for and on which terms it can be used.'
}

const TITULAR_TITULO: Texto = { es: 'Titular del sitio', en: 'Website owner' }

const TITULAR_TEXTO: Texto = {
  es: 'En cumplimiento de la {lssi}, se informa de que el sitio {dominio} es de {titular}, que responde de su contenido.',
  en: 'In compliance with the {lssi}, notice is given that the website {dominio} belongs to {titular}, which answers for its content.'
}

const ROTULOS = {
  razon: { es: 'Denominación social', en: 'Company name' },
  cif: { es: 'C.I.F.', en: 'Tax ID (C.I.F.)' },
  domicilio: { es: 'Domicilio social y fiscal', en: 'Registered and tax address' },
  registro: { es: 'Inscripción registral', en: 'Company registration' },
  telefono: { es: 'Teléfono (centralita)', en: 'Phone (switchboard)' },
  soporte: { es: 'Teléfono de soporte', en: 'Support phone' },
  fax: { es: 'Fax', en: 'Fax' },
  correo: { es: 'Correo electrónico', en: 'Email' }
} satisfies Record<string, Texto>

const ANTES_DEL_PROYECTO: Seccion[] = [
  {
    id: 'objeto',
    titulo: { es: 'Objeto del sitio', en: 'Purpose of the website' },
    parrafos: [
      {
        es: 'Este sitio es el escaparate público del proyecto «Clon de Clones»: enseña cómo trabaja el Clon de Miguel Ángel Domínguez (MAD), un equipo de programas de inteligencia artificial.',
        en: 'This website is the public showcase of the «Clon de Clones» project: it shows how the clone of Miguel Ángel Domínguez (MAD), a team of artificial intelligence programs, works.'
      },
      {
        es: 'Publica cifras agregadas y saneadas del sistema, que se regeneran solas, y no incluye datos personales de terceros. Los ejemplos por cargo son casos ilustrativos: no son clientes ni resultados medidos.',
        en: 'It publishes aggregated and sanitised system figures, which regenerate by themselves, and it holds no personal data of third parties. The examples by role are illustrative cases: they are neither clients nor measured results.'
      },
      {
        es: 'Su finalidad es informativa. A través de él no se venden productos ni se contratan servicios, y no hace falta registrarse para consultarlo.',
        en: 'Its purpose is informative. No products are sold and no services are contracted through it, and no registration is needed to read it.'
      }
    ]
  },
  {
    id: 'condiciones',
    titulo: { es: 'Condiciones de uso', en: 'Terms of use' },
    parrafos: [
      {
        es: 'El acceso es libre y gratuito. Quien navega por el sitio acepta estas condiciones y se compromete a usarlo conforme a la ley y a la buena fe.',
        en: 'Access is free and open. Whoever browses the website accepts these terms and undertakes to use it lawfully and in good faith.'
      },
      {
        es: 'No está permitido usarlo para dañar el sitio o a terceros, intentar acceder a zonas restringidas ni sobrecargarlo con peticiones automáticas.',
        en: 'It may not be used to harm the website or third parties, to try to reach restricted areas or to overload it with automated requests.'
      },
      {
        es: 'El titular puede cambiar, ampliar o retirar contenidos, y también estas condiciones, sin aviso previo. La versión vigente es la que esté publicada en cada momento.',
        en: 'The owner may change, extend or withdraw content, and these terms as well, without prior notice. The version in force is the one published at any given time.'
      }
    ]
  },
  {
    id: 'propiedad',
    titulo: { es: 'Propiedad intelectual e industrial', en: 'Intellectual and industrial property' },
    parrafos: [
      {
        es: 'Los textos, el diseño, las imágenes, las marcas y el código propio del sitio pertenecen al titular o a quienes le han cedido su uso. La plantilla visual y las bibliotecas de terceros pertenecen a sus respectivos titulares.',
        en: 'The texts, design, images, trademarks and own code of the website belong to the owner or to those who have licensed their use to it. The visual template and third-party libraries belong to their respective owners.'
      },
      {
        es: 'Se puede citar y enlazar el contenido indicando su procedencia. Cualquier otro uso, como reproducirlo o transformarlo con fines comerciales, necesita autorización previa y por escrito del titular.',
        en: 'The content may be quoted and linked to when its source is stated. Any other use, such as reproducing or transforming it for commercial purposes, requires prior written authorisation from the owner.'
      }
    ]
  },
  {
    id: 'responsabilidad',
    titulo: { es: 'Responsabilidad', en: 'Liability' },
    parrafos: [
      {
        es: 'Las cifras se generan de forma automática a partir del propio sistema. Se publican con su fecha de medición y pueden contener errores o quedarse desfasadas; cuando el sitio detecta un dato antiguo, lo dice.',
        en: 'The figures are generated automatically from the system itself. They are published with their measurement date and may contain errors or become outdated; when the website detects a stale figure, it says so.'
      },
      {
        es: 'El contenido no es una oferta comercial ni un asesoramiento profesional, y nadie debería tomar decisiones basándose solo en él.',
        en: 'The content is neither a commercial offer nor professional advice, and nobody should make decisions based on it alone.'
      },
      {
        es: 'El titular no garantiza que el sitio esté siempre disponible ni libre de fallos, y no responde de los daños que se deriven de un uso contrario a estas condiciones.',
        en: 'The owner does not guarantee that the website will always be available or free of faults, and is not liable for damage arising from use contrary to these terms.'
      }
    ]
  },
  {
    id: 'enlaces',
    titulo: { es: 'Enlaces', en: 'Links' },
    parrafos: [
      {
        es: 'Este aviso enlaza a los sitios relacionados con el proyecto que se indican a continuación. Cada uno tiene su propio aviso legal y sus propias condiciones.',
        en: 'This notice links to the project-related websites listed below. Each of them has its own legal notice and its own terms.'
      },
      {
        es: 'Quien quiera enlazar a este sitio puede hacerlo sin pedir permiso, siempre que no dé a entender que el titular respalda el sitio de origen.',
        en: 'Anyone who wishes to link to this website may do so without asking permission, provided the link does not suggest that the owner endorses the linking site.'
      }
    ]
  }
]

const PROYECTO_TITULO: Texto = { es: 'Este proyecto', en: 'This project' }

const PROYECTO_TEXTO: Texto = {
  es: 'El Clon de MAD forma parte de un trabajo más amplio. Estos son los sitios donde se cuenta el resto:',
  en: 'The clone of MAD is part of a wider body of work. These are the websites where the rest is told:'
}

const PROYECTO = {
  lqdlia: {
    es: 'La empresa que crea compañías nativas de inteligencia artificial, fundada por personas y por sus clones. El Clon de MAD es uno de ellos.',
    en: 'The company that builds artificial intelligence native companies, founded by people and by their clones. The clone of MAD is one of them.'
  },
  add4u: {
    es: 'El titular de este sitio: automatización para la Administración Pública.',
    en: 'The owner of this website: automation for public administration.'
  },
  mad: {
    es: 'La web personal de Miguel Ángel Domínguez (MAD): tecnología para el sector público, contratación pública e inteligencia artificial.',
    en: 'The personal website of Miguel Ángel Domínguez (MAD): technology for the public sector, public procurement and artificial intelligence.'
  }
} satisfies Record<string, Texto>

const DESPUES_DEL_PROYECTO: Seccion[] = [
  {
    id: 'privacidad',
    titulo: { es: 'Privacidad', en: 'Privacy' },
    parrafos: [
      {
        es: 'Este sitio no tiene formularios, registro ni cuentas de usuario, y no pide ni recoge datos personales de quien lo visita. Tampoco usa herramientas de analítica ni de publicidad.',
        en: 'This website has no forms, sign-up or user accounts, and it neither asks for nor collects personal data from its visitors. It uses no analytics or advertising tools either.'
      },
      {
        es: 'El sitio se sirve desde GitHub Pages. Como cualquier servidor web, ese proveedor puede registrar datos técnicos de la conexión, como la dirección IP, conforme a su propia política de privacidad.',
        en: 'The website is served from GitHub Pages. Like any web server, that provider may log technical connection data, such as the IP address, under its own privacy policy.'
      },
      {
        es: 'Si alguien escribe o llama al titular por los medios de contacto de este aviso, sus datos se usarán solo para atender esa consulta. El responsable es {titular}, y el tratamiento se rige por el {rgpd} y por la {lopdgdd}.',
        en: 'If anyone writes to or calls the owner through the contact details in this notice, their data will be used only to deal with that enquiry. The controller is {titular}, and processing is governed by the {rgpd} and by the {lopdgdd}.'
      },
      {
        es: 'Los derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad se pueden ejercer escribiendo a {correo} o al domicilio del titular. También se puede reclamar ante la Agencia Española de Protección de Datos.',
        en: 'The rights of access, rectification, erasure, objection, restriction and portability can be exercised by writing to {correo} or to the address of the owner. A complaint may also be lodged with the Spanish Data Protection Agency.'
      }
    ]
  },
  {
    id: 'cookies',
    titulo: { es: 'Cookies y almacenamiento en el navegador', en: 'Cookies and browser storage' },
    parrafos: [
      {
        es: 'El sitio no usa cookies de analítica, de publicidad ni de terceros. No carga recursos de otros dominios.',
        en: 'The website uses no analytics, advertising or third-party cookies. It loads no resources from other domains.'
      },
      {
        es: 'Usa únicamente cookies propias y técnicas. «{cookie_preferencia}» anota si el dispositivo prefiere el modo claro o el oscuro y se borra al cerrar el navegador. «{cookie_apariencia}» recuerda el modo, el tipo de tarjetas y la distribución elegidos: solo se crea si alguien los cambia y dura un año.',
        en: 'It uses only its own technical cookies. «{cookie_preferencia}» notes whether the device prefers light or dark mode and is deleted when the browser is closed. «{cookie_apariencia}» remembers the chosen mode, card style and layout: it is only created if someone changes them and lasts one year.'
      },
      {
        es: 'Además guarda en el propio navegador, si se eligen, el idioma, el modo de color, el alto contraste y el color, el estilo y la letra de «Apariencia», y una copia de las páginas y de los datos ya visitados para poder consultarlos sin internet.',
        en: 'It also keeps in the browser itself, if they are chosen, the language, the colour mode, high contrast and the colour, style and type set in “Appearance”, and a copy of the pages and data already visited so that they can be read offline.'
      },
      {
        es: 'Nada de eso identifica a la persona ni sale de su navegador hacia terceros, y por ser estrictamente técnico no requiere consentimiento. Se puede borrar en cualquier momento desde los ajustes del navegador.',
        en: 'None of this identifies the person or leaves their browser towards third parties, and being strictly technical it requires no consent. It can be deleted at any time from the browser settings.'
      }
    ]
  },
  {
    id: 'legislacion',
    titulo: { es: 'Legislación aplicable y jurisdicción', en: 'Governing law and jurisdiction' },
    parrafos: [
      {
        es: 'Este aviso se rige por la legislación española. Para cualquier controversia serán competentes los juzgados y tribunales que correspondan conforme a la normativa aplicable.',
        en: 'This notice is governed by Spanish law. Any dispute will be heard by the courts that have jurisdiction under the applicable rules.'
      }
    ]
  }
]

const PIE: Texto = {
  es: 'Última actualización: {fecha}.',
  en: 'Last updated: {fecha}. The Spanish version of this notice is the one that prevails.'
}

const Bloque = ({ s, lang }: { s: Seccion; lang: Lang }) => (
  <>
    <Typography component='h2' variant='h5' id={s.id} sx={{ scrollMarginBlockStart: 100 }}>
      {s.titulo[lang]}
    </Typography>
    {s.parrafos.map(p => (
      <Typography key={p.es} color='text.secondary'>
        {rellena(p[lang], lang)}
      </Typography>
    ))}
  </>
)

const Dato = ({ rotulo, children }: { rotulo: string; children: React.ReactNode }) => (
  <div className='flex flex-col sm:flex-row sm:gap-4 sm:items-baseline'>
    <Typography component='dt' variant='body2' fontWeight={600} className='sm:is-56 sm:shrink-0'>
      {rotulo}
    </Typography>
    <Typography component='dd' color='text.secondary' sx={{ margin: 0, overflowWrap: 'anywhere' }}>
      {children}
    </Typography>
  </div>
)

const AvisoLegal = () => {
  const { lang, t } = useLang()

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardContent className='flex flex-col gap-2'>
            <Typography component='h1' variant='h4'>
              {t('nav_aviso_legal')}
            </Typography>
            <Typography color='text.secondary' className='max-is-2xl'>
              {ENTRADA[lang]}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, lg: 10, xl: 8 }}>
        <Card>
          <CardContent className='flex flex-col gap-4'>
            <Typography component='h2' variant='h5' id='titular' sx={{ scrollMarginBlockStart: 100 }}>
              {TITULAR_TITULO[lang]}
            </Typography>
            <Typography color='text.secondary'>{rellena(TITULAR_TEXTO[lang], lang)}</Typography>
            <dl className='flex flex-col gap-2 m-0' data-aviso-titular>
              <Dato rotulo={ROTULOS.razon[lang]}>{TITULAR.razonSocial}</Dato>
              <Dato rotulo={ROTULOS.cif[lang]}>{TITULAR.cif}</Dato>
              <Dato rotulo={ROTULOS.domicilio[lang]}>{TITULAR.domicilio}</Dato>
              <Dato rotulo={ROTULOS.registro[lang]}>{TITULAR.registro}</Dato>
              <Dato rotulo={ROTULOS.telefono[lang]}>
                <a href={TITULAR.telefono.href} className={ENLACE}>
                  {TITULAR.telefono.visible}
                </a>
              </Dato>
              <Dato rotulo={ROTULOS.soporte[lang]}>
                <a href={TITULAR.soporte.href} className={ENLACE}>
                  {TITULAR.soporte.visible}
                </a>
              </Dato>
              <Dato rotulo={ROTULOS.fax[lang]}>{TITULAR.fax}</Dato>
              <Dato rotulo={ROTULOS.correo[lang]}>
                <a href={TITULAR.correo.href} className={ENLACE}>
                  {TITULAR.correo.visible}
                </a>
              </Dato>
            </dl>

            {ANTES_DEL_PROYECTO.map(s => (
              <Bloque key={s.id} s={s} lang={lang} />
            ))}

            <Typography component='h2' variant='h5' id='proyecto' sx={{ scrollMarginBlockStart: 100 }}>
              {PROYECTO_TITULO[lang]}
            </Typography>
            <Typography color='text.secondary'>{PROYECTO_TEXTO[lang]}</Typography>
            <ul className='flex flex-col gap-3 m-0 pis-5' data-aviso-proyecto>
              <li>
                <a href='https://loquedigalaia.com' rel='noopener' className={ENLACE}>
                  Lo que diga la IA · loquedigalaia.com
                </a>
                <Typography color='text.secondary'>{PROYECTO.lqdlia[lang]}</Typography>
              </li>
              <li>
                <a href='https://www.add4u.com' rel='noopener' className={ENLACE}>
                  Add4u · add4u.com
                </a>
                <Typography color='text.secondary'>{PROYECTO.add4u[lang]}</Typography>
              </li>
              <li>
                <a href='https://miguelangeldominguez.info' rel='noopener' className={ENLACE}>
                  Miguel Ángel Domínguez · miguelangeldominguez.info
                </a>
                <Typography color='text.secondary'>{PROYECTO.mad[lang]}</Typography>
              </li>
            </ul>

            {DESPUES_DEL_PROYECTO.map(s => (
              <Bloque key={s.id} s={s} lang={lang} />
            ))}

            <Typography variant='body2' color='text.secondary'>
              {rellena(PIE[lang], lang)}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )
}

export default AvisoLegal
