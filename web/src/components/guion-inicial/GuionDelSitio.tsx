'use client'

// El guion inicial del escaparate público: los pasos de ESTA casa, en español y en inglés.
// La mecánica (GuionInicial) es la misma en los tres frontales.

import { useMemo } from 'react'

import GuionInicial from './GuionInicial'
import type { PasoGuion, TextosGuion } from './GuionInicial'
import { useLang } from '@/lib/i18n'
import type { StrKey } from '@/lib/i18n'

const MENU = '.ts-menu-root'

const PASOS: { ruta: string; titulo: StrKey; texto: StrKey }[] = [
  { ruta: '/como-funciona', titulo: 'nav_como_funciona', texto: 'guion_paso_como_funciona' },
  { ruta: '/funcionalidades', titulo: 'nav_funcionalidades', texto: 'guion_paso_funcionalidades' },
  { ruta: '/retos', titulo: 'nav_retos', texto: 'guion_paso_retos' },
  { ruta: '/clones', titulo: 'nav_clones', texto: 'guion_paso_clones' },
  { ruta: '/preguntas', titulo: 'nav_preguntas', texto: 'guion_paso_preguntas' }
]

const GuionDelSitio = () => {
  const { t } = useLang()

  const pasos = useMemo<PasoGuion[]>(
    () => PASOS.map(p => ({ destino: `${MENU} a[href^='${p.ruta}']`, titulo: t(p.titulo), texto: t(p.texto) })),
    [t]
  )

  const textos = useMemo<TextosGuion>(
    () => ({
      nombre: t('guion_nombre'),
      paso: t('guion_paso'),
      abreMenu: t('guion_abre_menu'),
      anterior: t('guion_anterior'),
      siguiente: t('guion_siguiente'),
      ahoraNo: t('guion_ahora_no'),
      noMas: t('guion_no_mas'),
      finTitulo: t('guion_fin_titulo'),
      finTexto: t('guion_fin_texto'),
      repetir: t('guion_repetir')
    }),
    [t]
  )

  return <GuionInicial pasos={pasos} textos={textos} />
}

export default GuionDelSitio
