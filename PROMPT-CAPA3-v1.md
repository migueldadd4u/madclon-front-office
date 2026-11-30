# /goal — CAPA 3 DE LA FLOTA: lo que hay debajo de lo que hay debajo · v1

> Prompt listo para lanzar en una sesión nueva. **Misión única**: dentro de la anatomía de cada clon (la capa 2, ya desplegada), que las piezas con datos suficientes se puedan pinchar para ver qué hay debajo de ELLAS — una **capa 3** honesta, alimentada solo con los 5 JSON públicos, que cumple la regla de capas entera.
> Presupuesto: ~4 h. No es una tanda: es UNA pieza redonda, con su gate ampliado y sus artefactos.
> Las reglas permanentes (AA, cuatro anchos, lenguaje llano, cero cifras a mano, identidad canónica) viven en `PROMPT-GOAL-HUMANO-v5.md`, `REGLAS-COPY.md` y el gate: este prompt manda en la misión y **no las relaja ni una**.

---

## 0. Contexto (léelo antes de tocar nada)

- **Proyecto**: `/Users/madclon/MADClon-Storage/front-office/` — repo git propio, remoto `migueldadd4u/madclon-front-office` (público). Producción: https://migueldadd4u.github.io/madclon-front-office/
- **Web**: Next.js 16 + React 19 + Materialize MUI en `front-office/web/` · export estático a GitHub Pages (push a `main` → redespliegue solo).
- **Datos**: los 5 JSON de `web/public/data/` (`manifest`, `overview`, `clones`, `tokens`, `serie`) los regenera el job nocturno — **no los edites a mano, no toques el exportador** (zona roja).
- **Bitácora viva**: `front-office/MEJORAS.md` (las entradas nuevas van ARRIBA) — apéndice obligatorio con el hash REAL leído de `git log` y la salida del gate pegada tal cual.
- **Historia de esta línea de trabajo**: la capa 2 (anatomía) se desplegó el 31/07/2026 (commit `7be9e2e`, prompt `PROMPT-ANATOMIA-CLONES.md`, hoy en `_archivo/2026-09-23/`) y se convirtió en panel lateral con migas el 01/08 (`1ee42e2` + `5516621`). Esta misión es su continuación natural.
- **Coordinación**: lee `MAD-brain/00_SISTEMA/coordinacion/TABLERO.md` al inicio; `claim.sh acquire front-office <tu-agente>` ANTES de editar, `release` al terminar, y **readquiere si pasan 30 min** (caduca). Si el lock está vivo al arrancar, ESPERA o para: no te saltes la cola.
- **Yarn**: `npx yarn@1.22.22`. **Gate**: `npx yarn@1.22.22 gate` (25 comprobaciones a 30/11/2026; crece con cada tanda). Build de verificación: `BASEPATH=/madclon-front-office npx yarn@1.22.22 build`, sirviendo `web/out` bajo la subruta. Playwright en `/tmp/pwshot`. CI: `cd front-office && RUN=$(gh run list --branch main --limit 1 --json databaseId -q '.[0].databaseId') && gh run watch "$RUN" --exit-status`; el CDN de Pages tarda 2–4 min (espera ~150 s antes de verificar producción, reintenta a los 90 s).
- **Commits**: granulares, prefijo de tu agente, **nunca `git add -A`**, y commitea limitando rutas (`git commit -m "…" -- <rutas>`): el índice es compartido y entre tu `add` y tu `commit` cabe el commit de otro.

---

## 1. Lo que ya existe (no lo reconstruyas)

- **Capa 1** — `/flota`: las 7 tarjetas-botoncito con su píldora «ver qué hay debajo →».
- **Capa 2** — `web/src/components/dashboard/AnatomiaClon.tsx`: drawer lateral (a pantalla completa < 834 px) con cinco secciones — puertas (canales), conexiones en vivo (correo/agendas × integraciones, por `clave`), rutinas de madrugada (crons por ámbito, con las globales como «compartidas»), cerebro (gateway propio) y peso en la orquesta (tokens 30 d + barras gemelas de escala) — más frase de cierre y mini-mapa constelación en el director. Migas con `MigaDeCapas.tsx`, chip sticky del clon, flechas ← → entre clones, hash `#clon-<perfil>` con `pushState`, Esc y gesto de atrás cableados.
- **El gate ya audita la capa 2 abierta** (comprobaciones 9 y 10, nacidas de un verde falso el 01/08: «lo que no se abre, no se mide»). La capa 3 entra en esa misma lista.
- **Componentes reutilizables disponibles**: `CountUp`, `Latido`, `PuntoVivo`, `BarraEntra`, `CopiarEnlace`, `DataGate`, `MigaDeCapas`, `AnatomiaClon`, `DatoRancio` y las clases `fo-*` de `globals.css`.

---

## 2. Los datos de la capa 3 (investigación YA HECHA el 30/11/2026 — úsala, no la repitas)

| Pieza de la capa 2 | Su capa 3 | De dónde sale (ya público) |
|---|---|---|
| **Su cerebro** | **«Las mentes que piensan por él»** | `tokens.json → por_clon[]` trae `modelos` por perfil: reparto en % (p. ej. licitador hoy: «sonnet 70 % · grok-4.3 14 % · codex_cli/gpt-5.6-sol 10 %»). Capa 3: barras con `BarraEntra` + `CountUp`, y traducción llana de qué es un modelo. ⚠️ Los % vienen como cadena redondeada: **parsea tal cual, nunca inventes decimales**. Si un clon no aparece en `por_clon`, su capa 3 dice la verdad («este mes aún no ha pensado lo bastante para salir en la medición»), nunca un hueco mudo (REGLAS-COPY §3 bis). |
| **Sus conexiones** | **«Su historial de salud»** | `clones.json → integraciones[]` trae `ultimo_ok` **y** `ultimo_fallo`. Capa 3 por conexión: estado actual (`PuntoVivo`/rojo), «última señal hace X» y «sin un fallo desde hace Y días» (o «último fallo hace Y días»). Solo hay dos sellos de tiempo: la pieza es **una frase honesta, no una gráfica inventada**. |
| **Sus rutinas** | **«Qué hace y cuándo corrió»** | `overview.json → crons[]` (nombre, ámbito, estado, última). Capa 3 por rutina: estado, última ejecución y UNA frase llana sobre qué hace deducida **solo de su nombre público**. Si el nombre no se puede traducir sin inventar, esa rutina no tiene capa 3 propia: honestidad por encima de completitud. |
| **Su peso** | — sin capa 3 — | Ya enseña las barras gemelas de escala: no fuerces profundidad donde no hay dato nuevo. |
| **Sus puertas** | — sin capa 3 — | Tres chips no esconden nada debajo. |

**Límite de honestidad que NO se cruza**: `serie.json` es del sistema entero, **no por clon** — prohibido pintar históricos o tendencias por clon. Y la privacidad sigue sagrada: solo lo que ya está en los 5 JSON; los nombres de conexiones salen de la copia curada del build (`CONEXIONES_BUILD`), nunca del vault.

---

## 3. La spec (cómo se comporta la capa 3)

1. **Las piezas pulsables se anuncian**: cada sección de la anatomía con capa 3 disponible lleva su affordance («lo que hay debajo →» o equivalente bilingüe) — botón de verdad, ≥ 44×44 px, anillo de foco propio (el velo de MUI no cuenta). Las secciones sin capa 3 no lo llevan: nada de invitar a un callejón sin salida.
2. **La capa 3 se abre DENTRO del drawer** (misma superficie, contenido nuevo), nunca un modal sobre un modal.
3. **Migas de 3 niveles**: `Flota · capa 1 › Patrimonio · capa 2 › Su cerebro · capa 3`, cada nivel superior pulsable de verdad. Amplía `MigaDeCapas.tsx` a N niveles — ese es el componente reutilizable que deja esta entrega.
4. **El chip sticky del clon no se pierde nunca** (REGLAS-COPY §4.2): ninguna cifra de la capa 3 se lee sin saber de quién es, ni haciendo scroll.
5. **«Atrás» sube UN nivel**: Esc, la miga, el botón «← volver» y el gesto del navegador van de capa 3 → capa 2 (no cierran todo de golpe). El hash crece con `pushState`: `#clon-patrimonio` → `#clon-patrimonio/cerebro` (documenta el formato y **mantén compatibilidad con los enlaces `#clon-<perfil>` ya compartidos**).
6. **Movimiento lateral en capa 3**: ← → cambia de clon **manteniendo la pieza** («el cerebro del siguiente clon»), anunciado por `aria-live`, con el foco y las migas actualizados.
7. **Foco**: al entrar en capa 3, al título de la pieza; al subir, vuelve al botón que la abrió. Nada de foco huérfano.
8. **Transición** entre niveles < 250 ms, desactivada con `prefers-reduced-motion`.
9. **Bilingüe ES/EN** en `i18n.tsx`, cifras con `{x}` + `reemplaza()`. **«Modelo» se añade a la tabla de tecnicismos** (REGLAS-COPY §2 + `check-copy.mjs`) con su traducción obligatoria.
10. **Iconos que existen**: todo `ri-*` nuevo pasa por `check-iconos.mjs` — un icono que no está pinta un hueco vacío sin dar error.

---

## 4. Ejecución (en este orden, sin saltarse pasos)

1. **PREVUELO** — TABLERO + `git log --oneline -8` + cabecera de `MEJORAS.md`. Lock adquirido. **Gate entero en verde SOBRE LA WEB ACTUAL antes de tocar nada**: si ya está roto, PARA, anota en TABLERO y avisa — no se construye sobre rojo.
2. **OBSERVA** — Producción con Playwright (390/834/1440 × ES/EN, idioma por `localStorage`). Hallazgos con la separación de rigor: EVIDENCIA / INFERENCIA / HIPÓTESIS / PROPUESTA, y etiqueta `ÚTIL` · `RUIDO` · `FALSO_POSITIVO` · `PENDIENTE_VALIDAR`.
3. **CONSTRUYE** — Capa 3 para las tres piezas con datos (cerebro, conexiones, rutinas). Nada para las que no la tienen.
4. **VERIFICA** — **Primero amplía el gate** (ver §5) y luego pasa el gate ENTERO. Si algo falla: arregla y vuelve a pasarlo entero. Tres vueltas sin verde → revierte la entrega y anótala `PENDIENTE_VALIDAR` con la evidencia.
5. **PUBLICA** — Commit granular con prefijo de tu agente y rutas limitadas → push a `main` → `gh run watch --exit-status` → verificación en producción tras ~150 s: abre las 3 piezas × 2 clones × ES/EN × 390/1440, un deep-link directo a capa 3 (`#clon-ceo/cerebro`) y el recorrido completo solo con teclado.
6. **REGISTRA** — Entrada en `MEJORAS.md` (arriba) con hash real + salida del gate pegada; apéndice en TABLERO; `release` del lock.

---

## 5. Artefactos obligatorios (sin ellos la entrega no cuenta)

1. **`REGLAS-COPY.md`** — §4 ampliada a 3 niveles (las cuatro respuestas de toda capa ya escritas aplican igual; añade: «atrás sube UN nivel, no todos») y «modelo» en la tabla de §2.
2. **`web/scripts/gate.mjs`** — comprobaciones nuevas de capa 3: axe y overflow con la capa 3 ABIERTA en {320, 390, 834, 1440} × ES/EN × normal y alto contraste, recorrido de teclado Flota → capa 2 → capa 3 → subir de uno en uno, y deep-link de nivel 3. «Lo que no se abre, no se mide».
3. **Componente reutilizable** — `MigaDeCapas.tsx` de N niveles.

---

## 6. ZONAS ROJAS (pide permiso a MAD ANTES)

- Mostrar cualquier dato que no esté ya en los 5 JSON públicos.
- El exportador, la automatización nocturna y el cron.
- Describir contenido privado de rutinas, correos o agendas (la frase llana de una rutina nace SOLO de su nombre público).
- Dar más precisión de la publicada (los % de modelos se muestran tal cual vienen).
- Zonas sagradas del workspace (`00_SISTEMA/hermes/**`, tokens, crons) — intocables siempre.

---

## 7. Criterio de parada e informe

Termina cuando la capa 3 de las tres piezas esté desplegada y verificada en producción con el gate entero en verde. Si detectas colisión (lock ajeno, conflicto git): PARA, anota en TABLERO y avisa.

**Cómo informas**: nada de parrafadas; por entrega, cinco líneas máximo con EVIDENCIA / INFERENCIA / HIPÓTESIS / PROPUESTA y el hash real. Informe final en el formato de la v5: lo desplegado con capturas y salida del gate, qué mejoró de verdad para un recién llegado, qué sospechas que sigue flojo, backlog priorizado, recuento de hallazgos por etiqueta, **una crítica honesta al propio sistema (obligatoria)** y los artefactos dejados.

Accesibilidad AA, los cuatro anchos, el lenguaje llano y la identidad canónica no son el final: son requisito de cada commit.

---

## 8. Cómo arrancar la sesión (copiar y pegar tal cual)

Abre la sesión en el sitio correcto y nómbrala **`[FRONT] /goal capa 3 — lo que hay debajo de lo que hay debajo`**:

```bash
cd /Users/madclon/MADClon-Storage/front-office && kimi
```

(Si la ejecuta Claude Code: `claude`, y el prefijo de commit pasa a `cc:`.)

Mensaje de arranque:

```
/goal Ejecuta la misión de la capa 3 de la flota descrita en
/Users/madclon/MADClon-Storage/front-office/PROMPT-CAPA3-v1.md

Léelo ENTERO antes de tocar nada y ejecútalo de punta a punta sin pedirme
confirmación salvo zona roja. Ese fichero manda sobre cualquier criterio
propio; las reglas permanentes viven en PROMPT-GOAL-HUMANO-v5.md y en
REGLAS-COPY.md, y no se relajan ni una.

PREVUELO (en este orden, antes de tocar nada):
1. Lee MAD-brain/00_SISTEMA/coordinacion/TABLERO.md y la cabecera de
   front-office/MEJORAS.md.
2. Adquiere el lock:
   MAD-brain/00_SISTEMA/coordinacion/claim.sh acquire front-office <tu-agente>
   y readquiérelo cada 30 min (caduca). Si está vivo al arrancar, espera o
   para: no te saltes la cola.
3. Pasa el gate entero (npx yarn@1.22.22 gate) sobre la web actual: si no
   está en verde, PARA y avísame — no se construye sobre rojo.

CÓMO ME INFORMAS: nada de parrafadas. Por entrega, cinco líneas máximo con
EVIDENCIA / INFERENCIA / HIPÓTESIS / PROPUESTA y el hash real del commit.
Al terminar, el informe de la sección 7 del prompt.

REGLAS DURAS: nunca `git add -A` (commit limitando rutas); nunca publicar
en rojo (3 vueltas de bugfixing sin verde → revert); no tocar el exportador,
el cron ni los JSON a mano; si hay colisión de lock o conflicto git, PARA,
anota en TABLERO y avísame.

Empieza por el prevuelo y dime en una línea qué encuentras.
```
