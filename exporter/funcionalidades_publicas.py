"""Bloque `funcionalidades` de overview.json: «Lo que sabe hacer el clon».

POR QUÉ EXISTE (14/12/2026, orden de MAD: llevar más pantallas del panel privado
al escaparate sin datos personales). El panel privado tiene /funcionalidades: las
capacidades del clon por área, con su peldaño de madurez. Los títulos internos
llevan puertos, nombres de personas y detalles de seguridad, así que NO se publican.
Sale lo que el generador del índice del panel escribe como porción pública
(`indice-cero-a-cien.mjs --publico-funcionalidades <fichero>`):
  · cuántas funcionalidades hay por área y cuántas están en cada peldaño;
  · con nombre, SOLO las que su ficha declara `publico: true` + `titulo_publico`.
Ningún número se calcula aquí (art. 27 del SDD de cero-a-cien): se valida y se copia.

Cerrojos, como en `retos_publicos.py`:
  1. lista blanca exacta de claves y tipos (una clave de más → fuera el bloque);
  2. las áreas, de una lista cerrada (un área nueva entra a mano, aquí);
  3. cada título publicado es, EXACTO, un `titulo_publico` declarado con `publico: true`
     en una ficha de `08_PLANIFICACION/FUNCIONALIDADES/`;
  4. dato de más de 24 h → «en revisión».
Si algo falla, el bloque dice «en revisión» y el resto del lote se publica igual.
"""
from __future__ import annotations

import json
import os
import runpy
import subprocess
import tempfile
from datetime import datetime, timezone
from pathlib import Path

_retos = runpy.run_path(str(Path(__file__).with_name("retos_publicos.py")))
node_bin = _retos["node_bin"]
_entero = _retos["_entero"]
RE_PUBLICO = _retos["RE_PUBLICO"]
RE_TITULO = _retos["RE_TITULO"]

EN_REVISION = "en revisión"
HORAS_MAXIMAS = 24
MAXIMO_DESTACADAS = 24
VERSIONES = {1}

CLAVES_RAIZ = {"version", "generado", "total", "medidas", "areas", "destacadas"}
CLAVES_AREA = {"area", "total", "medidas", "porNivel"}
CLAVES_DESTACADA = {"titulo_publico", "area", "nivel", "porcentaje"}
PELDANOS = ("idea", "especificada", "construida", "en_vivo", "probada_usuario", "guardia")

# Las cinco áreas del informe de funcionalidades del 21/09/2026. Su traducción vive en la web.
AREAS = {
    "Motor, flota y operación",
    "Frontales, paneles y webs",
    "Canales de entrada y salida",
    "Conocimiento, cargas y memoria",
    "Skills de método y entrega",
}


def en_revision() -> dict:
    return {"estado": EN_REVISION}


def titulos_declarados(vault: Path) -> set:
    """Los `titulo_publico` de las fichas de funcionalidad con `publico: true` (solo su frontmatter)."""
    titulos = set()
    for ficha in sorted((vault / "08_PLANIFICACION" / "FUNCIONALIDADES").glob("*.md")):
        texto = ficha.read_text(encoding="utf-8", errors="replace")
        if not texto.startswith("---"):
            continue
        fin = texto.find("\n---", 3)
        cabecera = texto[3:fin] if fin != -1 else ""
        m = RE_TITULO.search(cabecera)
        if not RE_PUBLICO.search(cabecera) or not m:
            continue
        valor = m.group(1).strip()
        if len(valor) >= 2 and valor[0] == valor[-1] and valor[0] in "\"'":
            valor = valor[1:-1]
        if valor and valor != "null":
            titulos.add(valor)
    return titulos


def validar_porcion(porcion, declarados: set, ahora: datetime) -> str | None:
    """None si se puede publicar tal cual; si no, el motivo (para el log, no para la web)."""
    if not isinstance(porcion, dict) or set(porcion) != CLAVES_RAIZ:
        return "la raíz no es la lista blanca exacta"
    if porcion["version"] not in VERSIONES:
        return f"versión del contrato desconocida: {porcion['version']!r}"
    try:
        generado = datetime.fromisoformat(str(porcion["generado"]).replace("Z", "+00:00"))
    except ValueError:
        return "`generado` no es una fecha"
    if generado.tzinfo is None:
        return "`generado` sin zona horaria"
    if (ahora - generado).total_seconds() > HORAS_MAXIMAS * 3600:
        return f"el dato tiene más de {HORAS_MAXIMAS} h"
    if not _entero(porcion["total"]) or not _entero(porcion["medidas"]) or porcion["medidas"] > porcion["total"]:
        return "total o medidas imposibles"

    areas = porcion["areas"]
    if not isinstance(areas, list):
        return "`areas` no es una lista"
    suma_total = suma_medidas = 0
    for i, a in enumerate(areas):
        if not isinstance(a, dict) or set(a) != CLAVES_AREA:
            return f"areas[{i}] no es la lista blanca exacta"
        if a["area"] not in AREAS:
            return f"areas[{i}]: área fuera de la lista cerrada"
        niveles = a["porNivel"]
        if not isinstance(niveles, dict) or set(niveles) != set(PELDANOS) or not all(_entero(n) for n in niveles.values()):
            return f"areas[{i}]: porNivel no son los seis peldaños con enteros"
        if not _entero(a["total"]) or not _entero(a["medidas"]) or a["medidas"] > a["total"] or sum(niveles.values()) != a["medidas"]:
            return f"areas[{i}]: recuentos que no cuadran"
        suma_total += a["total"]
        suma_medidas += a["medidas"]
    if suma_total != porcion["total"] or suma_medidas != porcion["medidas"]:
        return "las áreas no suman el total"

    destacadas = porcion["destacadas"]
    if not isinstance(destacadas, list) or len(destacadas) > MAXIMO_DESTACADAS:
        return f"`destacadas` no es una lista de {MAXIMO_DESTACADAS} como mucho"
    for i, d in enumerate(destacadas):
        if not isinstance(d, dict) or set(d) != CLAVES_DESTACADA:
            return f"destacadas[{i}] no es la lista blanca exacta"
        if d["titulo_publico"] not in declarados:
            return f"destacadas[{i}]: título que ninguna ficha declara como público"
        if d["area"] not in AREAS:
            return f"destacadas[{i}]: área fuera de la lista cerrada"
        if d["nivel"] is not None and d["nivel"] not in PELDANOS:
            return f"destacadas[{i}]: peldaño desconocido"
        if d["porcentaje"] is not None and not _entero(d["porcentaje"], 0, 100):
            return f"destacadas[{i}]: porcentaje fuera de 0-100"
    return None


def generador(panel_dir: Path) -> Path | None:
    script = panel_dir / "web" / "scripts" / "indice-cero-a-cien.mjs"
    try:
        return script if "--publico-funcionalidades" in script.read_text(encoding="utf-8") else None
    except OSError:
        return None


def bloque_funcionalidades(vault: Path, avisos, ahora: datetime | None = None, panel_dir: Path | None = None,
                           ejecutar=subprocess.run) -> dict:
    """El bloque `overview.funcionalidades`: `{estado: 'ok', ...porción}` o `{estado: 'en revisión'}`."""
    ahora = ahora or datetime.now(timezone.utc)
    panel_dir = panel_dir or Path(os.environ.get("PANEL_MAD_DIR") or vault.parent / "panel-mad")
    script = generador(panel_dir)
    if script is None:
        avisos.nota("funcionalidades en revisión: el panel privado no tiene --publico-funcionalidades")
        return en_revision()

    with tempfile.TemporaryDirectory(prefix="funcionalidades-publicas-") as tmp:
        destino = Path(tmp) / "porcion.json"
        entorno = {**os.environ, "PANEL_VAULT": str(vault), "PANEL_WORKSPACE": str(vault.parent)}
        try:
            r = ejecutar([node_bin(), "--experimental-strip-types", str(script), "--publico-funcionalidades", str(destino)],
                         cwd=str(script.parent.parent), env=entorno, capture_output=True, text=True, timeout=180)
            if r.returncode != 0:
                avisos.nota(f"funcionalidades en revisión: el generador salió con {r.returncode}")
                return en_revision()
            porcion = json.loads(destino.read_text(encoding="utf-8"))
        except (OSError, ValueError, subprocess.SubprocessError) as e:
            avisos.nota(f"funcionalidades en revisión: {type(e).__name__}")
            return en_revision()

    motivo = validar_porcion(porcion, titulos_declarados(vault), ahora)
    if motivo:
        avisos.nota(f"funcionalidades en revisión: {motivo}")
        return en_revision()

    return {"estado": "ok", **porcion}
