// Next Imports
import localFont from 'next/font/local'

// MUI Imports
import type { Theme } from '@mui/material/styles'

// Type Imports
import type { Settings } from '@core/contexts/settingsContext'
import type { Skin, SystemMode } from '@core/types'

// Theme Options Imports
import overrides from './overrides'
import colorSchemes from './colorSchemes'
import spacing from './spacing'
import shadows from './shadows'
import customShadows from './customShadows'
import typography from './typography'

// Inter vive en el repo (son los mismos ficheros que servía Google, licencia OFL). Con next/font/google cada build los
// bajaba de Google y, cuando no respondía, el deploy salía en rojo: 5 noches en diciembre de 2026.
// Un solo fichero variable declarado por grosores, como hacía Google: así un 650 se sigue pintando como 700.
const inter = localFont({
  src: [
    { path: '../../assets/fuentes/inter/inter-latin.woff2', weight: '300', style: 'normal' },
    { path: '../../assets/fuentes/inter/inter-latin.woff2', weight: '400', style: 'normal' },
    { path: '../../assets/fuentes/inter/inter-latin.woff2', weight: '500', style: 'normal' },
    { path: '../../assets/fuentes/inter/inter-latin.woff2', weight: '600', style: 'normal' },
    { path: '../../assets/fuentes/inter/inter-latin.woff2', weight: '700', style: 'normal' },
    { path: '../../assets/fuentes/inter/inter-latin.woff2', weight: '800', style: 'normal' },
    { path: '../../assets/fuentes/inter/inter-latin.woff2', weight: '900', style: 'normal' }
  ],
  display: 'swap',
  adjustFontFallback: 'Arial',
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'
    }
  ]
})

// Letras de otras lenguas latinas (ő, ș, ł…): el navegador solo la baja si la página las usa.
const interExt = localFont({
  src: [
    { path: '../../assets/fuentes/inter/inter-latin-ext.woff2', weight: '300', style: 'normal' },
    { path: '../../assets/fuentes/inter/inter-latin-ext.woff2', weight: '400', style: 'normal' },
    { path: '../../assets/fuentes/inter/inter-latin-ext.woff2', weight: '500', style: 'normal' },
    { path: '../../assets/fuentes/inter/inter-latin-ext.woff2', weight: '600', style: 'normal' },
    { path: '../../assets/fuentes/inter/inter-latin-ext.woff2', weight: '700', style: 'normal' },
    { path: '../../assets/fuentes/inter/inter-latin-ext.woff2', weight: '800', style: 'normal' },
    { path: '../../assets/fuentes/inter/inter-latin-ext.woff2', weight: '900', style: 'normal' }
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF'
    }
  ]
})

const theme = (settings: Settings, mode: SystemMode, direction: Theme['direction']): Theme => {
  return {
    direction,
    components: overrides(settings.skin as Skin),
    colorSchemes: colorSchemes(settings.skin as Skin),
    ...spacing,
    shape: {
      borderRadius: 10,
      customBorderRadius: {
        xs: 2,
        sm: 4,
        md: 6,
        lg: 8,
        xl: 10
      }
    },
    shadows: shadows(mode),
    typography: typography(`var(--clon-letra, ${interExt.style.fontFamily}, ${inter.style.fontFamily})`),
    customShadows: customShadows(mode),
    mainColorChannels: {
      light: '38 43 67',
      dark: '234 234 255',
      lightShadow: '38 43 67',
      darkShadow: '16 17 33'
    }
  } as Theme
}

export default theme
