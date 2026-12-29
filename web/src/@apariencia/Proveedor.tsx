// Componente de servidor: valida lo guardado y calcula la hoja aquí, así el primer
// pintado ya es el bueno y el navegador no baja el motor para verlo. En las webs
// estáticas no hay cookie que leer: lo adelanta `ArranqueApariencia`.

import type { ReactNode } from 'react'

import { ContextoDeApariencia } from './Contexto'
import { componer, leerApariencia } from './nucleo'
import type { ConfigApariencia } from './nucleo'

type Props = {
  config: ConfigApariencia

  /** El texto de la cookie, tal como lo leyó el servidor. */
  guardada?: string | null

  /** Web estática: no hay servidor que lea nada, se guarda en el navegador. */
  estatico?: boolean
  children: ReactNode
}

export const ProveedorApariencia = ({ config, guardada, estatico = false, children }: Props) => (
  <ContextoDeApariencia config={config} inicial={componer(leerApariencia(guardada), config)} estatico={estatico}>
    {children}
  </ContextoDeApariencia>
)
