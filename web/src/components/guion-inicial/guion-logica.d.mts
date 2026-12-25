export const CLAVE: string
export const NO_MAS: string
export const CLAVE_FORZAR: string
export const EVENTO_ABRIR: string
export function debeAbrirSola(estado: {
  permanente: string | null
  sesionOculta: boolean
  automatizado: boolean
  forzado: boolean
}): boolean
export function leerSesion(texto: string | null | undefined): { oculto: boolean; paso: number }
export function escribirSesion(estado: { oculto: boolean; paso: number }): string
export function estadoDelDestino(
  rect: { width: number; height: number; left: number; right: number } | null | undefined,
  anchoVentana: number
): 'ausente' | 'fuera' | 'visible'
export function pasoQueExiste(total: number, desde: number, sentido: 1 | -1, existe: (i: number) => boolean): number
export function numeracion(total: number, indice: number, existe: (i: number) => boolean): { n: number; total: number }
export function conNumeros(texto: string, n: number, total: number): string
