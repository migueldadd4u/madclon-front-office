'use client'

// Next Imports
import { usePathname } from 'next/navigation'

// Component Imports
import Link from '@/components/Link'

// Hook Imports
import { useLang } from '@/lib/i18n'

// El enlace al aviso legal del pie (24/12/2026). Va en los dos pies —vertical y
// horizontal— y siempre visible, también en móvil: quién responde del sitio no
// puede depender del ancho de la pantalla.
//
// El aviso legal no está en el menú lateral, así que este enlace es el único que
// puede decir «estás aquí»: lleva `aria-current` cuando la página abierta es esa.
// El área de toque va a 44 px de alto, como el sello de versión que tiene al lado.
const EnlaceAvisoLegal = () => {
  const { t } = useLang()
  const pathname = usePathname()
  const aqui = pathname.replace(/\/$/, '') === '/aviso-legal'

  return (
    <Link
      href='/aviso-legal'
      aria-current={aqui ? 'page' : undefined}
      className='inline-flex items-center min-bs-[44px] text-textSecondary text-sm underline underline-offset-4 hover:text-primary'
    >
      {t('nav_aviso_legal')}
    </Link>
  )
}

export default EnlaceAvisoLegal
