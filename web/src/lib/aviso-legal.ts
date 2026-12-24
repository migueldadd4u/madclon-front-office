// Datos identificativos del aviso legal de elclondemad.com (24/12/2026, orden de MAD:
// «los datos "legales" usas los de add4u de su web»).
//
// DE DÓNDE SALEN. Copiados tal cual del aviso legal vigente de Add4u
// (https://add4u.com/legal/aviso-legal, cotejado ese día con la página publicada).
// Si Add4u cambia su aviso, se cambia aquí: no se corrige de memoria.
//
// POR QUÉ VIVEN AQUÍ Y NO EN LA PÁGINA. Un CIF, un código postal, un tomo del
// registro o el número de una ley son identificadores, no cifras medidas, pero
// `check-hardcode` no distingue: cualquier dígito escrito en `src/app` tumba el
// build, y su regla prohíbe volver a las exenciones por frase o por fichero. Igual
// que los casos por cargo (`copia-casos.ts`), los datos fijos van en `src/lib` y la
// página los pinta. La prosa del aviso sí vive en la página, a la vista de
// `check-copy` y `check-hardcode`.

type Texto = { es: string; en: string }

export const TITULAR = {
  razonSocial: 'Add4u Soluciones para Gestión y Desarrollo S.L.',
  cif: 'B-84428879',
  domicilio: 'Calle Puerta de Abajo, 14 (28430) Alpedrete (Madrid)',
  registro: 'Registro Mercantil de Madrid, Tomo 23.518, folio 100, Asiento: 1/2059/699',
  telefono: { visible: '902 91 89 56', href: 'tel:+34902918956' },
  soporte: { visible: '91 857 91 53', href: 'tel:+34918579153' },
  fax: '91 130 98 38',
  correo: { visible: 'add4u@add4u.com', href: 'mailto:add4u@add4u.com' }
} as const

export const DOMINIO = 'elclondemad.com'

// Normas citadas en el aviso, con su nombre oficial.
export const NORMAS: Record<'lssi' | 'rgpd' | 'lopdgdd', Texto> = {
  lssi: {
    es: 'Ley 34/2002, de 11 de julio, de servicios de la sociedad de la información y de comercio electrónico',
    en: 'Spanish Act 34/2002, of 11 July, on information society services and electronic commerce'
  },
  rgpd: {
    es: 'Reglamento (UE) 2016/679, General de Protección de Datos',
    en: 'Regulation (EU) 2016/679, the General Data Protection Regulation'
  },
  lopdgdd: {
    es: 'Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales',
    en: 'Spanish Organic Act 3/2018, of 5 December, on personal data protection and the guarantee of digital rights'
  }
}

// Lo único que este sitio guarda en el navegador de quien lo visita. Medido el
// 24/12/2026 con un navegador limpio sobre el build: en la primera visita solo
// aparece `colorPref` (@core/hooks/useLayoutInit.ts); `madclon-front-office`
// (themeConfig.settingsCookieName) nace al cambiar la apariencia. Las dos son de
// sesión. El idioma, el alto contraste y el modo elegido van al almacenamiento
// local (lib/i18n.tsx, layout/shared/AltoContraste.tsx, components/theme). Si el
// sitio empieza a guardar otra cosa, se añade aquí y se cuenta en el aviso.
export const ALMACENAMIENTO = {
  cookiePreferencia: 'colorPref',
  cookieApariencia: 'madclon-front-office'
} as const

export const ACTUALIZADO: Texto = { es: '24 de diciembre de 2026', en: '24 December 2026' }
