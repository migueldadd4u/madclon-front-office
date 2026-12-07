// Cifras del escaparate con el formato del idioma de quien lee.
//
// Por qué existe (T-03, visto el 30/11/2026 al arreglar T-01): /tokens en inglés enseñaba
// «909.391.252 tokens», «49,1 M» y «655 mil». Quien lee en inglés ve el punto como decimal,
// la coma como separador de miles y «mil» no le dice nada. En español la salida no cambia:
// es la misma que daban `fmt` y `fmtCorto` de lib/data.ts con es-ES fijo.

const LOCALES = { es: 'es-ES', en: 'en-GB' }

// Lo que se pide con un idioma que no está (o con un índice, si alguien pasa la función a
// un .map) sale en español, como antes.
const idioma = lang => (Object.hasOwn(LOCALES, lang) ? lang : 'es')

const formateadores = new Map()

const formateador = lang => {
  const locale = LOCALES[idioma(lang)]

  if (!formateadores.has(locale)) formateadores.set(locale, new Intl.NumberFormat(locale))

  return formateadores.get(locale)
}

/** 909391252 → «909.391.252» (es) / «909,391,252» (en) · sin dato → «—» */
export function fmtCifra(n, lang = 'es') {
  if (n === null || n === undefined || Number.isNaN(n)) return '—'

  return formateador(lang).format(n)
}

/** 451.208.022 → «451 M» · 49.100.000 → «49,1 M» (es) / «49.1 M» (en) · 655.000 → «655 mil» / «655 K» */
export function fmtCifraCorta(n, lang = 'es') {
  if (n === null || n === undefined) return '—'

  const en = idioma(lang) === 'en'

  if (Math.abs(n) >= 1_000_000) {
    const v = n / 1_000_000
    const decimal = v.toFixed(1)

    return `${v >= 100 ? Math.round(v) : en ? decimal : decimal.replace('.', ',')} M`
  }

  if (Math.abs(n) >= 10_000) return `${Math.round(n / 1000)} ${en ? 'K' : 'mil'}`

  return fmtCifra(n, lang)
}
