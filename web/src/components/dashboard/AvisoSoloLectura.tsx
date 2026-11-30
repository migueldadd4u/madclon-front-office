'use client'

// MUI Imports
import Typography from '@mui/material/Typography'

// Hook Imports
import { useLang } from '@/lib/i18n'

// Aviso de «solo lectura» para las páginas sin controles propios (Salud, Tokens,
// Eficiencia, Actividad). Nace del punto abierto de CHECKLIST-RECIEN-LLEGADO.md
// (01/08/2026): un recién llegado podía quedarse esperando a que algo pasara.
// Es una frase quieta con icono — sin estado, sin animación, sin nada que pulsar.
const AvisoSoloLectura = () => {
  const { t } = useLang()

  return (
    <Typography variant='caption' color='text.secondary' className='flex items-center gap-1'>
      <i className='ri-information-line' aria-hidden='true' />
      {t('solo_lectura_aviso')}
    </Typography>
  )
}

export default AvisoSoloLectura
