// Aparte del núcleo para que una portada no baje el motor de colores con ella.

/**
 * Los bloques en el orden de la persona. Uno que no conocía (nuevo en el catálogo)
 * entra detrás del que lo precede de fábrica, no al final de todo.
 */
export function ordenarBloques<T extends string>(deFabrica: readonly T[], orden: readonly string[] | undefined): T[] {
  if (!orden?.length) return [...deFabrica]

  const salida = orden.filter((id): id is T => (deFabrica as readonly string[]).includes(id))

  deFabrica.forEach((id, i) => {
    if (salida.includes(id)) return

    const previo = i === 0 ? -1 : salida.indexOf(deFabrica[i - 1])

    salida.splice(previo + 1, 0, id)
  })

  return salida
}
