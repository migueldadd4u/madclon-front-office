'use client'

// MUI Imports
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Button from '@mui/material/Button'

import CustomAvatar from '@core/components/mui/Avatar'

// Hook Imports
import { useLang } from '@/lib/i18n'

// Data Imports
import { FAMILIA_FICHAS, FAMILIA_ORDEN, FAMILIA_TEXTOS } from '@/lib/copia-familia'

// Los clones que nacen del proyecto (orden de MAD, 25/12/2026).
//
// Aquí no hay ni una palabra para humanos: todo sale de exporter/familia.md,
// horneado en el build. Añadir un clon es añadir un bloque allí; esta página lo
// pinta sin tocarla.
//
// La puerta es UNA para todos: el selector de clones, que vive en la red privada
// del proyecto y solo enseña a cada persona los clones a los que está invitada.
// La dirección va ESCRITA en el href, no en una constante ni en la fuente: así
// el gate de contención la ve y la contrasta con su salida declarada
// (scripts/public-safety.mjs → SALIDAS_NAVEGABLES_DECLARADAS). Quien no esté en
// esa red no llega ni a ver la pantalla.

const ICONO_ESTADO = {
  naciendo: 'ri-seedling-line',
  ensayo: 'ri-flask-line',
  'en-uso': 'ri-checkbox-circle-line'
} as const

const COLOR_ESTADO = {
  naciendo: 'secondary',
  ensayo: 'warning',
  'en-uso': 'success'
} as const

type Rotulo = { titulo: string; texto: string }

const Salto = ({ href, rotulo, icono, lleno }: { href: string; rotulo: Rotulo; icono: string; lleno?: boolean }) => (
  <Button
    component='a'
    href={href}
    rel='noreferrer'
    variant={lleno ? 'contained' : 'outlined'}
    title={rotulo.texto}
    startIcon={<i className={icono} aria-hidden='true' />}
    sx={{ minBlockSize: 48, ...(lleno ? { bgcolor: 'primary.dark' } : {}) }}
  >
    {rotulo.titulo}
  </Button>
)

// Los saltos directos a los frontales de cada clon (orden de MAD, 25/12/2026).
// Cada dirección va ESCRITA aquí y declarada en public-safety.mjs
// (SALIDAS_FRONTALES_CLONES): el contrato exige que coincidan una a una. Un clon
// sin entrada aquí solo se alcanza por la puerta común.
const saltosDe = (clave: string, privado: Rotulo, publico: Rotulo, demo: Rotulo) => {
  switch (clave) {
    case 'alcaldia':
      return (
        <>
          <Salto href='https://macstudio-de-clon.tail89283c.ts.net:8447/' rotulo={privado} icono='ri-lock-2-line' lleno />
          <Salto href='https://macstudio-de-clon.tail89283c.ts.net:8448/' rotulo={publico} icono='ri-global-line' />
        </>
      )
    case 'secretaria':
      return (
        <>
          <Salto href='https://macstudio-de-clon.tail89283c.ts.net:8449/' rotulo={privado} icono='ri-lock-2-line' lleno />
          <Salto href='https://macstudio-de-clon.tail89283c.ts.net:8451/' rotulo={publico} icono='ri-global-line' />
        </>
      )
    case 'ayuntamiento':
      return (
        <>
          <Salto href='https://macstudio-de-clon.tail89283c.ts.net:8453/' rotulo={privado} icono='ri-lock-2-line' lleno />
          <Salto href='https://macstudio-de-clon.tail89283c.ts.net:10000/' rotulo={publico} icono='ri-global-line' />
          <Salto href='https://macstudio-de-clon.tail89283c.ts.net:8453/demo' rotulo={demo} icono='ri-slideshow-3-line' />
        </>
      )
    default:
      return null
  }
}

const CON_PUBLICO = new Set(['alcaldia', 'secretaria', 'ayuntamiento'])

const ClonesPage = () => {
  const { lang } = useLang()

  const texto = (clave: string) => ({
    titulo: FAMILIA_TEXTOS[clave]?.[`${lang}_titulo`] ?? '',
    texto: FAMILIA_TEXTOS[clave]?.[`${lang}_texto`] ?? ''
  })

  const intro = texto('intro')
  const puerta = texto('puerta')
  const boton = texto('puerta-boton')

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardContent className='flex flex-col gap-2'>
            <Typography component='h1' variant='h4'>{intro.titulo}</Typography>
            <Typography color='text.secondary' className='max-is-2xl'>{intro.texto}</Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={12}>
        <Card data-puerta-clones>
          <CardContent className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
            <div className='flex items-start gap-4'>
              <CustomAvatar skin='light' color='primary' variant='rounded' size={48}>
                <i className='ri-door-open-line text-[26px]' aria-hidden='true' />
              </CustomAvatar>
              <div className='flex flex-col gap-1'>
                <Typography component='h2' variant='h5'>{puerta.titulo}</Typography>
                <Typography color='text.secondary' className='max-is-2xl'>{puerta.texto}</Typography>
              </div>
            </div>
            <Button
              component='a'
              href='https://macstudio-de-clon.tail89283c.ts.net:8452/'
              rel='noreferrer'
              variant='contained'
              size='large'
              title={boton.texto}
              startIcon={<i className='ri-lock-2-line' aria-hidden='true' />}
              sx={{ minBlockSize: 48, flexShrink: 0, bgcolor: 'primary.dark' }}
            >
              {boton.titulo}
            </Button>
          </CardContent>
        </Card>
      </Grid>

      {FAMILIA_ORDEN.map(clave => {
        const ficha = FAMILIA_FICHAS[clave]
        const estado = texto(`estado-${ficha.estado}`)

        return (
          <Grid key={clave} size={{ xs: 12, md: 6, xl: 4 }}>
            <Card component='article' id={`clon-${clave}`} className='bs-full' data-clon-familia={clave}>
              <CardContent className='flex flex-col gap-4 bs-full'>
                <div className='flex items-start gap-4'>
                  <CustomAvatar skin='light' color={ficha.color} variant='rounded' size={48}>
                    <i className={`${ficha.icono} text-[26px]`} aria-hidden='true' />
                  </CustomAvatar>
                  <div className='flex flex-col gap-1 min-is-0'>
                    <Typography component='h2' variant='h5'>{ficha[`${lang}_nombre`]}</Typography>
                    <Typography color='text.secondary'>{ficha[`${lang}_para`]}</Typography>
                  </div>
                </div>
                <div className='flex items-center gap-2 flex-wrap'>
                  <Chip
                    size='small'
                    variant='tonal'
                    color={COLOR_ESTADO[ficha.estado]}
                    icon={<i className={ICONO_ESTADO[ficha.estado]} aria-hidden='true' />}
                    label={estado.titulo}
                  />
                  <Typography variant='body2' color='text.secondary'>{estado.texto}</Typography>
                </div>
                <Typography>{ficha[`${lang}_texto`]}</Typography>
                <ul className='flex flex-col gap-2 list-none p-0 m-0'>
                  {ficha[`${lang}_puntos`].map(punto => (
                    <li key={punto} className='flex items-start gap-2'>
                      <i className='ri-check-line text-xl text-success shrink-0' aria-hidden='true' />
                      <Typography component='span' color='text.secondary'>{punto}</Typography>
                    </li>
                  ))}
                </ul>
                <div className='flex flex-wrap items-center gap-3 mbs-auto' data-saltos-clon={clave}>
                  {saltosDe(clave, texto('salto-privado'), texto('salto-publico'), texto('salto-demo'))}
                  {!CON_PUBLICO.has(clave) && (
                    <Typography variant='body2' color='text.secondary'>{texto('salto-sin-publico').texto}</Typography>
                  )}
                </div>
              </CardContent>
            </Card>
          </Grid>
        )
      })}

      {(['separados', 'siguientes'] as const).map(clave => (
        <Grid key={clave} size={{ xs: 12, md: 6 }}>
          <Card className='bs-full'>
            <CardContent className='flex flex-col gap-2'>
              <Typography component='h2' variant='h6'>{texto(clave).titulo}</Typography>
              <Typography color='text.secondary'>{texto(clave).texto}</Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  )
}

export default ClonesPage
