// Next Imports
import type { Metadata } from 'next'

// Component Imports
import AvisoLegal from './AvisoLegal'

// La página es de servidor para poder declarar sus metadatos; la vista es de cliente
// porque cambia de idioma con el conmutador. El título coincide con el que el
// proveedor de idioma pone en el navegador (`sección — sitio`), para que no parpadee.
export const metadata: Metadata = {
  title: 'Aviso legal — MAD Clon — el Clon de Miguel Ángel Domínguez',
  description:
    'Aviso legal de elclondemad.com: titular del sitio, condiciones de uso, propiedad intelectual, privacidad, cookies y legislación aplicable.',
  alternates: { canonical: '/aviso-legal/' }
}

const AvisoLegalPage = () => <AvisoLegal />

export default AvisoLegalPage
