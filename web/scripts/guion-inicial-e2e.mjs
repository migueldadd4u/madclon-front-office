// guion-inicial-e2e.mjs — el guion inicial («1, haz clic aquí») probado en un navegador de verdad.
//
// Lo llama el gate (check 27). El resto del gate NO ve el guion: para un navegador automatizado
// no sale solo (`navigator.webdriver`), así que las demás comprobaciones miden las páginas como
// siempre. Aquí se pide a propósito (`clon-guion-forzar`) y se mide él: que sale a quien llega de
// nuevas, que no roba el foco ni desborda, que avanza al pulsar el sitio señalado, que en móvil
// manda primero a abrir el menú, que «No volver a mostrar» se recuerda y que el pie lo reabre.
// En los dos modos de color y con alto contraste, porque un modo que no se mide no está medido.

const ANCHOS = [
  [1440, 900],
  [375, 812]
]

const leer = pg =>
  pg.evaluate(() => {
    const caja = el => {
      const r = el?.getBoundingClientRect()

      return r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null
    }

    const tarjeta = document.querySelector('[data-guion-inicial]')

    return {
      paso: tarjeta?.getAttribute('data-guion-inicial') ?? null,
      tarjeta: caja(tarjeta),
      marco: caja(document.querySelector('[data-guion-marco]')),
      menu: caja(document.querySelector('[data-abre-menu]')),
      desborda: document.documentElement.scrollWidth - window.innerWidth,
      foco: document.activeElement?.tagName ?? '',
      ruta: window.location.pathname,
      perpetuas: document.getAnimations().filter(a => a.effect?.getTiming().iterations === Infinity && a.playState === 'running').length
    }
  })

const mismoSitio = (a, b) => a && b && Math.abs(a.x - b.x) < 3 && Math.abs(a.y - b.y) < 3

/**
 * @returns {Promise<{ problemas: string[], pasadas: number }>}
 */
export async function comprobarGuion({ navegador, url, origen, modos, axeSrc, esperarModo }) {
  const problemas = []
  let pasadas = 0

  const abrir = async ({ modo, contraste, ancho, alto, reducido = false, forzar = true }) => {
    const ctx = await navegador.newContext({
      viewport: { width: ancho, height: alto },
      serviceWorkers: 'block',
      ...(reducido ? { reducedMotion: 'reduce' } : {})
    })

    await ctx.addCookies([{ name: 'madclon-front-office', value: modo.cookie, url: origen }])
    await ctx.addInitScript(
      ([c, f]) => {
        localStorage.setItem('madclon-lang', 'es')
        localStorage.setItem('madclon-contraste', c)
        if (f) localStorage.setItem('clon-guion-forzar', '1')
      },
      [contraste ? '1' : '0', forzar]
    )
    const pg = await ctx.newPage()

    await pg.goto(url(''), { waitUntil: 'networkidle' })
    if (esperarModo) await esperarModo(pg, modo)

    return { ctx, pg }
  }

  for (const modo of modos) {
    for (const contraste of [false, true]) {
      for (const [ancho, alto] of ANCHOS) {
        const donde = `${modo.id}${contraste ? '/AC' : ''}@${ancho}`
        const mal = texto => problemas.push(`${donde}: ${texto}`)
        const { ctx, pg } = await abrir({ modo, contraste, ancho, alto })

        try {
          await pg.waitForSelector('[data-guion-inicial]', { timeout: 10000 })
          await pg.waitForTimeout(800)
          let e = await leer(pg)

          if (e.paso !== '0') mal(`empieza en el paso «${e.paso}»`)
          if (e.foco !== 'BODY') mal(`roba el foco al cargar (${e.foco})`)
          if (e.desborda > 0) mal(`desborda ${e.desborda} px`)
          if (!e.tarjeta || e.tarjeta.x < 0 || e.tarjeta.y < 0 || e.tarjeta.x + e.tarjeta.w > ancho || e.tarjeta.y + e.tarjeta.h > alto) mal('la tarjeta se sale de la ventana')
          if (e.tarjeta && (e.tarjeta.w * e.tarjeta.h) / (ancho * alto) > 0.35) mal('la tarjeta tapa más de un tercio de la pantalla')
          if (!e.marco) mal('no señala ningún sitio')

          // Accesibilidad de la tarjeta, con su tinta de este modo.
          await pg.evaluate(axeSrc)

          const axe = await pg.evaluate(async () => {
            const r = await window.axe.run('[data-guion-inicial]', { runOnly: ['color-contrast', 'aria-dialog-name', 'button-name', 'heading-order'] })

            return { fallos: r.violations.flatMap(v => v.nodes.map(n => `${v.id} «${n.html.replace(/<[^>]*>/g, '').trim().slice(0, 30) || n.target}» ${n.any[0]?.data?.fgColor ?? ''}/${n.any[0]?.data?.bgColor ?? ''} ${n.any[0]?.data?.contrastRatio ?? ''}`)), mirados: r.passes.reduce((n, p) => n + p.nodes.length, 0) }
          })

          if (axe.fallos.length) mal(`axe: ${axe.fallos.join(', ')}`)
          if (axe.mirados === 0) mal('axe no llegó a mirar la tarjeta')

          if (ancho < 1200) {
            // En móvil el menú está plegado: primero señala el botón que lo abre.
            if (!mismoSitio(e.marco, e.menu)) mal('con el menú plegado no señala el botón que lo abre')
            await pg.click('[data-abre-menu]')
            await pg.waitForTimeout(1200)
            e = await leer(pg)
            if (mismoSitio(e.marco, e.menu)) mal('con el menú abierto sigue señalando el botón')
          }

          // Pulsar el sitio señalado: avanza un paso y la página navega.
          if (e.marco) {
            await pg.mouse.click(e.marco.x + e.marco.w / 2, e.marco.y + e.marco.h / 2)
            await pg.waitForTimeout(1500)
            e = await leer(pg)
            if (e.paso !== '1') mal(`tras pulsar el sitio señalado sigue en «${e.paso}»`)
            if (!e.ruta.includes('/como-funciona')) mal(`el clic no llegó a la página (${e.ruta})`)
          }

          // Recargar no la apaga; «No volver a mostrar», sí; y el pie la reabre.
          await pg.reload({ waitUntil: 'networkidle' })
          await pg.waitForTimeout(1000)
          if ((await pg.locator('[data-guion-inicial]').count()) !== 1) mal('desaparece al recargar sin haberlo pedido nadie')
          await pg.click('[data-guion-no-mas]')
          await pg.reload({ waitUntil: 'networkidle' })
          await pg.waitForTimeout(1000)
          if ((await pg.locator('[data-guion-inicial]').count()) !== 0) mal('vuelve a salir tras «No volver a mostrar»')
          await pg.locator('[data-ver-guion]').first().click()
          await pg.waitForTimeout(600)
          if ((await pg.locator('[data-guion-inicial]').count()) !== 1) mal('el enlace del pie no la reabre')
          pasadas++
        } catch (error) {
          mal(`no se pudo recorrer: ${String(error.message || error).slice(0, 160)}`)
        } finally {
          await ctx.close()
        }
      }
    }
  }

  // Movimiento reducido: el pulso del marco se apaga.
  {
    const { ctx, pg } = await abrir({ modo: modos[0], contraste: false, ancho: 1440, alto: 900, reducido: true })

    try {
      await pg.waitForSelector('[data-guion-marco]', { timeout: 10000 })
      await pg.waitForTimeout(600)
      if ((await leer(pg)).perpetuas > 0) problemas.push('movimiento reducido: el marco sigue latiendo')
      pasadas++
    } catch (error) {
      problemas.push(`movimiento reducido: ${String(error.message || error).slice(0, 160)}`)
    } finally {
      await ctx.close()
    }
  }

  // Sin pedirlo, un navegador automatizado no la ve: el resto del gate mide las páginas limpias.
  {
    const { ctx, pg } = await abrir({ modo: modos[0], contraste: false, ancho: 1440, alto: 900, forzar: false })

    await pg.waitForTimeout(1500)
    if ((await pg.locator('[data-guion-inicial]').count()) !== 0) problemas.push('sale sola en un navegador automatizado: se cruzaría en las demás comprobaciones')
    pasadas++
    await ctx.close()
  }

  return { problemas, pasadas }
}
