"""Bloque `novedades` de overview.json: «Qué hay de nuevo» en el escaparate.

POR QUÉ EXISTE (14/12/2026, orden de MAD: llevar más pantallas del panel privado
al escaparate sin datos personales). El panel privado tiene /novedades: lo que ha
llegado a producción, con las cinco pruebas que pasó cada cosa. Lo escribe
`panel-mad/infra/pase-a-produccion.py` en `<estado del panel>/novedades.json`.

Los títulos de lo que llega al panel privado y a los servicios hablan de negocio
(licitaciones, clientes, el correo de MAD), así que de ellos SOLO salen recuentos:
por semana, por destino y por prueba superada. Con título y explicación salen
únicamente las novedades del propio escaparate (repo `front-office`), que cuentan
cambios de una web que ya es pública. Nunca salen la evidencia de cada prueba
(rutas, sesiones, commits), la sesión ni el commit.

Lista cerrada de destinos y de rutas enlazables; si el fichero falta o no se puede
leer, el bloque dice «en revisión» y el resto del lote se publica igual.
"""
from __future__ import annotations

import json
import os
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

EN_REVISION = "en revisión"
MADRID = ZoneInfo("Europe/Madrid")
SEMANAS = 8
MAXIMO_ESCAPARATE = 10
PRUEBAS = ("terminado", "funcionamiento", "github", "tailscale", "aviso")

# repo → destino público. Un repo nuevo cuenta como «otros» hasta que se le ponga nombre aquí.
DESTINOS = {"panel-mad": "panel", "automejora": "servicios", "front-office": "escaparate"}

# Rutas del escaparate a las que puede enlazar una novedad; cualquier otra se descarta.
RUTAS_PUBLICAS = {
    "/", "/retos", "/funcionalidades", "/novedades", "/historia", "/preguntas", "/flota",
    "/hardware", "/salud", "/tokens", "/eficiencia", "/actividad",
}


def en_revision() -> dict:
    return {"estado": EN_REVISION}


def ruta_novedades() -> Path:
    if os.environ.get("PANEL_NOVEDADES"):
        return Path(os.environ["PANEL_NOVEDADES"])
    base = os.environ.get("CLONMAD_PANEL_STATE") or str(Path.home() / ".local/state/clonmad/panel")
    return Path(base) / "novedades.json"


def _fecha(v) -> datetime | None:
    try:
        f = datetime.fromisoformat(str(v).replace("Z", "+00:00"))
    except ValueError:
        return None
    return f if f.tzinfo else None


def _texto(v, maximo: int) -> str:
    return " ".join(v.split())[:maximo] if isinstance(v, str) else ""


def resumir(datos, hoy: date) -> dict | str:
    """El bloque público, o el motivo por el que no se puede publicar (para el log)."""
    if not isinstance(datos, dict) or not isinstance(datos.get("novedades"), list):
        return "el fichero no tiene la forma {actualizado, novedades: [...]}"
    actualizado = _fecha(datos.get("actualizado"))
    if actualizado is None:
        return "`actualizado` no es una fecha con zona"

    lunes_actual = hoy - timedelta(days=hoy.weekday())
    semanas = [lunes_actual - timedelta(weeks=i) for i in range(SEMANAS - 1, -1, -1)]
    por_semana = {s: 0 for s in semanas}
    por_destino = {"panel": 0, "servicios": 0, "escaparate": 0, "otros": 0}
    por_prueba = {p: 0 for p in PRUEBAS}
    cinco = 0
    escaparate = []

    for i, n in enumerate(datos["novedades"]):
        if not isinstance(n, dict):
            return f"novedades[{i}] no es un objeto"
        fecha = _fecha(n.get("fecha"))
        if fecha is None:
            return f"novedades[{i}]: fecha ilegible"
        pruebas = n.get("pruebas") if isinstance(n.get("pruebas"), dict) else {}
        superadas = [p for p in PRUEBAS if isinstance(pruebas.get(p), dict) and pruebas[p].get("ok") is True]
        for p in superadas:
            por_prueba[p] += 1
        cinco += len(superadas) == len(PRUEBAS)
        destino = DESTINOS.get(n.get("repo"), "otros")
        por_destino[destino] += 1
        dia = fecha.astimezone(MADRID).date()
        lunes = dia - timedelta(days=dia.weekday())
        if lunes in por_semana:
            por_semana[lunes] += 1

        if destino == "escaparate" and len(superadas) == len(PRUEBAS):
            titulo = _texto(n.get("titulo"), 160)
            if not titulo:
                continue
            donde = n.get("donde") if isinstance(n.get("donde"), str) else None
            escaparate.append({
                "fecha": dia.isoformat(),
                "titulo": titulo,
                "que_hace": _texto(n.get("que_hace"), 400),
                "donde": donde.rstrip("/") or "/" if donde and donde.rstrip("/") in RUTAS_PUBLICAS | {""} else None,
            })

    # Las semanas anteriores a la primera novedad no son «semanas sin cambios»: el pase aún no existía.
    fechas = [_fecha(n.get("fecha")).astimezone(MADRID).date() for n in datos["novedades"]]
    if fechas:
        primera = min(fechas)
        semanas = [s for s in semanas if s >= primera - timedelta(days=primera.weekday())]
    escaparate.sort(key=lambda e: e["fecha"], reverse=True)
    return {
        "estado": "ok",
        "version": 1,
        "actualizado": actualizado.isoformat(),
        "total": len(datos["novedades"]),
        "cinco_pruebas": cinco,
        "por_prueba": por_prueba,
        "por_destino": por_destino,
        "por_semana": [{"semana": s.isoformat(), "n": por_semana[s]} for s in semanas],
        "escaparate": escaparate[:MAXIMO_ESCAPARATE],
    }


def bloque_novedades(avisos, ruta: Path | None = None, hoy: date | None = None) -> dict:
    """El bloque `overview.novedades`: `{estado: 'ok', ...}` o `{estado: 'en revisión'}`."""
    ruta = ruta or ruta_novedades()
    try:
        datos = json.loads(ruta.read_text(encoding="utf-8"))
    except (OSError, ValueError) as e:
        avisos.nota(f"novedades en revisión: no se pudo leer {ruta.name} ({type(e).__name__})")
        return en_revision()
    resultado = resumir(datos, hoy or datetime.now(timezone.utc).date())
    if isinstance(resultado, str):
        avisos.nota(f"novedades en revisión: {resultado}")
        return en_revision()
    return resultado
