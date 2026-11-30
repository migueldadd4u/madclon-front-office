# /media — tubería de vídeo ambiental del front office

Aquí van los clips en loop que dan atmósfera viva a la web (generados con
Seedance, Higgsfield o similar). **La web los recoge sola**: suelta el clip,
pon `"hero": true` en `media/manifest.json`, y entra con un fundido sobre la
aurora de canvas. Sin clip (o con el flag en `false`), la web sigue igual de
bonita con el póster + auroras. No hay que tocar código.

## Convención

Cada franja tiene su flag en `media/manifest.json` (`hero`, `noche`, …): con el
flag en `true` y los dos ficheros del clip aquí, entra con un fundido. Sin flag,
ni se pide por red.

| fichero | flag | dónde aparece | componente |
|---|---|---|---|
| `hero-loop.webm` + `hero-loop.mp4` | `hero` | fondo de la tarjeta de bienvenida (portada) | `HeroAmbiental.tsx` |
| `noche-loop.webm` + `noche-loop.mp4` | `noche` | franja «Esta noche, mientras Miguel dormía» (portada) | `NocheAmbiental.tsx` |

## Reglas del clip

- **Loop sin costura**: el truco de la casa es el palíndromo — 5 s generados,
  luego el clip invertido pegado detrás (10 s finales, el final casa siempre
  con el principio). Ver ffmpeg de referencia abajo.
- **Sin audio** (se sirve `muted`; el peso de la pista sobra).
- **1280×720** (hero) o **1280×512** (noche, franja panorámica), ≤ **1,5 MB**
  el webm — en la práctica el cielo nocturno comprime a ~100-450 KB.
- Mismo universo visual que su póster (`web/public/images/hero-ambiental.png`,
  `noche-ambiental.png`). El póster es el fotograma de referencia: úsalo como
  imagen inicial en Seedance para que el fundido sea invisible.
- Nada de texto ni logotipos dentro del clip: el texto lo pone la web.

## Generación reproducible

```bash
python3 exporter/clip_seedance.py hero    # o noche — 3 candidatos + hojas JPG
```

El script (genérico, presets en el propio fichero) lee la key de fal.ai del
**Llavero de macOS** (servicio `fal-api-key`), envía los 3 candidatos, sondea y
descarga a `scratch/<preset>-loop/` con hojas de contacto para elegir.
Coste por tanda: ~1 $.

## Compresión de referencia (ffmpeg, palíndromo)

```bash
# adelante + atrás = loop perfecto; escala según la franja
ffmpeg -i bruto.mp4 -filter_complex "[0:v]split[f][r];[r]reverse[rev];[f][rev]concat=n=2:v=1,scale=1280:720,format=yuv420p" \
  -an -c:v libvpx-vp9 -b:v 0 -crf 40 -deadline good media/hero-loop.webm
ffmpeg -i bruto.mp4 -filter_complex "[0:v]split[f][r];[r]reverse[rev];[f][rev]concat=n=2:v=1,scale=1280:720,format=yuv420p" \
  -an -c:v libx264 -crf 28 -preset slow -movflags +faststart media/hero-loop.mp4
```

## Notas de infraestructura

- El service worker **no cachea** `/media/` (los vídeos no bloquean el modo
  offline ni inflan la caché).
- Con `prefers-reduced-motion` el vídeo ni se descarga: se muestra el póster.
- Vídeo y canvas se pausan con la franja fuera de pantalla
  (IntersectionObserver) y con la pestaña oculta. La franja nocturna incluye
  además un botón visible Parar/Reanudar (WCAG 2.2.2), bilingüe y de 44 × 44 px.
- El clip nocturno usa `loading="lazy"`, dimensiones explícitas y
  `preload="metadata"`; en navegadores sin carga diferida de medios, el
  observador evita que siga reproduciéndose fuera de pantalla.
