#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Exportador Front Office — vault MAD-brain → JSON público-safe para la web.

Lee (SOLO LECTURA) los paneles vivos del vault:
  - 00_SISTEMA/Vistas-Principales/PANEL-CLON.md      (agregados GTD/flota/crons)
  - 00_SISTEMA/Vistas-Principales/PANEL-TOKENS.md    (contador, KPIs, modelos)
  - 00_SISTEMA/cuadros-de-mando/SISTEMA-COMPLETO.md  (clones + integraciones)
  - 00_SISTEMA/Monitorizacion/tokens/*.json(l)       (serie KPI + línea base)
  - 00_SISTEMA/handoffs/handoff-*.md y AAAA-MM-DD_handoff_*.md (solo se CUENTAN)

Y del panel privado, sin calcular nada aquí (retos_publicos.py):
  - `indice-cero-a-cien.mjs --publico`               (avance de los retos marcados públicos)

Y del propio repo (copy público curado, nunca del vault):
  - exporter/historia.md                             (capítulos de /historia)

Las PALABRAS de la flota ya no salen de aquí. El rol y la misión de cada clon
(exporter/misiones.md) y el nombre de cada buzón y agenda (exporter/conexiones.md)
los hornea el build en src/lib/copia-publica.ts: el service worker guarda estos
JSON hasta 24 h, y el contenido que no cambia no puede depender de un documento
cacheable. De este exportador solo salen claves de cruce, cifras y estados.

Escribe en web/public/data/:
  manifest.json · overview.json · clones.json · tokens.json · serie.json

REGLA DE PRIVACIDAD (bloqueante): solo métricas agregadas de sistema.
NUNCA se exportan textos de esperas, correos, decisiones, personas, rutas
locales ni credenciales. Si la salida contiene un patrón sensible, el
exportador FALLA y no escribe nada. Los patrones cazan lo mismo que el gate
(web/scripts/public-safety.mjs): los dos pasan los canarios comunes de
exporter/canarios-privacidad.json. Los identificadores privados del vault que
no pueden salir se leen de un fichero EXTERNO (FO_TERMINOS_VETADOS o
<vault>/00_SISTEMA/front-office/terminos-vetados.txt): el repo es público y una
lista de vetados escrita aquí publicaría lo que veta. Sin ese fichero, no se
exporta.

VOLCADO ATÓMICO: el lote se escribe en una carpeta temporal hermana de la de
salida, se relee y se vuelve a escanear, y solo entonces sustituye al anterior
de un golpe. Ante cualquier fallo, los JSON anteriores quedan intactos.
"""
from __future__ import annotations

import argparse
import errno
import os
import runpy
import hashlib
import json
import re
import shutil
import stat
import sys
import tempfile
from datetime import date, datetime, timezone
from pathlib import Path

# Also works when monitors load this file through importlib, outside exporter/.
collect_public_hardware = runpy.run_path(str(Path(__file__).with_name("hardware_publico.py")))["collect_public_hardware"]
collect_public_aduana = runpy.run_path(str(Path(__file__).with_name("aduana_publica.py")))["collect_public_aduana"]
# El avance de los retos públicos: lo calcula el panel privado, aquí solo se valida y se copia.
bloque_retos = runpy.run_path(str(Path(__file__).with_name("retos_publicos.py")))["bloque_retos"]
# «Lo que sabe hacer el clon» (14/12/2026): recuentos por área y peldaño; con nombre, solo lo marcado público.
bloque_funcionalidades = runpy.run_path(str(Path(__file__).with_name("funcionalidades_publicas.py")))["bloque_funcionalidades"]
# «Qué hay de nuevo» (14/12/2026): recuentos de lo que llega a producción; con título, solo lo del escaparate.
bloque_novedades = runpy.run_path(str(Path(__file__).with_name("novedades_publicas.py")))["bloque_novedades"]
# «Lo reciente manda» (orden de MAD, 01/11/2026): lo del día y lo parado, y la
# serie con ventana. Mismos umbrales que el panel privado (lib/lo-reciente.ts).
_lo_reciente = runpy.run_path(str(Path(__file__).with_name("lo_reciente.py")))
gtd_lo_reciente, ventana_serie = _lo_reciente["gtd_lo_reciente"], _lo_reciente["ventana_serie"]


def historicas_del_panel(vault: Path) -> dict | None:
    """Lo que el panel descuenta de la bandeja y de HOY por histórico, preguntado
    al MISMO puente que usa panel_clon.py (orchestrator/lib/actualidad_panel.py,
    junto al vault, como PANEL_GEN en el Makefile): la política de vigencia vive en
    panel-mad y aquí no se copia. None si el puente no está; el puente, si falla
    por dentro, devuelve conjuntos vacíos, y eso lo caza el cuadre con el panel."""
    puente = vault.parent / "services" / "automejora" / "orchestrator" / "lib" / "actualidad_panel.py"
    try:
        p = runpy.run_path(str(puente))
        hist = p["consultar_historicos"](vault)
    except Exception:  # noqa: BLE001 — sin puente se reparte todo y el cuadre lo dice
        return None
    clave_captura, clave_accion = p["clave_captura"], p["clave_accion"]
    return {"bandeja": lambda ln: clave_captura(ln) in hist["bandeja"],
            "acciones": lambda ln: clave_accion(ln) in hist["acciones"]}

# ---------------------------------------------------------------- avisos del lote

class Avisos(list):
    """Los avisos de una pasada, separando los que IMPIDEN publicar de los que no.

    POR QUÉ EXISTE (05/09/2026). El escaparate público se quedó tres noches con
    las cifras del 02/09. El reloj no falló, el exportador no falló y el vault
    estaba entero: lo único que pasaba es que `exporter/historia.md` llevaba 22
    días sin capítulo. Ese aviso es una REGAÑINA EDITORIAL —no dice que ningún
    dato esté mal—, pero `front_office_cordura.py` trataba cualquier entrada de
    `avisos` como «el exportador no encontró una fuente» y tumbaba el lote
    entero. Resultado: un capítulo sin escribir dejaba congeladas también la
    salud, los tokens, la flota y la serie, que estaban perfectas.

    La regla, a partir de hoy: **bloquea lo que haría que lo publicado fuese
    FALSO o estuviese VIEJO** (una fuente que no aparece, una que lleva un día
    sin regenerarse, una redacción de privacidad que no se pudo aplicar, un
    capítulo que se cae por mal formado). Lo que solo pide trabajo a MAD se dice
    en voz alta —sigue en `avisos`, sigue imprimiéndose y sigue viajando en el
    manifest— y se publica igual.

    `avisos.append(...)` = bloqueante (el caso por defecto, el conservador).
    `avisos.nota(...)`   = se cuenta, no congela.
    """

    def __init__(self):
        super().__init__()
        self._leves = set()   # índices de esta misma lista que NO bloquean

    def nota(self, texto: str) -> None:
        """Aviso que no impide publicar: se ve, pero no congela el escaparate."""
        self._leves.add(len(self))
        self.append(texto)

    @property
    def bloqueantes(self) -> list:
        return [a for i, a in enumerate(self) if i not in self._leves]


# ---------------------------------------------------------------- utilidades

def num_es(s: str):
    """'423.101.422' -> 423101422 · '68,6' -> 68.6 · ''/'—' -> None"""
    if s is None:
        return None
    s = s.strip().strip("*").replace("\u00a0", " ")
    s = re.sub(r"[%sa-zA-Z€ ]", "", s)
    s = re.sub(r"(?<=\d)\.$", "", s)  # punto final de frase: '77.139.' -> '77.139'
    if not s or s in {"—", "-", "–"}:
        return None
    try:
        if "," in s:  # decimal español
            return float(s.replace(".", "").replace(",", "."))
        if "." in s and re.fullmatch(r"\d{1,3}(\.\d{3})+", s):  # miles
            return int(s.replace(".", ""))
        return float(s) if "." in s else int(s)
    except ValueError:
        return None


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8") if path.exists() else ""


def tabla_md(lineas):
    """Filas de una tabla markdown -> lista de celdas limpias."""
    filas = []
    for ln in lineas:
        ln = ln.strip()
        if not ln.startswith("|"):
            if filas:
                break
            continue
        celdas = [c.strip() for c in ln.strip("|").split("|")]
        if all(re.fullmatch(r":?-{2,}:?", c) for c in celdas):  # separador
            continue
        filas.append(celdas)
    return filas


def seccion(texto: str, inicio_re: str, fin_re: str = r"\n## ") -> str:
    m = re.search(inicio_re, texto)
    if not m:
        return ""
    resto = texto[m.start():]
    f = re.search(fin_re, resto[len(m.group(0)):])
    return resto[: len(m.group(0)) + (f.start() if f else len(resto))]

# ------------------------------------------------------- PANEL-CLON (overview)

def parse_panel_clon(md: str) -> dict:
    out: dict = {"gtd": {}, "personas": {}, "automejora": {}, "crons": []}

    def cap(pat, cast=int):
        m = re.search(pat, md)
        return cast(m.group(1)) if m else None

    g = out["gtd"]
    g["propuestas"] = cap(r"Decidir (\d+) propuesta")
    g["bandeja"] = cap(r"Triar (\d+) captura")
    g["esperas_vencidas"] = cap(r"Reclamar (\d+) espera")
    g["decisiones"] = cap(r"posponer (\d+) decisi")
    m = re.search(r"Acciones HOY: (\d+)", md)
    g["acciones_hoy"] = int(m.group(1)) if m else None
    # esperas totales = ítems listados bajo "Esperando" (solo conteo, nunca texto)
    sec_esp = seccion(md, r"Esperando \(venc[^\n]*\n", r"\n## ")
    g["esperas_listadas"] = len(re.findall(r"^\s+- \d{4}-\d{2}-\d{2}", sec_esp, re.M))

    m = re.search(r"Healthcheck: \*\*(\d+) problemas\*\* · ([^·]+) · HEAD `([^`]+)`", md)
    if m:
        head = m.group(3).strip().replace("@", " · ")  # 'rama@hash' no es un email
        out["healthcheck"] = {"problemas": int(m.group(1)), "ts": m.group(2).strip(),
                              "head": head}
    m = re.search(r"Gateways vivos \((\d+)\): ([^\n]+)", md)
    if m:
        out["gateways"] = [x.strip() for x in m.group(2).split(",")]

    m = re.search(r"Crons / digests \((\d+) en error\)", md)
    out["crons_en_error"] = int(m.group(1)) if m else 0
    sec_crons = seccion(md, r"## .*Crons / digests[^\n]*\n", r"\n## ")
    for c in tabla_md(sec_crons.splitlines())[1:]:
        if len(c) >= 4:
            out["crons"].append({"nombre": c[0], "ambito": c[1],
                                 "estado": c[2], "ultima": c[3]})

    m = re.search(r"Fichas curadas: \*\*([\d.]+)\*\* · staged esperando gate: \*\*(\d+)\*\*", md)
    if m:
        out["personas"] = {"fichas_curadas": num_es(m.group(1)),
                           "staged": int(m.group(2))}

    # «pendientes» es OPCIONAL. La vista dejó de escribirlo y, como el patrón lo exigía,
    # el bloque entero salía vacío: el 22/11/2026 el escaparate publicó «undefined
    # mejoras aplicadas» en la portada. Si la cifra no viene, sale None y la web dice
    # «sin dato» en esa fila; las demás cifras siguen saliendo.
    m = re.search(r"Cola: (\d+) hechas · (\d+) bloqueadas · (\d+) aparcadas · (?:(\d+) pendientes · )?"
                  r"llamadas ([\d.]+) · \*\*metered: (\d+)\*\* · top: ([^\n]+)", md)
    if m:
        out["automejora"] = {"hechas": int(m.group(1)), "bloqueadas": int(m.group(2)),
                             "aparcadas": int(m.group(3)),
                             "pendientes": int(m.group(4)) if m.group(4) is not None else None,
                             "llamadas": num_es(m.group(5)), "metered": int(m.group(6)),
                             "top": m.group(7).strip()}

    m = re.search(r"30 d: \*\*([\d.]+) tokens\*\* · cobertura medida ([\d.,]+) %", md)
    if m:
        out["tokens_resumen"] = {"tokens_30d": num_es(m.group(1)),
                                 "cobertura_pct": num_es(m.group(2))}
    m = re.search(r"Índice de eficiencia \(tokens del motor por tarea hecha\): \*\*([\d.]+)\*\*", md)
    if m:
        out.setdefault("tokens_resumen", {})["indice_eficiencia"] = num_es(m.group(1))
    return out

# ------------------------------------------------- PANEL-TOKENS (tokens.json)

def parse_panel_tokens(md: str) -> dict:
    out: dict = {"contador": {}, "kpis": {}, "intervenciones": [],
                 "por_clon": [], "por_modelo": []}
    c = out["contador"]

    sec = seccion(md, r"## Contador común\n", r"\n## ")
    for fila in tabla_md(sec.splitlines()):
        if len(fila) < 3:
            continue
        nombre = re.sub(r"[*✅≈🧮]", "", fila[0]).strip().lower()
        if "medido" in nombre:
            c["medido_tokens"], c["medido_llamadas"] = num_es(fila[1]), num_es(fila[2])
        elif "estimado" in nombre:
            c["estimado_tokens"], c["estimado_llamadas"] = num_es(fila[1]), num_es(fila[2])
        elif "total" in nombre:
            c["total_tokens"], c["total_llamadas"] = num_es(fila[1]), num_es(fila[2])
    m = re.search(r"Entrada ([\d.]+) · salida ([\d.]+) · de los cuales caché\s*([\d.]+) "
                  r"y razonamiento ([\d.]+)", md)
    if m:
        c.update({"entrada": num_es(m.group(1)), "salida": num_es(m.group(2)),
                  "cache": num_es(m.group(3)), "razonamiento": num_es(m.group(4))})
    m = re.search(r"Banda de la estimación \(p25–p75\): ([\d.]+) – ([\d.]+)", md)
    if m:
        c["banda_p25"], c["banda_p75"] = num_es(m.group(1)), num_es(m.group(2))
    m = re.search(r"Cobertura medida: ([\d.,]+) %", md)
    if m:
        c["cobertura_pct"] = num_es(m.group(1))
    m = re.search(r"Ventanas: 30 d ([\d.]+) · 7 d ([\d.]+) · hoy ([\d.]+)", md)
    if m:
        c["ventana_30d"], c["ventana_7d"], c["hoy"] = (num_es(m.group(i)) for i in (1, 2, 3))
    m = re.search(r"Línea base congelada[^\(]*\((\d{4}-\d{2}-\d{2})\)", md)
    if m:
        out["linea_base_fecha"] = m.group(1)

    # KPIs por sección (⚙️ Eficiencia / 🎯 Eficacia / 🔍 Honestidad)
    for clave, emoji in (("eficiencia", "⚙️"), ("eficacia", "🎯"), ("honestidad", "🔍")):
        sec = seccion(md, rf"### {emoji} [^\n]*\n", r"\n### |\n## ")
        filas = []
        for f in tabla_md(sec.splitlines()):
            if len(f) >= 6 and f[0] in {"🟢", "🔴", "⚪", "🟡"}:
                filas.append({"estado": f[0],
                              "nombre": f[1].strip("*"),
                              "ahora": f[2], "base": f[3], "variacion": f[4],
                              "ahora_num": num_es(f[2]),
                              "significado": f[5]})
        out["kpis"][clave] = filas

    m = re.search(r"\*Soporte de la lectura: ([^*]+)\*", md)
    if m:
        out["soporte"] = m.group(1).strip()

    sec = seccion(md, r"## Intervenciones[^\n]*\n", r"\n## ")
    for f in tabla_md(sec.splitlines()):
        if len(f) >= 4 and f[0] in {"⏳", "✅", "❌", "🟢", "🔴"}:
            out["intervenciones"].append({"estado": f[0], "cambio": f[1],
                                          "fecha": f[2], "efecto": f[3]})

    sec = seccion(md, r"## Qué modelos usa cada clon[^\n]*\n", r"\n## ")
    for f in tabla_md(sec.splitlines()):
        if len(f) >= 4 and f[0] != "Clon":  # salta solo la cabecera
            nombre = f[0].strip("*")
            out["por_clon"].append({"clon": nombre,
                                    "tokens": num_es(f[1]),
                                    "llamadas": num_es(f[2]), "modelos": f[3]})

    sec = seccion(md, r"## Por modelo[^\n]*\n", r"\n## ")
    for f in tabla_md(sec.splitlines()):
        if len(f) >= 5 and f[0] != "Modelo":
            out["por_modelo"].append({"modelo": f[0], "total": num_es(f[1]),
                                      "entrada": num_es(f[2]), "salida": num_es(f[3]),
                                      "llamadas": num_es(f[4]),
                                      "est": f[5] if len(f) > 5 else None})
    return out

# -------------------------------------------- cuadros de mando (clones.json)

def parse_sistema_completo(md: str) -> dict:
    out = {"clones": [], "integraciones": []}
    m = re.search(r"Estado global de accesos:\*\* (.+)", md)
    if m:
        out["salud_global"] = m.group(1).strip()
    m = re.search(r"Último chequeo watchdog:\*\* (\S+)", md)
    if m:
        out["watchdog_ts"] = m.group(1).strip()

    sec = seccion(md, r"## Clones / gateway\n", r"\n## ")
    for f in tabla_md(sec.splitlines()):
        if len(f) >= 5 and f[0] != "Perfil":
            out["clones"].append({"perfil": f[0], "rol": f[1],
                                  "canales": [x.strip() for x in f[2].split(",") if x.strip() and x.strip() != "—"],
                                  "correo": None if f[3] == "—" else f[3],
                                  "calendarios": [] if f[4] == "—" else [x.strip() for x in f[4].split(",")]})
    sec = seccion(md, r"## Estado operativo consolidado\n", r"\n## ")
    for f in tabla_md(sec.splitlines()):
        if len(f) >= 5 and f[0] != "Integración":
            out["integraciones"].append({"nombre": f[0], "estado": f[1],
                                         "ultimo_ok": None if f[2] == "—" else f[2],
                                         "ultimo_fallo": None if f[3] == "—" else f[3],
                                         "detalle": f[4]})
    return out



def slugs_de_grupo(vault: Path) -> set:
    """Slugs (y alias) de las fichas de grupo conversacional de 10_SITIOS.

    Se lee del vault en vez de mantener una lista a mano para que el exportador
    redacte EXACTAMENTE lo que la guardia G6 prohíbe (`check-grupos.sh`): si
    mañana nace un grupo nuevo, queda cubierto sin tocar este fichero. Una lista
    hardcodeada aquí se habría quedado atrás en la primera ficha nueva."""
    fuera = set()
    sitios = vault / "10_SITIOS"
    if not sitios.is_dir():
        return fuera
    for f in sitios.glob("*.md"):
        try:
            txt = f.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        if "subtipo: grupo-conversacional" not in txt:
            continue
        fuera.add(f.stem.lower())
        m = re.search(r"^slug:\s*(.+?)\s*$", txt, re.M)
        if m:
            fuera.add(m.group(1).strip().strip('"').strip("'").lower())
        m = re.search(r"^nombre:\s*(.+?)\s*$", txt, re.M)
        if m:
            fuera.add(m.group(1).strip().strip('"').strip("'").lower())
    return fuera


def aplica_privacidad_clones(tokens: dict, vault: Path, avisos: list, vetados=(), alias=None) -> None:
    """Ningún slug de ficha de grupo ni término vetado puede salir en el material publicado.

    El 01/09/2026 el slug de un grupo privado llevaba desde el 18/08 servido en
    https://migueldadd4u.github.io/madclon-front-office/data/tokens.json, y el
    refresco nocturno lo reescribía cada madrugada. `public-safety.mjs` no podía
    cazarlo porque valida FORMA y esquema, no semántica: no sabe qué texto sale
    de una ficha de grupo. La guardia que sí lo veía era G6 de
    `check-grupos.sh`, y llevaba 14 días en rojo sin que nadie la leyera.

    Se sustituye la etiqueta por «privado» y se FUNDEN las filas afectadas en
    una sola, en vez de borrarlas: así los totales de la página siguen
    cuadrando y no se publica tampoco el consumo por grupo. Mismo criterio que
    `aplica_conexiones()` — el texto privado no sale del vault, el cruce se
    conserva.

    01/11/2026: los términos vetados (fichero externo, ver `cargar_terminos_vetados`)
    se redactan igual. Sustituyen al mapa de «nombre público» que vivía en este
    fichero con el slug en claro: si el fichero da un alias (`término => alias`),
    la fila sale con ese alias, como antes; si no, como «privado»."""
    grupos = slugs_de_grupo(vault)
    if not grupos:
        avisos.append("⚠️ 10_SITIOS: no encuentro fichas de grupo; no puedo redactar por_clon")
    grupos |= {t.lower() for t in vetados}
    if not grupos:
        return
    # Un alias que a su vez sea un término vetado o un slug de grupo no se usa.
    alias = {t: a for t, a in (alias or {}).items() if a.lower() not in grupos}

    filas, privada, tocados = [], None, []
    for fila in tokens.get("por_clon", []):
        nombre = str(fila.get("clon") or "").strip()
        publico = alias.get(nombre.lower().strip("*"))
        if publico:
            filas.append({**fila, "clon": publico})
            tocados.append(nombre)
            continue
        if nombre.lower().strip("*") not in grupos:
            filas.append(fila)
            continue
        tocados.append(nombre)
        if privada is None:
            privada = dict(fila)
            privada["clon"] = "privado"
            privada["modelos"] = "—"
            filas.append(privada)
        else:
            for campo in ("tokens", "llamadas"):
                a, b = privada.get(campo), fila.get(campo)
                if isinstance(a, (int, float)) and isinstance(b, (int, float)):
                    privada[campo] = a + b
    if tocados:
        tokens["por_clon"] = filas
        # La privacidad FUNCIONANDO no es una avería: se cuenta, no bloquea.
        avisos.nota(f"🔒 por_clon: {len(tocados)} fila(s) de grupo redactadas a «privado»")


def aplica_conexiones(sistema: dict, avisos: list) -> None:
    """Sustituye TODA etiqueta de buzón/agenda por su clave derivada.

    La etiqueta era además la clave con la que la capa 2 cruza cada clon con su
    integración, así que ese cruce se conserva — pero por la clave, no por el
    texto privado, que a partir de aquí no sale del vault. El nombre visible lo
    pone el build desde exporter/conexiones.md."""
    for integra in sistema.get("integraciones", []):
        etiqueta = integra.pop("nombre", "")
        if not etiqueta:
            avisos.append("⚠️ SISTEMA-COMPLETO.md: una integración llega sin nombre")
        integra["clave"] = clave_conexion(etiqueta)

    for clon in sistema.get("clones", []):
        if clon.get("correo"):
            clon["correo"] = clave_conexion(clon["correo"])
        clon["calendarios"] = [clave_conexion(c) for c in clon.get("calendarios", [])]

# ---------------------------------------------------------- serie KPI jsonl

def parse_serie(tokens_dir: Path) -> dict:
    serie = []
    for ln in read(tokens_dir / "serie-kpi.jsonl").splitlines():
        ln = ln.strip()
        if ln:
            try:
                serie.append(json.loads(ln))
            except json.JSONDecodeError:
                pass
    try:
        base = json.loads(read(tokens_dir / "linea-base.json") or "{}")
    except json.JSONDecodeError:
        base = {}
    intervenciones = []
    for ln in read(tokens_dir / "intervenciones.jsonl").splitlines():
        ln = ln.strip()
        if ln:
            try:
                intervenciones.append(json.loads(ln))
            except json.JSONDecodeError:
                pass
    return {"serie": serie, "linea_base": base, "intervenciones_raw": intervenciones}

# ----------------------------------------------------- pulso.json (loquedigalaia)

# ------------------------------------------------------------- historia
# La línea de tiempo de /historia vivía escrita a mano dentro del React y
# envejecía en silencio (último capítulo 28/07 servido el 12/08, contador de
# bitácoras congelado en 175 cuando ya había 177). Desde la ronda R7 los
# capítulos salen de exporter/historia.md — copy público, curado, fuera del
# código — y las cifras se cuentan aquí en cada refresco. Añadir un capítulo
# ya no exige tocar React: lo publica el refresco de esa misma noche.

RE_HITO_CABECERA = re.compile(r"^###\s+(\d{4}-\d{2}-\d{2})\s*$")
RE_HITO_CAMPO = re.compile(r"^(icono|color|es_titulo|es_texto|en_titulo|en_texto|fuente):\s*(.+?)\s*$")

# Se publica solo esto: `fuente` es trazabilidad interna y se queda en el .md.
CAMPOS_PUBLICOS = ("icono", "color", "es_titulo", "es_texto", "en_titulo", "en_texto")
COLORES_VALIDOS = {"primary", "success", "info", "warning", "error", "secondary"}
RE_ICONO = re.compile(r"^ri-[a-z0-9-]+$")

# Cuántos días puede quedarse la narración por detrás del trabajo antes de que
# el sistema lo diga en voz alta (principio de MAD: nada muere en silencio).
DIAS_HISTORIA_RANCIA = 21

# Bytes por fichero que deja publicar web/scripts/public-safety.mjs (64 * 1024).
TOPE_FICHERO_PUBLICO = 64 * 1024

# ------------------------------------------------------ oficios públicos de la flota
# Misma doctrina que los capítulos, y por el mismo motivo. Hasta el 13/08/2026 el
# rol y la misión de cada tarjeta de /flota se copiaban TAL CUAL del vault (la
# tabla de SISTEMA-COMPLETO.md y el campo `**Misión:**` de cada vista de
# subclón). Así llegó a producción el nombre de una operación patrimonial viva,
# los nombres de las empresas y varios tecnicismos sin traducir: el escáner de
# privacidad audita el CÓDIGO y check-copy audita el CÓDIGO — ninguno de los dos
# mira un JSON de datos. Ahora la versión pública se escribe a mano en
# exporter/misiones.md, en los dos idiomas, y el texto del vault no sale nunca.
RE_OFICIO_CABECERA = re.compile(r"^###\s+([a-z]+)\s*$")
RE_OFICIO_CAMPO = re.compile(r"^(es_rol|en_rol|es_mision|en_mision|fuente):\s*(.+?)\s*$")
CAMPOS_OFICIO = ("es_rol", "en_rol", "es_mision", "en_mision")

# ------------------------------------------------------ conexiones públicas
# El mismo defecto, en otra columna: las etiquetas de buzón y agenda del vault
# («Correo <organización> <proveedor>») se publicaban tal cual en /salud y en la
# capa 2. Van contra la regla 1 de REGLAS-COPY («ni cargo, ni empresa»).
#
# La fuente curada (exporter/conexiones.md) NO puede indexarse por la etiqueta
# del vault: este repositorio es público, así que eso solo movería la etiqueta de
# la web al repo. Se indexa por un derivado corto y estable de la etiqueta, que
# el exportador recalcula en cada pasada. Si alguien renombra en el vault, la
# clave cambia, no encuentra bloque, y la fila sale SIN nombre y con aviso —
# nunca cayendo de vuelta a la etiqueta privada.
RE_CONEXION_CABECERA = re.compile(r"^###\s+([0-9a-f]{8})\s*$")
RE_CONEXION_CAMPO = re.compile(r"^(es_nombre|en_nombre):\s*(.+?)\s*$")
CAMPOS_CONEXION = ("es_nombre", "en_nombre")


def clave_conexion(etiqueta: str) -> str:
    """Derivado corto y estable de una etiqueta del vault. No es un secreto:
    su trabajo es que la etiqueta no quede PUBLICADA en un repo abierto."""
    return hashlib.sha256(etiqueta.encode("utf-8")).hexdigest()[:8]


def parse_hitos(md: str, avisos: list) -> list:
    """exporter/historia.md → lista de hitos publicables, en orden cronológico.

    Un bloque mal formado se descarta CON aviso: mejor un capítulo menos y un
    aviso visible que un hito a medias en producción."""
    hitos, actual, fecha = [], None, None

    def cerrar():
        if actual is None:
            return
        faltan = [c for c in CAMPOS_PUBLICOS if not actual.get(c)]
        if faltan:
            avisos.append(f"⚠️ historia.md: el hito {fecha} ignora campos {', '.join(faltan)}")
            return
        if actual["color"] not in COLORES_VALIDOS:
            avisos.append(f"⚠️ historia.md: color inválido en {fecha}: {actual['color']}")
            return
        if not RE_ICONO.match(actual["icono"]):
            avisos.append(f"⚠️ historia.md: icono inválido en {fecha}: {actual['icono']}")
            return
        hitos.append({"fecha": fecha, **{c: actual[c] for c in CAMPOS_PUBLICOS}})

    for linea in md.splitlines():
        cab = RE_HITO_CABECERA.match(linea)
        if cab:
            cerrar()
            fecha, actual = cab.group(1), {}
            continue
        if actual is None:
            continue
        campo = RE_HITO_CAMPO.match(linea)
        if campo:
            actual[campo.group(1)] = campo.group(2)
    cerrar()

    return sorted(hitos, key=lambda h: h["fecha"])


BITACORA_VIEJA = re.compile(r"^handoff-.*?(20\d{2})(\d{2})(\d{2})\.md$")
BITACORA_NUEVA = re.compile(r"^(20\d{2})-(\d{2})-(\d{2})_handoff_.+\.md$")


def fecha_bitacora(nombre: str):
    """Fecha ISO de una bitácora por su nombre, en cualquiera de los dos formatos."""
    m = BITACORA_NUEVA.match(nombre) or BITACORA_VIEJA.match(nombre)
    return "-".join(m.groups()) if m else None


def bitacoras_en(dir_handoffs: Path) -> list:
    """Las bitácoras del directorio de handoffs: las que llevan fecha en el nombre."""
    return [f for f in dir_handoffs.glob("*.md") if fecha_bitacora(f.name)]


def parse_historia(fichero_hitos: Path, dir_handoffs: Path, hoy: date, avisos: list) -> dict:
    """Bloque `historia` de overview.json: capítulos curados + cifras contadas.

    Las bitácoras se cuentan del vault en cada pasada (nunca a mano) y la
    diferencia entre el último capítulo y la última bitácora es la medida de
    cuánto se ha quedado atrás la narración."""
    hitos = parse_hitos(read(fichero_hitos), avisos) if fichero_hitos.exists() else []
    if not fichero_hitos.exists():
        avisos.append(f"⚠️ fuente no encontrada: {fichero_hitos.name} (la historia se queda sin capítulos nuevos)")

    # Dos nombres conviven: el viejo `handoff-vX_Y-slug-AAAAMMDD.md` y, desde el
    # estándar de nombres del 16/08, `AAAA-MM-DD_handoff_slug.md`. Contar sólo el
    # viejo dejó el contador en 186 y la última bitácora en el 15/08 durante
    # cinco semanas, sin un solo aviso.
    fechas = sorted(fecha_bitacora(f.name) for f in bitacoras_en(dir_handoffs))
    bitacoras = len(fechas)

    historia = {
        "hitos": hitos,
        "bitacoras": bitacoras or None,
        "nacimiento": fechas[0] if fechas else None,
        "ultima_bitacora": fechas[-1] if fechas else None,
        "ultimo_hito": hitos[-1]["fecha"] if hitos else None,
        "dias_sin_capitulo": None,
    }

    if hitos:
        ultimo = date.fromisoformat(hitos[-1]["fecha"])
        historia["dias_sin_capitulo"] = max((hoy - ultimo).days, 0)
        if historia["dias_sin_capitulo"] > DIAS_HISTORIA_RANCIA:
            # Leve A PROPÓSITO: que la narración vaya atrasada no hace falsa ni
            # una sola cifra. Congelar por esto es lo que dejó el escaparate en
            # el 02/09 durante tres días (ver la clase Avisos).
            avisos.nota(
                f"⚠️ la historia lleva {historia['dias_sin_capitulo']} días sin capítulo "
                f"(último {historia['ultimo_hito']}): añade un bloque a exporter/historia.md"
            )

    return historia


def preserva_historia(nueva: dict, overview_previo: Path, avisos: list) -> dict:
    """Nunca publicar una historia con MENOS capítulos de los que ya estaban.

    Misma regla que rige el vault: una ficha no sale de una escritura con menos
    contenido del que tenía. Si el .md desaparece o se rompe, producción
    conserva los capítulos del lote anterior y el aviso queda visible."""
    if not overview_previo.exists():
        return nueva
    try:
        previa = json.loads(overview_previo.read_text(encoding="utf-8")).get("historia") or {}
    except (json.JSONDecodeError, OSError):
        return nueva

    antes = previa.get("hitos") or []
    if len(antes) > len(nueva.get("hitos") or []):
        # Leve: la pérdida YA está reparada aquí mismo (se conservan los de antes),
        # así que lo que se publica no encoge. Bloquear además sería castigar dos
        # veces —y con el escaparate entero— un fallo que este método ya cura.
        avisos.nota(
            f"⚠️ historia: el lote nuevo trae {len(nueva.get('hitos') or [])} capítulos y el "
            f"anterior tenía {len(antes)} — se conservan los del lote anterior"
        )
        conservada = dict(nueva)
        conservada["hitos"] = antes
        conservada["ultimo_hito"] = antes[-1]["fecha"] if antes else None

        return conservada

    return nueva


LANZAMIENTO_LQDIA = date(2026, 8, 2)  # lanzamiento público de Lo que diga la IA


def build_pulso(tokens: dict, sistema: dict, serie: dict, hoy: date) -> dict:
    """Pulso diario conforme al contrato público de loquedigalaia-web
    (data/schema/pulso.schema.json): esquema cerrado, solo agregados, sin
    identificadores internos. Lo consume su scripts/snapshot.mjs con gate de
    calidad; el indicador obligatorio es tokens-consumidos-total (monotónico)."""
    hoy_s = hoy.isoformat()
    indicadores = []

    total = tokens.get("contador", {}).get("total_tokens")
    if total is not None:
        indicadores.append({
            "id": "tokens-consumidos-total",
            "label": "Tokens consumidos (total acumulado)",
            "value": total, "unit": "tokens", "asOf": hoy_s,
            "source": "front-office", "monotonic": True,
        })

    indicadores.append({
        "id": "dias-construyendo",
        "label": "Días construyendo en público",
        "value": max((hoy - LANZAMIENTO_LQDIA).days, 0), "unit": "días",
        "asOf": hoy_s, "source": "front-office", "monotonic": True,
    })

    puntos = [p for p in serie.get("serie", [])
              if isinstance(p.get("contexto"), dict)
              and isinstance(p["contexto"].get("tareas_hechas"), (int, float))]
    if puntos:
        tareas7 = int(sum(p["contexto"]["tareas_hechas"] for p in puntos[-7:]))
        indicadores.append({
            "id": "tareas-despachadas-7d",
            "label": "Tareas despachadas (últimos 7 días)",
            "value": tareas7, "unit": "tareas",
            "asOf": puntos[-1].get("fecha", hoy_s), "source": "front-office",
        })

    canales = sorted({c for clon in sistema.get("clones", [])
                      for c in clon.get("canales", [])})
    if canales:
        indicadores.append({
            "id": "canales-vigilados",
            "label": "Canales de entrada vigilados",
            "value": len(canales), "unit": "canales",
            "asOf": hoy_s, "source": "front-office",
        })

    return {
        "clone": "clonmadv3",
        "asOf": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "indicators": indicadores,
    }

# ------------------------------------------------------------ privacidad

# Nada privado se escribe aquí (01/11/2026): este repo es público y una lista de
# vetados dentro de la guardia publica justo lo que protege. Dos fuentes, las dos
# fuera del repo: los slugs de grupo se leen del vault en cada pasada
# (slugs_de_grupo → aplica_privacidad_clones los redacta en origen y
# patrones_de_grupo() corta si reaparecen) y los TÉRMINOS VETADOS, de un fichero
# del vault privado, cortan la exportación si reaparecen por cualquier campo.
# G6 (gate-grupos) lo vigila además desde el lado del vault.
ENV_TERMINOS_VETADOS = "FO_TERMINOS_VETADOS"
VETADOS_EN_VAULT = Path("00_SISTEMA") / "front-office" / "terminos-vetados.txt"


class SinTerminosVetados(Exception):
    """No hay lista de términos vetados que aplicar: el exportador no publica a ciegas."""


def ruta_terminos_vetados(vault: Path) -> Path:
    """La de FO_TERMINOS_VETADOS si está puesta; si no, la del vault que se exporta."""
    env = os.environ.get(ENV_TERMINOS_VETADOS)
    return Path(env).expanduser() if env else vault / VETADOS_EN_VAULT


def cargar_terminos_vetados(ruta: Path) -> list:
    """Un término por línea; `#` y líneas en blanco se ignoran. En minúsculas, sin repetidos.

    Falla CERRADO (SinTerminosVetados) si el fichero no se puede leer o no tiene
    ningún término: un fichero que desaparece o llega vacío no puede convertirse
    en «no hay nada que vetar»."""
    try:
        texto = ruta.read_text(encoding="utf-8")
    except OSError as exc:
        raise SinTerminosVetados(
            f"no puedo leer el fichero de términos vetados {ruta} ({exc.strerror or exc}). "
            f"Es la lista privada de identificadores del vault que no pueden salir al escaparate "
            f"público; sin ella no se publica. Créalo (un término por línea) o apunta "
            f"{ENV_TERMINOS_VETADOS} a él") from exc
    terminos = [t for t, _ in _lineas_vetados(texto)]
    if not terminos:
        raise SinTerminosVetados(
            f"el fichero de términos vetados {ruta} no tiene ningún término (¿truncado?); "
            f"sin ellos no se publica. Revisa el fichero o {ENV_TERMINOS_VETADOS}")
    return list(dict.fromkeys(terminos))


def _lineas_vetados(texto: str) -> list:
    """[(término, alias|None)]. Una línea `término => alias` veta el término y dice
    con qué nombre público sale su fila (lo que antes era NOMBRE_PUBLICO_CLON, con
    el slug en claro en este repo)."""
    pares = []
    for ln in texto.splitlines():
        ln = ln.strip()
        if not ln or ln.startswith("#"):
            continue
        termino, _, alias = ln.partition("=>")
        if termino.strip():
            pares.append((termino.strip().lower(), alias.strip() or None))
    return pares


def cargar_alias_publicos(ruta: Path) -> dict:
    """{término: alias} de las líneas `término => alias`. Se llama después de
    `cargar_terminos_vetados`, que ya ha fallado cerrado si el fichero no se lee."""
    return {t: a for t, a in _lineas_vetados(ruta.read_text(encoding="utf-8")) if a}


# La UNIÓN de lo que cazaban este escáner y el del gate (public-safety.mjs), que
# hasta el 01/11/2026 no detectaban lo mismo: aquí faltaban /home/, rutas de
# Windows, claves sk- y PRIVATE KEY, +34 y los teléfonos en 3-3-3 y 2-3-2-2.
# El contrato son los canarios comunes (exporter/canarios-privacidad.json).
# Se aplican a claves Y valores de texto: el gate lee el JSON entero.
PATRONES_PROHIBIDOS = [
    (r"@", "posible email"),
    (r"(?i)/Users/|/home/|\b[A-Z]:\\", "ruta local"),
    (r"\+34[\s.-]?\d{2,3}[\s.-]?\d{2,3}[\s.-]?\d{2,4}", "posible teléfono"),
    # 3-2-2-2 con o sin separadores (y los nueve seguidos dentro de un texto)
    (r"(?<!\d)(?:\+?34[ .-]?)?[6-9]\d{2}[ .-]?\d{2}[ .-]?\d{2}[ .-]?\d{2}(?!\d)", "posible teléfono"),
    # 3-3-3 solo con espacio o guion: con puntos es una cifra de miles (723.101.422 tokens)
    (r"(?<!\d)[6-9]\d{2}[\s-]\d{3}[\s-]\d{3}(?!\d)", "posible teléfono"),
    # fijo 2-3-2-2 (91 000 00 00)
    (r"(?<!\d)[89]\d[\s.-]\d{3}[\s.-]\d{2}[\s.-]\d{2}(?!\d)", "posible teléfono"),
    (r"(?i)(password|token[_-]?de|secret|api[_-]?key|bearer)", "posible credencial"),
    (r"(?i)\bsk-[a-z0-9_-]{8,}|-----BEGIN [A-Z ]*PRIVATE KEY-----", "posible clave"),
]


def patrones_de_grupo(vault: Path) -> list:
    """Un patrón por slug de grupo del vault. Solo los que tienen forma de slug
    (con guion): los `nombre:` sueltos pueden ser palabras corrientes y cortarían
    la exportación por cualquier texto que las contenga."""
    return [(rf"(?i)(?<![\w-]){re.escape(s)}(?![\w-])", "slug de ficha del vault")
            for s in sorted(slugs_de_grupo(vault)) if "-" in s and len(s) >= 6]


def _hallazgos_texto(texto: str, ruta: str, vetados, extra=()) -> list:
    hallazgos = []
    for patron, que in (*PATRONES_PROHIBIDOS, *extra):
        if re.search(patron, texto):
            # el slug no se repite en el log: el motivo y la ruta bastan
            muestra = "[slug de grupo]" if que == "slug de ficha del vault" else repr(texto[:80])
            hallazgos.append(f"{ruta}: {que} → {muestra}")
    bajo = texto.lower()
    if any(t in bajo for t in vetados):
        # Sin eco del término: solo dónde está.
        hallazgos.append(f"{ruta}: término vetado (fichero externo)")
    return hallazgos


def audit_privacidad(obj, ruta="$", vetados=(), extra=()):
    """Recorre el JSON; devuelve lista de violaciones en claves y valores de texto.
    `extra`: patrones de slugs de grupo del vault (patrones_de_grupo)."""
    hallazgos = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            if isinstance(k, str):
                hallazgos += _hallazgos_texto(k, f"{ruta}.<clave>", vetados, extra)
            hallazgos += audit_privacidad(v, f"{ruta}.{k}", vetados, extra)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            hallazgos += audit_privacidad(v, f"{ruta}[{i}]", vetados, extra)
    elif isinstance(obj, str):
        hallazgos += _hallazgos_texto(obj, ruta, vetados, extra)
    return hallazgos

# ------------------------------------------------------------ volcado atómico
# Hasta el 01/11/2026 los seis JSON se escribían uno a uno sobre web/public/data:
# un fallo a mitad (un valor que no se serializa, el disco lleno, un kill) dejaba
# un lote MEZCLADO —manifest nuevo con tokens viejos— que el refresco nocturno
# podía commitear y publicar. Ahora el lote se escribe entero en una carpeta
# temporal HERMANA (mismo disco), se relee y se vuelve a escanear, y solo entonces
# sustituye a la carpeta anterior en un único paso del sistema de ficheros
# (renamex_np/RENAME_SWAP en macOS, renameat2/RENAME_EXCHANGE en Linux). Donde ese
# intercambio no existe, `os.replace` fichero a fichero con copia de respaldo y
# marcha atrás si uno falla (ahí, y solo ahí, un kill a mitad aún podría mezclar).


class VolcadoAbortado(Exception):
    """El lote nuevo no llegó entero: los JSON anteriores siguen en su sitio."""


def serializa_publico(obj) -> str:
    """JSON compacto: lo que se escribe y lo que mide el tope de TOPE_FICHERO_PUBLICO
    son el mismo texto (con indent=2 la serie pesaba un 48 % más)."""
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":"))


def escribe_json(ruta: Path, obj) -> None:
    """Un documento del lote, a disco y sincronizado antes de darlo por escrito."""
    texto = serializa_publico(obj)
    with open(ruta, "w", encoding="utf-8") as f:
        f.write(texto)
        f.flush()
        os.fsync(f.fileno())


def intercambia_directorios(a: Path, b: Path) -> bool:
    """Intercambia `a` y `b` en una sola operación atómica. False si aquí no se puede.

    Nunca deja nada a medias: o intercambia, o no toca ninguna de las dos."""
    import ctypes
    try:
        libc = ctypes.CDLL(None, use_errno=True)
    except OSError:
        return False
    if sys.platform == "darwin":
        fn = getattr(libc, "renamex_np", None)
        if fn is None:
            return False
        fn.argtypes = [ctypes.c_char_p, ctypes.c_char_p, ctypes.c_uint]
        rc = fn(os.fsencode(a), os.fsencode(b), 0x2)  # RENAME_SWAP
    elif sys.platform.startswith("linux"):
        fn = getattr(libc, "renameat2", None)
        if fn is None:
            return False
        fn.argtypes = [ctypes.c_int, ctypes.c_char_p, ctypes.c_int, ctypes.c_char_p, ctypes.c_uint]
        rc = fn(-100, os.fsencode(a), -100, os.fsencode(b), 0x2)  # AT_FDCWD, RENAME_EXCHANGE
    else:
        return False
    if rc == 0:
        return True
    err = ctypes.get_errno()
    if err in {errno.ENOTSUP, errno.EOPNOTSUPP, errno.EINVAL, errno.ENOSYS}:
        return False
    raise OSError(err, os.strerror(err), str(b))


def barre_temporales(outdir: Path) -> None:
    """Restos de una pasada que murió a mitad (solo los nuestros, por prefijo)."""
    for prefijo in (f".{outdir.name}-nuevo-", f".{outdir.name}-viejo-"):
        for resto in outdir.parent.glob(f"{prefijo}*"):
            if resto.is_dir() and not resto.is_symlink():
                shutil.rmtree(resto, ignore_errors=True)
                print(f"· barrido un temporal de una pasada anterior: {resto.name}")


def valida_lote(carpeta: Path, nombres: list, vetados, extra=()) -> None:
    """Relee de DISCO lo que se va a publicar: que parsee y que pase el escáner."""
    for nombre in nombres:
        try:
            doc = json.loads((carpeta / nombre).read_text(encoding="utf-8"))
        except (OSError, ValueError) as exc:
            raise VolcadoAbortado(f"{nombre} no se puede releer como JSON ({exc})") from exc
        hallazgos = audit_privacidad(doc, vetados=vetados, extra=extra)
        if hallazgos:
            raise VolcadoAbortado(f"{nombre} releído de disco no pasa el escáner "
                                  f"({len(hallazgos)} hallazgo(s), el primero: {hallazgos[0]})")
    sobran = sorted({p.name for p in carpeta.iterdir()} - set(nombres))
    if sobran:
        raise VolcadoAbortado(f"la carpeta del lote nuevo trae ficheros de más: {sobran}")


def _reemplaza_uno_a_uno(nuevo: Path, outdir: Path, nombres: list) -> None:
    respaldo = Path(tempfile.mkdtemp(prefix=f".{outdir.name}-viejo-", dir=outdir.parent))
    hechos, conservar_respaldo = [], False
    try:
        for nombre in nombres:
            destino = outdir / nombre
            if destino.exists():
                try:
                    os.link(destino, respaldo / nombre)
                except OSError:
                    shutil.copy2(destino, respaldo / nombre)
            os.replace(nuevo / nombre, destino)
            hechos.append(nombre)
    except Exception as exc:
        fallo = nombre
        try:
            for nombre in reversed(hechos):
                if (respaldo / nombre).exists():
                    os.replace(respaldo / nombre, outdir / nombre)
                else:
                    (outdir / nombre).unlink(missing_ok=True)
        except Exception:
            conservar_respaldo = True  # la marcha atrás también falló: el respaldo es lo único bueno
            raise
        raise VolcadoAbortado(f"falló el reemplazo de {fallo} ({exc}); "
                              f"deshechos los {len(hechos)} ya reemplazados") from exc
    finally:
        if not conservar_respaldo:
            shutil.rmtree(respaldo, ignore_errors=True)


def vuelca_lote(salidas: dict, outdir: Path, vetados=(), extra=()) -> None:
    """Escribe el lote entero o no escribe nada (VolcadoAbortado)."""
    outdir.parent.mkdir(parents=True, exist_ok=True)
    barre_temporales(outdir)
    nombres = list(salidas)
    nuevo = Path(tempfile.mkdtemp(prefix=f".{outdir.name}-nuevo-", dir=outdir.parent))
    try:
        try:
            for nombre, obj in salidas.items():
                escribe_json(nuevo / nombre, obj)
        except Exception as exc:
            raise VolcadoAbortado(f"no se pudo escribir el lote nuevo ({type(exc).__name__}: {exc})") from exc
        valida_lote(nuevo, nombres, vetados, extra)

        if not outdir.exists():
            nuevo.chmod(0o755)
            os.rename(nuevo, outdir)
            return
        # Lo que hubiera en data/ y no sea del lote viaja con él (el gate ya lo rechaza;
        # este volcado no es quien lo borra).
        for extra in outdir.iterdir():
            if extra.name not in salidas:
                (shutil.copytree if extra.is_dir() else shutil.copy2)(extra, nuevo / extra.name)
        nuevo.chmod(stat.S_IMODE(outdir.stat().st_mode))  # mkdtemp la crea 0700
        try:
            intercambiado = intercambia_directorios(nuevo, outdir)
        except OSError as exc:
            raise VolcadoAbortado(f"falló el intercambio atómico de carpetas ({exc})") from exc
        if not intercambiado:
            _reemplaza_uno_a_uno(nuevo, outdir, nombres)
        # Tras el intercambio, `nuevo` guarda el lote anterior: se borra abajo.
    finally:
        shutil.rmtree(nuevo, ignore_errors=True)

# --------------------------------------------------------------------- main

# Un lote solo es fresco si sus FUENTES lo son. El 12/08/2026 el frontal enseñó durante dos
# días un «Correo Add4u M365 en rojo» y un «Briefing COO en error» que ya no existían: las dos
# tarjetas venían de ficheros del vault que llevaban horas —o días— sin regenerarse, mientras el
# lote nocturno seguía publicándolos puntualmente como si fueran de esa madrugada. El exportador
# no puede refrescarlos (es de SOLO LECTURA: quien los genera es `make data`), pero sí puede
# negarse a publicarlos en silencio. Umbral generoso: lo que se persigue es la foto de ANTEAYER,
# no un desfase de minutos.
HORAS_FUENTE_RANCIA = 24
FUENTES_VIGILADAS = {
    "Vistas-Principales/PANEL-CLON.md": "los crons y los agregados de GTD",
    "cuadros-de-mando/SISTEMA-COMPLETO.md": "el estado de accesos de correo y agenda",
}


def avisar_fuentes_rancias(s00: Path, avisos: list, ahora: datetime | None = None) -> None:
    """Delata la fuente que lleva demasiado sin regenerarse, antes de publicarla."""
    ahora = ahora or datetime.now(timezone.utc)
    for rel, que_cuenta in FUENTES_VIGILADAS.items():
        f = s00 / rel
        if not f.exists():
            continue
        horas = (ahora - datetime.fromtimestamp(f.stat().st_mtime, timezone.utc)).total_seconds() / 3600
        if horas > HORAS_FUENTE_RANCIA:
            avisos.append(
                f"⚠️ {Path(rel).name} lleva {int(horas)} h sin regenerarse: lo que este lote "
                f"publica sobre {que_cuenta} es una foto vieja, no el estado de ahora "
                f"(regenerar con `make data`, que llama al generador antes de exportar)"
            )


def main() -> int:
    ap = argparse.ArgumentParser(description="Exporta paneles del vault a JSON público-safe")
    raiz = Path(__file__).resolve().parent.parent
    ap.add_argument("--vault", default=str(raiz.parent / "MAD-brain"),
                    help="raíz del vault MAD-brain")
    ap.add_argument("--out", default=str(raiz / "web" / "public" / "data"),
                    help="directorio de salida (web/public/data)")
    ap.add_argument("--claves-conexiones", action="store_true",
                    help="imprime `clave ← etiqueta` de buzones y agendas y sale, sin escribir nada. "
                         "Sirve para mantener exporter/conexiones.md; su salida NO se pega en el repo")
    ap.add_argument("--prueba-sin-vetados", action="store_true",
                    help="SOLO PRUEBAS: si falta el fichero de términos vetados, exporta igual; el lote "
                         "sale con un aviso BLOQUEANTE en manifest.json y la cordura no lo publica")
    args = ap.parse_args()

    vault = Path(args.vault).expanduser().resolve()
    outdir = Path(args.out).expanduser().resolve()
    s00 = vault / "00_SISTEMA"

    # Lo primero, antes de leer nada: sin la lista de términos vetados no se exporta.
    vetados, sin_vetados, alias = [], False, {}
    if not args.claves_conexiones:
        try:
            vetados = cargar_terminos_vetados(ruta_terminos_vetados(vault))
            alias = cargar_alias_publicos(ruta_terminos_vetados(vault))
        except SinTerminosVetados as exc:
            if not args.prueba_sin_vetados:
                print(f"⛔ EXPORTACIÓN BLOQUEADA: {exc}. Para pruebas: --prueba-sin-vetados.",
                      file=sys.stderr)
                return 3
            sin_vetados = True
            print(f"⚠️ --prueba-sin-vetados: {exc}. El lote sale marcado como NO publicable.",
                  file=sys.stderr)

    avisos = Avisos()
    if sin_vetados:
        avisos.append("⚠️ lote exportado sin la lista de términos vetados (modo de prueba): no publicable")
    for rel in ["Vistas-Principales/PANEL-CLON.md", "Vistas-Principales/PANEL-TOKENS.md",
                "cuadros-de-mando/SISTEMA-COMPLETO.md", "Monitorizacion/tokens/serie-kpi.jsonl"]:
        if not (s00 / rel).exists():
            avisos.append(f"⚠️ fuente no encontrada: {rel}")
    avisar_fuentes_rancias(s00, avisos)

    overview = parse_panel_clon(read(s00 / "Vistas-Principales/PANEL-CLON.md"))
    tokens = parse_panel_tokens(read(s00 / "Vistas-Principales/PANEL-TOKENS.md"))
    sistema = parse_sistema_completo(read(s00 / "cuadros-de-mando/SISTEMA-COMPLETO.md"))
    serie = parse_serie(s00 / "Monitorizacion/tokens")

    if args.claves_conexiones:
        etiquetas = {i["nombre"] for i in sistema["integraciones"]}
        for clon in sistema["clones"]:
            etiquetas.update(filter(None, [clon.get("correo"), *clon.get("calendarios", [])]))
        for etiqueta in sorted(etiquetas):
            print(f"{clave_conexion(etiqueta)} ← {etiqueta}")

        return 0

    tokens["observaciones_30d"] = runpy.run_path(str(Path(__file__).with_name("consumo_publico.py")))["collect"](vault)

    aplica_conexiones(sistema, avisos)
    aplica_privacidad_clones(tokens, vault, avisos, vetados, alias)

    # El rol crudo del vault NO se publica. Su sustituto público tampoco viaja
    # por aquí: lo hornea el build desde exporter/misiones.md y se cruza por
    # `perfil`. Del dato solo salen claves y estados — lo que de verdad cambia.
    for clon in sistema["clones"]:
        clon.pop("rol", None)
    overview["salud_global"] = sistema.get("salud_global")
    overview["watchdog_ts"] = sistema.get("watchdog_ts")
    overview["historia"] = preserva_historia(
        parse_historia(raiz / "exporter" / "historia.md", s00 / "handoffs",
                       datetime.now(timezone.utc).date(), avisos),
        outdir / "overview.json", avisos)

    # las intervenciones del md vienen truncadas: recuperar el texto completo del jsonl
    for itv in tokens["intervenciones"]:
        for raw in serie["intervenciones_raw"]:
            if raw.get("fecha") == itv["fecha"] and len(raw.get("que", "")) > len(itv["cambio"]):
                itv["cambio"] = raw["que"]
                break

    overview["hardware"] = collect_public_hardware()
    # La Aduana (lo que entra, lo que hace y lo que sale): solo cifras, estados y
    # horas de una lista cerrada de flujos; los nombres públicos van horneados en la web.
    overview["aduana"] = collect_public_aduana(vault.parent)
    # Retos (arco cero-a-cien, fase 7): la porción pública del índice, o «en revisión».
    overview["retos"] = bloque_retos(vault, avisos)
    overview["funcionalidades"] = bloque_funcionalidades(vault, avisos)
    overview["novedades"] = bloque_novedades(avisos)
    # «¿Qué espera de MAD ahora mismo?» cuenta lo del día y dice aparte lo parado.
    historicas = historicas_del_panel(vault)
    if historicas is None:
        avisos.nota("ℹ️ lo_reciente: sin el puente de vigencia del panel, la bandeja y HOY se reparten sin "
                    "descontar lo histórico")
    reciente = gtd_lo_reciente(vault, datetime.now(timezone.utc).date(), historicas)
    overview["gtd"]["lo_reciente"] = reciente
    # Del día + paradas tiene que ser lo mismo que el total que da el panel: el
    # 01/11/2026 /actividad enseñó 290 + 804 = 1094 junto a un total de 1030.
    for lista, total in (("bandeja", overview["gtd"].get("bandeja")), ("acciones_hoy", overview["gtd"].get("acciones_hoy"))):
        r = reciente.get(lista)
        if r is not None and isinstance(total, int) and r["del_dia"] + r["parados"] != total:
            avisos.nota(f"⚠️ lo_reciente: {lista} reparte {r['del_dia']} + {r['parados']} = "
                        f"{r['del_dia'] + r['parados']} y el panel cuenta {total}")

    ahora = datetime.now(timezone.utc).isoformat(timespec="seconds")
    salidas = {
        # `avisos` sigue siendo TODO lo que hay que decir (contrato viejo, nada se
        # esconde). `avisos_bloqueantes` es el subconjunto por el que se decide no
        # publicar: lo escribe quien conoce el significado de cada aviso —este
        # exportador— y no quien solo ve la cadena de texto (ver la clase Avisos).
        "manifest.json": {"generado": ahora, "version": 1, "avisos": list(avisos),
                          "avisos_bloqueantes": avisos.bloqueantes,
                          "fuentes": ["PANEL-CLON", "PANEL-TOKENS", "cuadros-de-mando",
                                      "Monitorizacion/tokens", *(["CodexBar"] if tokens.get("observaciones_30d") else [])]},
        "overview.json": overview,
        "clones.json": sistema,
        "tokens.json": tokens,
        "serie.json": ventana_serie(serie),
        "pulso.json": build_pulso(tokens, sistema, serie, datetime.now(timezone.utc).date()),
    }

    # --- auditoría de privacidad: cualquier hallazgo bloquea la escritura ---
    violaciones = []
    de_grupo = patrones_de_grupo(vault)
    for nombre, obj in salidas.items():
        violaciones += [f"{nombre}::{v}" for v in audit_privacidad(obj, vetados=vetados, extra=de_grupo)]
    if violaciones:
        print("⛔ EXPORTACIÓN BLOQUEADA por privacidad:", file=sys.stderr)
        for v in violaciones:
            print(f"  - {v}", file=sys.stderr)
        return 2

    # --- tope de tamaño: el mismo de web/scripts/public-safety.mjs ---
    # POR QUÉ (01/11/2026). serie.json crece un punto por noche y el 22/10 pasó
    # de 64 KiB: la Action de Pages lo bloqueó (PUBLIC_DATA_FILE_TOO_LARGE) once
    # noches seguidas mientras este exportador y la cordura decían «publicable».
    # Ahora se escribe compacto (con indent=2 la serie pesaba un 48 % más) y el
    # tope se comprueba aquí: pasarlo bloquea, y acercarse se avisa con tiempo.
    textos = {nombre: serializa_publico(obj) for nombre, obj in salidas.items()}
    for nombre, texto in textos.items():
        peso = len(texto.encode("utf-8"))
        if peso > TOPE_FICHERO_PUBLICO:
            avisos.append(f"⚠️ {nombre} pesa {peso} B y Pages no publica más de "
                          f"{TOPE_FICHERO_PUBLICO} B por fichero (public-safety.mjs)")
        elif peso > TOPE_FICHERO_PUBLICO * 0.85:
            avisos.nota(f"⚠️ {nombre} pesa {peso} B, el {100 * peso // TOPE_FICHERO_PUBLICO} % "
                        f"del tope de {TOPE_FICHERO_PUBLICO} B: recortarlo antes de que bloquee")
    salidas["manifest.json"]["avisos"] = list(avisos)
    salidas["manifest.json"]["avisos_bloqueantes"] = avisos.bloqueantes

    # --- volcado atómico: el lote entero o nada ---
    try:
        vuelca_lote(salidas, outdir, vetados, de_grupo)
    except VolcadoAbortado as exc:
        print(f"⛔ VOLCADO ABORTADO: {exc}. Los JSON anteriores de {outdir} quedan intactos.",
              file=sys.stderr)
        return 4
    print(f"✅ exportados {len(salidas)} ficheros a {outdir}")
    bloqueantes = avisos.bloqueantes
    for a in avisos:
        # Que en el log nocturno se lea de un vistazo cuál de los dos es: un aviso
        # que no bloquea y uno que sí se parecían demasiado leyéndolos a las 03:43.
        print(f"{'⛔' if a in bloqueantes else '·'} {a}")
    print(f"   crons={len(overview.get('crons', []))} clones={len(sistema['clones'])} "
          f"integraciones={len(sistema['integraciones'])} "
          f"kpis={sum(len(v) for v in tokens['kpis'].values())} "
          f"puntos_serie={len(salidas['serie.json']['serie'])}/{len(serie['serie'])}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
