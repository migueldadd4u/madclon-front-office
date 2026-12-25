#!/usr/bin/env node
// check-contrato.mjs — el contrato entre los datos y la web.
//
// check-hardcode vigila las CIFRAS escritas a mano. Este script vigila lo otro
// que envejece en silencio: el CONTENIDO escrito a mano y los mapas por perfil
// que no crecen cuando crece la flota.
//
// Nace de la ronda R7 (2026-08-12), después de que /historia sirviera durante
// dos semanas un último capítulo del 28 de julio y un contador de bitácoras
// congelado: la exención de check-hardcode cubría el fichero entero.
//
// Determinista: lo decide el script, no el criterio de un modelo.
//
//   node scripts/check-contrato.mjs   → informe + salida 1 si hay fallos

import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

import { generar } from './build-historia.mjs'
import { generar as generarCopia } from './build-copia-publica.mjs'
import { generar as generarRetos, titulosPublicosHorneados } from './build-copia-retos.mjs'
import { generar as generarCasos } from './build-copia-casos.mjs'
import { generar as generarFamilia } from './build-copia-familia.mjs'
import { comprobarIconos } from './check-iconos.mjs'
import { SALIDA_PUERTA_CLONES, SALIDAS_NAVEGABLES_DECLARADAS } from './public-safety.mjs'

const COLORES_VALIDOS = ['primary', 'success', 'info', 'warning', 'error', 'secondary']
const RE_ICONO = /^ri-[a-z0-9-]+$/
const RE_FECHA = /^\d{4}-\d{2}-\d{2}$/

// Días que la narración puede ir por detrás del trabajo antes de cantar. Mismo
// umbral que aplica el exportador (DIAS_HISTORIA_RANCIA) y que confiesa la web.
const DIAS_HISTORIA_RANCIA = 21

// El director no orbita: es el centro del mini-mapa de la anatomía.
const PERFIL_DIRECTOR = 'clon'

const leerJSON = ruta => JSON.parse(readFileSync(ruta, 'utf8'))

/** Claves de un objeto literal `const NOMBRE… = { a: …, b: … }` de un .tsx. */
function clavesDeMapa(fuente, nombre) {
  const inicio = fuente.indexOf(`const ${nombre}`)

  if (inicio === -1) return null
  const abre = fuente.indexOf('{', inicio)
  const cierra = fuente.indexOf('\n}', abre)

  if (abre === -1 || cierra === -1) return null

  return [...fuente.slice(abre, cierra).matchAll(/^\s{2}([a-z][a-z0-9_]*)\s*:/gim)].map(m => m[1])
}

/** Perfiles citados en el array `const ORBITA = [{ perfil: 'x', … }]`. */
function perfilesDeOrbita(fuente) {
  const inicio = fuente.indexOf('const ORBITA')

  if (inicio === -1) return null
  const cierra = fuente.indexOf('\n]', inicio)

  return [...fuente.slice(inicio, cierra).matchAll(/perfil:\s*'([^']+)'/g)].map(m => m[1])
}

// Lista blanca del bloque `overview.retos` (arco cero-a-cien, fase 7; HU-C12, HU-P07a). La
// escribe el exportador copiando la porción pública del índice del panel privado; cualquier
// clave de más es un camino de fuga (13/08: la fuga viajaba en un JSON de DATOS).
const CLAVES_RETOS_OK = ['estado', 'version', 'generado', 'retos', 'agregado']
const CLAVES_RETO = ['titulo_publico', 'escala', 'porcentaje', 'hechos', 'total', 'unidad', 'terminado']
const CLAVES_AGREGADO = ['vivos', 'terminados', 'avanceMedio', 'porEscala', 'diasDelMasParado']

const mismas = (obj, lista) => obj !== null && typeof obj === 'object' && !Array.isArray(obj) &&
  Object.keys(obj).length === lista.length && lista.every(k => Object.hasOwn(obj, k))

/**
 * Reglas de HU-P07a sobre `overview.retos`: (1) lista blanca de campos; (2) cero títulos fuera de
 * los `publico-<n>` horneados de exporter/retos.md; (3) el agregado existe solo con 5 o más y
 * cuadra con la lista. Pura: la usan este script y su test.
 * @returns {{ fallos: {regla: string, evidencia: string}[], avisos: string[] }}
 */
export function comprobarRetosPublicados(bloque, titulosHorneados) {
  const fallos = []
  const avisos = []
  const falla = (regla, evidencia) => fallos.push({ regla, evidencia })

  if (bloque === undefined) {
    avisos.push('overview.json sin bloque `retos`: lote de un exportador anterior; la página dice «en revisión»')

    return { fallos, avisos }
  }

  if (bloque?.estado === 'en revisión') {
    if (!mismas(bloque, ['estado'])) falla('retos-campo-fuera-de-lista', '«en revisión» no lleva más claves que `estado`')

    return { fallos, avisos }
  }

  if (bloque?.estado !== 'ok' || !mismas(bloque, CLAVES_RETOS_OK) || !Array.isArray(bloque.retos)) {
    falla('retos-campo-fuera-de-lista', `overview.retos no es la lista blanca: claves ${JSON.stringify(Object.keys(bloque ?? {}))}`)

    return { fallos, avisos }
  }

  const { retos, agregado } = bloque

  if (retos.length > 5) falla('retos-mas-de-cinco', `${retos.length} retos: como mucho los 5 más activos (P-4)`)

  retos.forEach((r, i) => {
    if (!mismas(r, CLAVES_RETO)) {
      falla('retos-campo-fuera-de-lista', `retos[${i}] lleva ${JSON.stringify(Object.keys(r ?? {}))}`)

      return
    }

    if (!titulosHorneados.includes(r.titulo_publico)) {
      falla('retos-titulo-no-declarado',
        `retos[${i}] publica un título que no es ningún \`publico-<n>\` de exporter/retos.md ` +
        '(un título privado viajando en el dato, o falta su bloque con la traducción)')
    }
  })

  if (retos.length < 5 && agregado !== null) {
    falla('retos-agregado-no-cuadra', `agregado con ${retos.length} retos: con menos de 5 no hay medias (HU-P02d)`)
  } else if (retos.length >= 5) {
    if (!mismas(agregado, CLAVES_AGREGADO)) {
      falla('retos-agregado-no-cuadra', 'con 5 retos el agregado tiene que existir y ser la lista blanca')
    } else {
      const conPct = retos.filter(r => r.porcentaje !== null).map(r => r.porcentaje)
      const medio = conPct.length ? Math.round(conPct.reduce((s, x) => s + x, 0) / conPct.length) : null
      const terminados = retos.filter(r => r.terminado).length
      const porEscala = Object.values(agregado.porEscala ?? {}).reduce((s, x) => s + x, 0)

      if (agregado.avanceMedio !== medio) falla('retos-agregado-no-cuadra', `avance medio ${agregado.avanceMedio} ≠ ${medio} de la lista`)
      if (agregado.terminados !== terminados) falla('retos-agregado-no-cuadra', `terminados ${agregado.terminados} ≠ ${terminados} de la lista`)
      if (agregado.vivos + agregado.terminados > retos.length) falla('retos-agregado-no-cuadra', 'vivos + terminados supera la lista')
      if (porEscala !== retos.length) falla('retos-agregado-no-cuadra', `por altura suma ${porEscala}, la lista tiene ${retos.length}`)
    }
  }

  return { fallos, avisos }
}

export function comprobarContrato(base = process.cwd()) {
  /** Lee un fichero o devuelve null: un fichero que falta es un fallo con nombre, no una excepción. */
  const leerSiExiste = url => {
    try {
      return readFileSync(url, 'utf8')
    } catch {
      return null
    }
  }

  const fallos = []
  const avisos = []
  const notas = []
  const falla = (regla, evidencia) => fallos.push({ regla, evidencia })

  // ── 1 · la historia llega de su fuente única, no escrita en la página ───────
  const pagina = join(base, 'src/app/(dashboard)/historia/page.tsx')
  const fuentePagina = existsSync(pagina) ? readFileSync(pagina, 'utf8') : ''

  if (/const HITOS\s*[:=]/.test(fuentePagina)) {
    falla('historia-en-codigo', 'historia/page.tsx vuelve a declarar HITOS: los capítulos van en exporter/historia.md')
  }

  // El 12/08 los capítulos se colgaron de overview.json y un documento cacheado
  // por el service worker dejó la línea de tiempo EN BLANCO durante un día.
  // El histórico tiene que viajar con el build, no con un dato cacheable.
  if (fuentePagina && !/HITOS_BUILD/.test(fuentePagina)) {
    falla('historia-colgada-del-dato',
      'historia/page.tsx ya no pinta HITOS_BUILD: si los capítulos dependen de overview.json, ' +
      'un lote cacheado deja la línea de tiempo en blanco')
  }

  // ── 1b · los capítulos horneados coinciden con exporter/historia.md ─────────
  // Se hornean en el build para que un overview.json cacheado no pueda dejar la
  // línea de tiempo en blanco (incidente del 12/08). Si alguien edita a mano el
  // fichero generado, o lo deja sin regenerar, la web y su fuente divergen.
  let horneados = []

  try {
    const { cuerpo, hitos, avisos: avisosMd } = generar()

    horneados = hitos
    avisosMd.forEach(a => avisos.push(`exporter/historia.md · ${a}`))

    const generado = join(base, 'src/lib/historia-hitos.ts')
    const enDisco = existsSync(generado) ? readFileSync(generado, 'utf8') : ''

    if (enDisco !== cuerpo) {
      falla('historia-horneada-desfasada',
        'src/lib/historia-hitos.ts no coincide con exporter/historia.md — regenera con `node scripts/build-historia.mjs`')
    }
  } catch (e) {
    falla('historia-md-ilegible', `no se pudo leer exporter/historia.md: ${e.message}`)
  }

  // ── 2 · el lote publicado trae una historia bien formada ────────────────────
  const rutaOverview = join(base, 'public/data/overview.json')

  if (!existsSync(rutaOverview)) {
    falla('overview-ausente', 'public/data/overview.json no existe: ejecuta `make data`')
  } else {
    const overviewLote = leerJSON(rutaOverview)
    const historia = overviewLote.historia

    // ── 2b · los retos publicados cumplen el contrato (HU-P07a) ───────────────
    const r = comprobarRetosPublicados(overviewLote.retos, titulosPublicosHorneados(generarRetos().bloques))

    r.fallos.forEach(f => falla(f.regla, f.evidencia))
    r.avisos.forEach(a => avisos.push(a))

    if (!historia) {
      falla('historia-ausente', 'overview.json no trae el bloque `historia` (exportador viejo o `make data` sin correr)')
    } else {
      const hitos = historia.hitos || []

      if (hitos.length === 0) falla('historia-vacia', 'overview.json trae `historia` sin un solo capítulo')

      hitos.forEach(h => {
        const donde = `hito ${h.fecha ?? '(sin fecha)'}`

        if (!RE_FECHA.test(h.fecha || '')) falla('hito-fecha', `${donde}: la fecha no es AAAA-MM-DD`)
        if (!RE_ICONO.test(h.icono || '')) falla('hito-icono', `${donde}: icono «${h.icono}» fuera del set ri-*`)
        if (!COLORES_VALIDOS.includes(h.color)) falla('hito-color', `${donde}: color «${h.color}» no es del tema`)

        for (const campo of ['es_titulo', 'es_texto', 'en_titulo', 'en_texto']) {
          if (!h[campo]) falla('hito-idioma', `${donde}: falta ${campo} (la web es bilingüe)`)
        }
      })

      if (historia.bitacoras == null) falla('bitacoras', 'historia.bitacoras viene vacío: el contador de la web quedaría en «—»')
      if (!historia.nacimiento) falla('nacimiento', 'historia.nacimiento viene vacío: los días de vida quedarían en «—»')

      // Frescura narrativa: avisa, NO tumba. Un capítulo con retraso no puede
      // bloquear la publicación del refresco nocturno de datos.
      const dias = historia.dias_sin_capitulo

      if (typeof dias === 'number' && dias > DIAS_HISTORIA_RANCIA) {
        avisos.push(`la historia lleva ${dias} días sin capítulo (último ${historia.ultimo_hito}) — añade un bloque a exporter/historia.md`)
      }

      // El lote y el build tienen que contar la MISMA historia: si divergen, uno
      // de los dos se publicó sin el otro.
      if (horneados.length && hitos.length && horneados.length !== hitos.length) {
        falla('historia-descuadrada',
          `el build hornea ${horneados.length} capítulos y overview.json publica ${hitos.length}: ` +
          'regenera los datos (`make data`) y vuelve a construir')
      }

      notas.push(`${hitos.length} capítulos · ${historia.bitacoras} bitácoras · último ${historia.ultimo_hito}`)
    }
  }

  // ── 3 · la flota no puede crecer sin marca ──────────────────────────────────
  const rutaClones = join(base, 'public/data/clones.json')
  const rutaAnatomia = join(base, 'src/components/dashboard/AnatomiaClon.tsx')

  if (existsSync(rutaClones) && existsSync(rutaAnatomia)) {
    const perfiles = (leerJSON(rutaClones).clones || []).map(c => c.perfil).filter(Boolean)
    const fuente = readFileSync(rutaAnatomia, 'utf8')

    const mapas = {
      ICONOS_CLON: clavesDeMapa(fuente, 'ICONOS_CLON'),
      COLORES_CLON: clavesDeMapa(fuente, 'COLORES_CLON'),
      CIERRE: clavesDeMapa(fuente, 'CIERRE')
    }

    for (const [nombre, claves] of Object.entries(mapas)) {
      if (!claves) {
        falla('mapa-ilegible', `no se pudo leer ${nombre} en AnatomiaClon.tsx`)
        continue
      }

      const huerfanos = perfiles.filter(p => !claves.includes(p))

      if (huerfanos.length) {
        falla('perfil-sin-marca', `${nombre} no cubre ${huerfanos.join(', ')}: ese clon saldría sin icono/color/texto propio`)
      }
    }

    const orbita = perfilesDeOrbita(fuente)

    if (!orbita) {
      falla('orbita-ilegible', 'no se pudo leer ORBITA en AnatomiaClon.tsx')
    } else {
      const deberian = perfiles.filter(p => p !== PERFIL_DIRECTOR)
      const faltan = deberian.filter(p => !orbita.includes(p))
      const sobran = orbita.filter(p => !deberian.includes(p))

      if (faltan.length || sobran.length) {
        falla('orbita-desalineada',
          `el mini-mapa no coincide con la flota real${faltan.length ? ` · faltan ${faltan.join(', ')}` : ''}` +
          `${sobran.length ? ` · sobran ${sobran.join(', ')}` : ''}`)
      }
    }

    notas.push(`flota ${perfiles.length} perfiles · órbita ${orbita ? orbita.length : '?'}`)
  }

  // ── 4 · las palabras de la flota: horneadas, y del sitio correcto ──────────
  // El 13/08/2026 /flota llevaba meses publicando el `**Misión:**` de las vistas
  // privadas de subclones y el `rol` de la tabla del vault, palabra por palabra:
  // el nombre de una operación patrimonial viva, los nombres de las empresas y
  // varios tecnicismos sin traducir. Ni public-safety ni check-copy lo vieron,
  // porque los dos auditan el CÓDIGO y esto viajaba en un JSON de DATOS.
  //
  // Se arregló en dos movimientos, y esta regla vigila los dos:
  //   a) el copy vive en exporter/misiones.md + exporter/conexiones.md, curado;
  //   b) viaja HORNEADO en el build, no en el lote — que es cacheable 24 h y
  //      dejaría la flota muda (misma lección que la regla 1b, de /historia).
  //
  // No enumera palabras prohibidas: eso solo detecta el pasado. Exige que el
  // fichero horneado SEA, carácter a carácter, el de sus fuentes, y que el lote
  // no traiga texto ninguno — solo las claves con las que se cruza.
  let horneada = null

  try {
    const { cuerpo, oficios, conexiones, avisos: avisosMd } = generarCopia()

    horneada = { oficios, conexiones }
    avisosMd.forEach(a => avisos.push(`copia pública · ${a}`))

    const generado = join(base, 'src/lib/copia-publica.ts')
    const enDisco = existsSync(generado) ? readFileSync(generado, 'utf8') : ''

    if (enDisco !== cuerpo) {
      falla('copia-publica-desfasada',
        'src/lib/copia-publica.ts no coincide con exporter/misiones.md + conexiones.md — ' +
        'regenera con `node scripts/build-copia-publica.mjs`')
    }
  } catch (e) {
    falla('copia-publica-ilegible', `no se pudieron leer las fuentes de copy público: ${e.message}`)
  }

  // Las páginas tienen que pintar lo horneado. Si alguien vuelve a colgar el
  // copy del dato, esto falla aunque el lote de ese día lo traiga y se vea bien.
  for (const [ruta, simbolo] of [
    ['src/app/(dashboard)/flota/page.tsx', 'OFICIOS_BUILD'],
    ['src/components/dashboard/AnatomiaClon.tsx', 'OFICIOS_BUILD'],
    ['src/components/dashboard/AnatomiaClon.tsx', 'CONEXIONES_BUILD'],
    ['src/app/(dashboard)/salud/page.tsx', 'CONEXIONES_BUILD']
  ]) {
    const fuente = existsSync(join(base, ruta)) ? readFileSync(join(base, ruta), 'utf8') : ''

    if (fuente && !fuente.includes(simbolo)) {
      falla('copia-colgada-del-dato',
        `${ruta} ya no pinta ${simbolo}: si el copy vuelve a depender del lote, ` +
        'un dato cacheado deja la página muda')
    }
  }

  if (existsSync(rutaClones) && horneada) {
    const datos = leerJSON(rutaClones)
    const clones = datos.clones || []
    const integraciones = datos.integraciones || []

    // a) ni el texto del vault ni su sustituto público viajan en el lote
    const PROHIBIDAS_CLON = ['rol', 'mision', 'es_rol', 'en_rol', 'es_mision', 'en_mision']
    const PROHIBIDAS_INTEGRA = ['nombre', 'es_nombre', 'en_nombre']

    clones.forEach(c => {
      for (const campo of PROHIBIDAS_CLON) {
        if (campo in c) {
          falla('flota-texto-en-el-lote',
            `clon «${c.perfil}»: clones.json trae «${campo}» — las palabras van horneadas, ` +
            'y si son del vault además son privadas')
        }
      }

      if (!horneada.oficios[c.perfil]) {
        falla('flota-sin-copia-publica',
          `clon «${c.perfil}»: no tiene bloque en exporter/misiones.md — su tarjeta saldría muda`)
      }
    })

    // b) las conexiones se cruzan por clave, y cada clave tiene nombre público
    const claves = new Set()

    integraciones.forEach(i => {
      for (const campo of PROHIBIDAS_INTEGRA) {
        if (campo in i) {
          falla('conexion-texto-en-el-lote',
            `integración «${i.clave ?? '?'}»: el lote trae «${campo}» — la etiqueta del vault ` +
            'lleva dentro el nombre de las organizaciones, y el nombre público va horneado')
        }
      }

      if (!i.clave) {
        falla('conexion-sin-clave', 'una integración llega sin `clave`: nada puede cruzarla con su clon')

        return
      }

      claves.add(i.clave)

      if (!horneada.conexiones[i.clave]) {
        falla('conexion-sin-nombre-publico',
          `integración «${i.clave}»: sin bloque en exporter/conexiones.md — saldría anónima en /salud ` +
          '(saca la clave con `python3 exporter/export_panel.py --claves-conexiones`)')
      }
    })

    // c) el cruce cierra: toda conexión citada por un clon existe arriba
    clones.forEach(c => {
      for (const clave of [c.correo, ...(c.calendarios || [])].filter(Boolean)) {
        if (!claves.has(clave)) {
          falla('conexion-huerfana',
            `clon «${c.perfil}» cita la conexión «${clave}», que no está en integraciones: ` +
            'su capa 2 la pintaría como «sin señal»')
        }
      }
    })

    notas.push(`copia horneada ${Object.keys(horneada.oficios).length} oficios · ${integraciones.length} conexiones`)
  }

  // ── 5) La página de los retos (arco «El escaparate cuenta el reto», 05/09/2026) ──
  // Tres cosas que no se pueden romper sin que nadie se entere:
  //   a) lo horneado coincide con exporter/retos.md y no falta ningún bloque;
  //   b) «lo que el clon no hace» está en la MISMA tarjeta que «cómo propone» —
  //      contado a medias, esto parece vigilancia (decisión de MAD, P-7);
  //   c) con menos de 5 retos la página no pinta medias: una media de pocos no es una
  //      tendencia (fase 7: el aviso sigue; las medias solo salen con 5, del dato);
  //   d) el avance que sí se pinta viene del dato y lleva su procedencia.
  {
    const retos = generarRetos()

    if (retos.avisos.length) {
      retos.avisos.forEach(a => falla('copia-retos-incompleta', `exporter/retos.md: ${a}`))
    }

    const horneadoRetos = leerSiExiste(new URL('../src/lib/copia-retos.ts', import.meta.url))

    if (horneadoRetos !== retos.cuerpo) {
      falla('copia-retos-desfasada',
        'src/lib/copia-retos.ts no coincide con exporter/retos.md — regenera con ' +
        '`node scripts/build-copia-retos.mjs`')
    }

    const pagina = leerSiExiste(new URL('../src/app/(dashboard)/retos/page.tsx', import.meta.url))

    if (!pagina) {
      falla('retos-sin-pagina', 'src/app/(dashboard)/retos/page.tsx no existe: el menú apuntaría a un 404')
    } else {
      const iCom = pagina.indexOf('data-como-propone')
      const iNo = pagina.indexOf('data-no-hace')
      const cierre = iCom === -1 ? -1 : pagina.indexOf('</Card>', iCom)

      if (iCom === -1 || iNo === -1 || iNo < iCom || (cierre !== -1 && iNo > cierre)) {
        falla('contrapeso-separado',
          '«lo que el clon no hace» (data-no-hace) tiene que ir DENTRO de la misma tarjeta que ' +
          '«cómo propone» (data-como-propone): separarlos deja media verdad en una web pública')
      }

      if (!pagina.includes('data-sin-cifras')) {
        falla('retos-sin-aviso-de-cifras',
          'con menos de 5 retos no hay agregados: la página debe llevar el bloque data-sin-cifras que lo dice')
      }

      // El avance viene del dato (overview.retos) y se pinta con su procedencia; ni una cifra a mano.
      if (!pagina.includes('data-retos-avance') || !pagina.includes('data-retos-procedencia')) {
        falla('retos-avance-sin-procedencia',
          'retos/page.tsx tiene que pintar el avance (data-retos-avance) con su procedencia (data-retos-procedencia)')
      }
    }

    notas.push(`copia de retos ${Object.keys(retos.bloques).length} bloques`)
  }

  // ── 6 · los casos «para quien decide» (arco del 22/11/2026) ─────────────────
  // La portada explica el clon a quien dirige una institución con casos por cargo
  // INVENTADOS. Tres cosas no se pueden romper, y las tres se rompen en silencio:
  //  a) el contenido: la fuente cumple sus reglas (cuatro etapas, canales que el
  //     clon ingiere de verdad, ES y EN, ninguna promesa de resultado) y lo
  //     horneado es exactamente lo que dice la fuente;
  //  b) el rótulo: un caso inventado sin «Caso ilustrativo» a la vista parece un
  //     cliente, y eso en una web pública es publicidad engañosa;
  //  c) el sitio: los casos viven en exporter/casos.md, no escritos en React, que
  //     es donde antes necesitaban una exención literal en check-hardcode.
  let casos = null

  try {
    casos = generarCasos()
  } catch (e) {
    falla('casos-md-ilegible', `no se pudo leer exporter/casos.md: ${e.message}`)
  }

  if (casos) {
    casos.avisos.forEach(a => falla('casos-fuente', `exporter/casos.md · ${a}`))

    if (leerSiExiste(join(base, 'src/lib/copia-casos.ts')) !== casos.cuerpo) {
      falla('casos-horneados-desfasados',
        'src/lib/copia-casos.ts no coincide con exporter/casos.md — regenera con `node scripts/build-copia-casos.mjs`')
    }

    const componente = leerSiExiste(join(base, 'src/components/dashboard/CasosPorCargo.tsx'))

    if (componente === null) {
      falla('casos-sin-componente', 'falta src/components/dashboard/CasosPorCargo.tsx: los casos horneados no se pintan en ningún sitio')
    } else {
      const iRotulo = componente.indexOf('data-demo-sintetica')
      const iPaneles = componente.indexOf("role='tabpanel'")

      if (iRotulo === -1 || !componente.includes("tx('rotulo').titulo") || !componente.includes("tx('rotulo').texto")) {
        falla('casos-sin-rotulo',
          'CasosPorCargo.tsx tiene que pintar el rótulo «Caso ilustrativo» (data-demo-sintetica, bloque «rotulo»): ' +
          'un caso inventado sin rótulo parece un cliente')
      } else if (iPaneles !== -1 && iRotulo > iPaneles) {
        falla('casos-rotulo-despues',
          'el rótulo «Caso ilustrativo» tiene que ir ANTES de los casos, no detrás: quien lee el primero ya tiene que saberlo')
      }

      if (!componente.includes('casosPorCargo(')) {
        falla('casos-fuera-de-la-fuente', 'CasosPorCargo.tsx ya no lee los casos de la fuente horneada (casosPorCargo)')
      }
    }

    const portada = leerSiExiste(join(base, 'src/components/dashboard/EscaparateClon.tsx')) ?? ''

    if (/const COPY\s*=/.test(portada)) {
      falla('casos-en-codigo',
        'EscaparateClon.tsx vuelve a declarar COPY: el texto de la portada va en exporter/casos.md, no escrito en React')
    }

    notas.push(`${casos.orden.length} casos por cargo · ${Object.keys(casos.textos).length} bloques «para quien decide»`)
  }

  // ── 6b · los clones que nacen del proyecto (/clones, 25/12/2026) ─────────────
  // La página presenta clones de OTROS cargos en una web pública. Se vigila:
  //  a) la fuente cumple sus reglas (ficha entera, ES y EN, estado y color de
  //     lista, ni cifras, ni direcciones, ni promesas) y lo horneado es lo que dice;
  //  b) la página pinta la fuente horneada y no trae fichas escritas en React;
  //  c) la puerta común va UNA vez y cada salida de la página es una de las
  //     declaradas en public-safety, sin que sobre ni falte ninguna.
  let familia = null

  try {
    familia = generarFamilia()
  } catch (e) {
    falla('familia-md-ilegible', `no se pudo leer exporter/familia.md: ${e.message}`)
  }

  if (familia) {
    familia.avisos.forEach(a => falla('familia-fuente', `exporter/familia.md · ${a}`))

    if (leerSiExiste(join(base, 'src/lib/copia-familia.ts')) !== familia.cuerpo) {
      falla('familia-horneada-desfasada',
        'src/lib/copia-familia.ts no coincide con exporter/familia.md — regenera con `node scripts/build-copia-familia.mjs`')
    }

    const pagina = leerSiExiste(join(base, 'src/app/(dashboard)/clones/page.tsx'))

    if (pagina === null) {
      falla('familia-sin-pagina', 'falta src/app/(dashboard)/clones/page.tsx: los clones horneados no se pintan en ningún sitio')
    } else {
      if (!pagina.includes('FAMILIA_ORDEN.map(') || !pagina.includes('FAMILIA_FICHAS[')) {
        falla('familia-fuera-de-la-fuente', '/clones ya no pinta las fichas de la fuente horneada (FAMILIA_ORDEN, FAMILIA_FICHAS)')
      }

      const puertas = pagina.match(/\bhref\s*=\s*['"`]https?:\/\/[^'"`]+['"`]/g) ?? []

      const destinos = puertas.map(p => p.replace(/^[^'"`]*['"`]/, '').slice(0, -1))
      const declarados = SALIDAS_NAVEGABLES_DECLARADAS.filter(sal => sal.fichero === 'src/app/(dashboard)/clones/page.tsx').map(sal => sal.destino)

      if (destinos.filter(d => d === SALIDA_PUERTA_CLONES.destino).length !== 1) {
        falla('familia-puerta', '/clones tiene que llevar UNA vez la puerta común de los clones')
      }

      destinos.filter(d => !declarados.includes(d)).forEach(d => falla('familia-salida-sin-declarar', `/clones enlaza a ${d}, que no está declarada en public-safety`))
      declarados.filter(d => !destinos.includes(d)).forEach(d => falla('familia-salida-sin-usar', `public-safety declara ${d} para /clones y la página no la enlaza`))
      new Set(destinos).size !== destinos.length && falla('familia-salida-repetida', '/clones repite una salida')
    }

    notas.push(`${familia.orden.length} clones nacidos del proyecto en /clones`)
  }

  // ── 7 · todo icono que la web pide existe en el paquete de la plantilla ──────
  // Pedir un `ri-*` que no está en el paquete no da error: pinta un hueco vacío.
  // El 22/11/2026 había dos en producción desde hacía meses (ver check-iconos.mjs).
  // Sin el paquete generado no se puede comprobar: se avisa, no se inventa un verde.
  const iconos = comprobarIconos(base)

  if (iconos.estado === 'sin-paquete') {
    avisos.push('iconos: falta src/assets/iconify-icons/generated-icons.css (yarn build:icons); no se ha comprobado que existan')
  } else {
    iconos.faltan.forEach(f =>
      falla('icono-inexistente', `${f.icono} en ${f.fichero}:${f.linea} no existe en el paquete de la plantilla: saldría un hueco vacío`))
    notas.push(`${iconos.usados} iconos, ${iconos.faltan.length === 0 ? 'todos en el paquete' : `${iconos.faltan.length} que no existen`}`)
  }

  return { fallos, avisos, notas }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { fallos, avisos, notas } = comprobarContrato()

  console.log(`check-contrato · ${notas.join(' · ')}`)
  fallos.forEach(f => console.log(`  FALLO ${f.regla} → ${f.evidencia}`))
  avisos.forEach(a => console.log(`  AVISO ${a}`))
  console.log(fallos.length === 0 ? `  OK · contrato de datos intacto${avisos.length ? ` (${avisos.length} aviso/s)` : ''}` : `  FALLO · ${fallos.length} roturas de contrato`)
  process.exit(fallos.length === 0 ? 0 : 1)
}
