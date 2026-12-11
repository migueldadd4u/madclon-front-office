export type AduanaZona = 'entra' | 'procesa' | 'sale'
export type AduanaEstado = 'verde' | 'ambar' | 'rojo' | 'gris' | 'quieto' | 'pendiente'
export type PublicAduanaNodo = { id: string; zona: AduanaZona; estado: AduanaEstado; h24: number | null; d7: number | null; aparte: boolean }
export type PublicAduana = {
  version: 1; sampled_at: string
  totales: Record<AduanaZona, number>; horas: Record<AduanaZona, number[]>
  cuenta: Record<AduanaEstado, number>; nodos: PublicAduanaNodo[]
}
export const ADUANA_ZONAS: AduanaZona[]
export const ADUANA_ESTADOS: AduanaEstado[]
export const ADUANA_NODOS: Record<string, { zona: AduanaZona; es: string; en: string }>
export function isPublicAduana(value: unknown): value is PublicAduana
