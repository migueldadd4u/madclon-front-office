// Importes de /tokens: unidades enteras y separador del idioma de quien lee.
//
// Por qué existe (T-01, checklist del 28/11/2026): la página pintaba «~ 478,325 €» con el
// formato español en los dos idiomas. Son unos 478 euros, pero quien lee en inglés ve
// cuatrocientos setenta y ocho mil. Una estimación a precio de lista no tiene céntimos
// que defender, así que se redondea a la unidad y el separador de miles sale del idioma.

const LOCALES = { es: 'es-ES', en: 'en-GB' }

const formateadores = new Map()

const formateador = lang => {
  const locale = LOCALES[lang] ?? LOCALES.es

  if (!formateadores.has(locale)) {
    // useGrouping 'always': en español 4368 saldría sin punto (la norma agrupa desde
    // cinco cifras) y al lado de «150 M» o «18.202 M» se lee mejor «4.368».
    formateadores.set(locale, new Intl.NumberFormat(locale, { maximumFractionDigits: 0, useGrouping: 'always' }))
  }

  return formateadores.get(locale)
}

/** 478.325 → «478» · 4367.9 → «4.368» (es) / «4,368» (en) · sin dato → «—» */
export function fmtImporte(n, lang = 'es') {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—'

  // + 0 evita el «-0» de redondear un negativo minúsculo.
  return formateador(lang).format(Math.round(n) + 0)
}
