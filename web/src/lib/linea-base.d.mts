export function fechaLineaBase(
  tokens: { linea_base_fecha?: string } | null | undefined,
  serie: { linea_base?: { congelada?: string } } | null | undefined
): string | null
export function fechaCorta(iso: string | null | undefined): string
export function fechaLarga(iso: string | null | undefined): string
