# CHECKLIST-RECIEN-LLEGADO.md — la prueba de los cinco minutos

> Artefacto permanente del eje 4. Alguien que entra por primera vez, **sin que nadie le
> explique nada**, tiene que poder responder cinco preguntas en ≤ 5 minutos.
> Se revisa **entero una vez por tanda**, sobre **producción**, no sobre el código.

Última pasada: **2026-11-28** · sobre `https://migueldadd4u.github.io/madclon-front-office/`
(datos del 27/11, 03:44) · diez páginas · ES y EN · 320 / 390 / 834 / 1440 px en claro y 390 px
en oscuro · barrido con Playwright + axe (A, AA, 2.1 AA). Pasada anterior: 2026-08-01.

## Las cinco preguntas

1. **¿Qué es esto que estoy viendo?**
2. **¿De quién es y quién lo hace?**
3. **¿Qué puedo hacer aquí y qué pasa si lo pulso?**
4. **¿De dónde salen estas cifras y de cuándo son?**
5. **¿En qué parte estoy y cómo vuelvo atrás?**

## Veredicto por página (28/11/2026)

Medida común a las diez páginas, en las 100 combinaciones de idioma, ancho y tema: ninguna desborda
de lado, 0 errores de consola, 0 respuestas HTTP ≥ 400, 0 fallos axe serios o críticos, y el menú
marca la página con `aria-current="page"` en ES y EN.

| Página | 1 · qué es | 2 · de quién | 3 · qué puedo hacer | 4 · procedencia y fecha | 5 · dónde estoy |
|---|---|---|---|---|---|
| Inicio | ✅ «Todo lo que te llega, convertido en un siguiente paso claro» | ✅ «El clon de Miguel Ángel Domínguez (MAD)» con foto rotulada como generada con IA | ✅ tres gestos al principio (caso, retos, privacidad) | ✅ pie con versión de los datos | ✅ menú |
| La flota | ✅ «La flota: 7 clones, 7 oficios» | ✅ «El Clon de MAD…» | ✅ «Pulsa cualquier tarjeta» | ✅ «trabajo 30 d» por clon | ✅ menú |
| Salud | ✅ «Salud del sistema» | ✅ pie de marca | ✅ aviso «Esta página solo muestra…» (30/11) | ✅ «última señal de vida · hace 20 h» y hora por acceso | ✅ menú |
| Tokens | ✅ «¿Cuánto trabaja y quién lo hace?» | ✅ pie de marca | ✅ aviso «Esta página solo muestra…» (30/11) | ⚠️→✅ medido/estimado separado; el valor en euros se leía «~ 478,325 €» — arreglado en main (rama `cc/loop-frontales-20261129`, enteros con separador del idioma), pendiente de verificar en producción | ✅ menú |
| Eficiencia | ✅ «¿Está mejorando el clon?» | ✅ pie de marca | ✅ aviso «Esta página solo muestra…» (30/11) | ❌→✅ la entradilla decía que la fecha de la línea base «no viene en los datos» y el comparador la daba (26/07). Arreglado en main (E-01, rama `cc/loop-frontales-20261125`, una sola fecha compartida), pendiente de verificar en producción | ✅ menú |
| Actividad | ✅ «¿Qué espera de MAD ahora mismo?» | ✅ MAD en el título | ✅ aviso «Esta página solo muestra…» (30/11) | ✅ «medido el 27 nov, 03:44 · se regenera solo cada noche» | ✅ menú |
| Historia | ✅ «La historia del clon» | ✅ pie de marca | ✅ «Qué es un reto →» | ✅ cada hito con su fecha | ✅ menú |
| Preguntas | ✅ «Preguntas que la gente hace» | ✅ nombre completo en la primera respuesta | ✅ acordeones, el primero abierto | ✅ cifras vivas | ✅ menú |
| Retos | ✅ «Un reto es algo que se empieza para terminarlo» | ✅ «su dueño ha decidido enseñar» | ✅ enlaces de cada reto | ✅ «Dato del 27 de noviembre de 2026» y quién calcula el avance | ✅ menú |
| Hardware | ✅ «El Mac Studio y el DGX» | ✅ «El clon de MAD vive en máquinas propias» | ✅ «Actualizar muestra publicada» y qué hace | ❌→✅ el disco ocupado se rotulaba «Disco no disponible 95,8 %», al lado de una cifra; «no disponible» significa en esa misma página «la fuente no da el dato». Arreglado en esta pasada: «Disco ocupado» / «Disk in use» | ✅ menú |

## Lo que encontró la pasada del 28/11/2026

- **Hardware se contradecía:** «Disco no disponible 95,8 %» y «Disco no disponible 887,5 GiB». Ahora
  dice «Disco ocupado», con la misma nota al pie (total menos disponible, incluye reservas del
  sistema). Rama `cc/loop-frontales-20261127`, **fusionada a main el 30/11** (pendiente de publicar).
- **Tokens, el valor en euros:** «~ 478,325 €» son unos 478 €, pero en inglés (y para muchos ojos
  en español) se lee como 478 mil. **Hecho el 29/11** (rama `cc/loop-frontales-20261129`, euros
  enteros con el separador del idioma), **fusionada a main el 30/11** (pendiente de publicar).
- **Tokens, dos escalas sin puente:** «159 M» de 30 días junto a «Mayor registro disponible de
  30 días: 18202 M tokens». Falta decir por qué difieren tanto. **Sigue abierto.**
- **Eficiencia:** E-01 **fusionado a main el 30/11** (rama `cc/loop-frontales-20261125`, una sola
  fecha de línea base compartida por entradilla y comparador; pendiente de publicar).
- **Solo lectura:** Salud, Tokens, Eficiencia y Actividad ya dicen que no hay nada que pulsar
  (**cerrado el 30/11**, entrega «aviso de solo lectura» de kimi-v5, regla §5 ter).

## Lo que encontró la pasada del 01/08/2026 (y se arregló el mismo día)

- **Actividad no decía de cuándo eran sus cifras.** Ahora lleva su fecha de medición.
- **Dos tarjetas de Actividad eran un guion mudo** («—»). Un hueco no explica nada: ahora dicen
  «sin dato · el refresco de esta noche no publicó esta cifra; vuelve mañana y estará».
- **Eficiencia escribía «Desde el — hay una línea base congelada»** cuando el dato de la fecha no
  venía: una frase rota. Ahora tiene su variante honesta, que dice que la fecha falta.
- **El menú no decía en qué página estabas** para un lector de pantalla: solo cambiaba de color.
  Ahora el ítem activo lleva `aria-current="page"`.

## Lo que queda abierto (no es fallo, es honestidad)

- ~~Cuatro de las diez páginas (Salud, Tokens, Eficiencia, Actividad; el 01/08 eran cinco de ocho) son de **solo lectura** y no lo advierten.~~ **Cerrado el 30/11/2026** con la entrega «aviso de solo lectura» (kimi-v5): las cuatro páginas llevan bajo la entradilla la línea discreta «Esta página solo muestra; lo que se puede pulsar está en la Flota y en Preguntas» (`AvisoSoloLectura`, bilingüe ES/EN, regla §5 ter de REGLAS-COPY.md). Hash real en MEJORAS.md.
- La pregunta 4 se cumple **en la página**, pero no siempre **junto a cada cifra**: hay cifras cuya
  fecha vive en la cabecera o en el pie, no en su propio `title`.
