// Fecha de la línea base de /eficiencia — UNA sola fuente para toda la página.
//
// E-01 (acta del 22/11/2026): la entradilla leía la fecha de tokens.json
// (`linea_base_fecha`, que el exportador saca de un texto del panel y a menudo no
// viene) y el comparador «antes/después» la leía de serie.json
// (`linea_base.congelada`, que sí viene). Resultado: la misma página decía «su fecha
// no viene en los datos de hoy» y, dos tarjetas más abajo, «antes 26/07».
//
// Manda serie.json, que es la línea base que de verdad se compara; tokens.json solo
// sirve de respaldo. La fecha es de calendario (AAAA-MM-DD), no un instante: se
// trata como texto y nunca pasa por `Date`, que la correría un día al oeste de UTC.
// (Temporal.PlainDate sería lo moderno, pero Safari aún no lo trae.)

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/

/** AAAA-MM-DD de la línea base, o null si ninguna fuente la trae bien formada. */
export function fechaLineaBase(tokens, serie) {
  for (const v of [serie?.linea_base?.congelada, tokens?.linea_base_fecha]) {
    if (typeof v === 'string' && ISO.test(v.trim())) return v.trim()
  }

  return null
}

/** «26/07» — la forma corta del comparador. */
export function fechaCorta(iso) {
  const m = ISO.exec(iso ?? '')

  return m ? `${m[3]}/${m[2]}` : ''
}

/** «26/07/2026» — la forma larga de la entradilla. */
export function fechaLarga(iso) {
  const m = ISO.exec(iso ?? '')

  return m ? `${m[3]}/${m[2]}/${m[1]}` : ''
}
