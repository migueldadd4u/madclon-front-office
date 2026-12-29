// MUI Imports
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'

// Third-party Imports
import 'react-perfect-scrollbar/dist/css/styles.css'

// Type Imports
import type { ChildrenType } from '@core/types'

// Util Imports
import { getSystemMode } from '@core/utils/serverHelpers'

// Component Imports
import { LangProvider } from '@/lib/i18n'
import RegistraSW from '@/components/layout/shared/RegistraSW'

// Config Imports
import apariencia from '@configs/apariencia'

// Component Imports
import { ArranqueApariencia } from '@/@apariencia/Arranque'

// Style Imports
import '@/app/globals.css'

// Generated Icon CSS Imports
import '@assets/iconify-icons/generated-icons.css'

export const metadata = {
  metadataBase: new URL('https://elclondemad.com'),
  title: 'MAD Clon — el Clon de Miguel Ángel Domínguez',
  description:
    'Cuadro de mando público del Clon de Miguel Ángel Domínguez (MAD): salud del sistema, flota de clones, consumo y eficiencia de la IA, explicados para personas.',
  applicationName: 'MAD Clon',
  manifest: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/manifest.webmanifest`,
  openGraph: {
    title: 'MAD Clon — el Clon de Miguel Ángel Domínguez',
    description:
      'Un equipo de IA que trabaja mientras Miguel Ángel Domínguez (MAD) vive su vida — los números del Clon de MAD, explicados para personas.',
    url: 'https://elclondemad.com/',
    siteName: 'MAD Clon',
    images: [{ url: '/images/og-madclon.png', width: 1200, height: 630, alt: 'MAD Clon — el Clon de Miguel Ángel Domínguez' }],
    locale: 'es_ES',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MAD Clon — el Clon de Miguel Ángel Domínguez',
    description:
      'Un equipo de IA que trabaja mientras Miguel Ángel Domínguez (MAD) vive su vida — los números del Clon de MAD, explicados para personas.',
    images: ['/images/og-madclon.png']
  }
}

const RootLayout = async (props: ChildrenType) => {
  const { children } = props

  // Type guard to ensure lang is a valid Locale

  // Vars

  const systemMode = await getSystemMode()
  const direction = 'ltr'

  return (
    <html id='__next' lang='es' dir={direction} suppressHydrationWarning>
      <body className='flex is-full min-bs-full flex-auto flex-col'>
        <InitColorSchemeScript attribute='data' defaultMode={systemMode} />
        <ArranqueApariencia id={apariencia.id} />
        {/* Precarga del modo alto contraste: evita parpadeo antes de React */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('madclon-contraste')==='1')document.documentElement.classList.add('fo-contraste')}catch(e){}"
          }}
        />
        <LangProvider>{children}</LangProvider>
        <RegistraSW />
      </body>
    </html>
  )
}

export default RootLayout
