"""Public projection of the Aduana (services/monitor-actividad): counts, states, hours.

Only node ids from a closed list leave the Mac. Names, explanations, sources,
recent items, hints and paths stay private: the web bakes its own public names.
A node added to the private Aduana is dropped here until someone curates it.
"""
from datetime import datetime, timezone
import json
import math
from pathlib import Path
import subprocess

ZONAS = ('entra', 'procesa', 'sale')
ESTADOS = ('verde', 'ambar', 'rojo', 'gris', 'quieto', 'pendiente')
NODOS = {
    'entra': ('wa-entra', 'telegram-entra', 'correo-entra', 'agenda-entra', 'llamadas-entra', 'sms-entra',
              'plaud-entra', 'wasintesis-entra', 'licitaciones-entra', 'bandeja-entra', 'registro-entra'),
    'procesa': ('canales', 'launchagents', 'agentes', 'registro-mov', 'crons-hermes', 'modelos-locales',
                'modelos-nube', 'puerto-lecturas', 'kpi-tokens'),
    'sale': ('telegram-sale', 'wa-puerto-sale', 'correo-sale', 'espera-aprobacion', 'cola-aprobacion',
             'avisos-mad', 'envios-fallidos', 'hermes-sale', 'wa-sale', 'llamadas-sale', 'sms-sale',
             'agenda-sale', 'commits-vault', 'commits-codigo', 'despliegue-panel'),
}
ZONA_DE = {nodo: zona for zona, ids in NODOS.items() for nodo in ids}
TOPE = 10 ** 7


def entero(value):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    if not math.isfinite(value) or value < 0 or value > TOPE or value != int(value):
        return None
    return int(value)


def proyectar(raw):
    """Turn the private collector output into the public shape, or None."""
    if not isinstance(raw, dict) or not isinstance(raw.get('nodos'), list):
        return None
    nodos, vistos = [], set()
    for n in raw['nodos']:
        if not isinstance(n, dict):
            continue
        nid = n.get('id')
        if nid not in ZONA_DE or nid in vistos or n.get('zona') != ZONA_DE[nid]:
            continue
        vistos.add(nid)
        estado = n.get('estado') if n.get('estado') in ESTADOS else 'gris'
        sin_dato = estado in ('gris', 'pendiente')
        nodos.append({
            'id': nid, 'zona': ZONA_DE[nid], 'estado': estado,
            'h24': None if sin_dato else entero(n.get('h24')),
            'd7': None if sin_dato else entero(n.get('d7')),
            'aparte': n.get('aparte') is True,
        })
    if not nodos:
        return None
    # Totals and hours are recomputed from the published nodes only, never copied.
    totales = {z: 0 for z in ZONAS}
    horas = {z: [0] * 24 for z in ZONAS}
    por_id = {n['id']: n for n in raw['nodos'] if isinstance(n, dict) and n.get('id') in vistos}
    for n in nodos:
        if n['aparte'] or n['h24'] is None:
            continue
        totales[n['zona']] += n['h24']
        serie = por_id[n['id']].get('serie')
        if isinstance(serie, list) and len(serie) == 24 and all(entero(x) is not None for x in serie):
            for i, v in enumerate(serie):
                horas[n['zona']][i] += int(v)
    cuenta = {e: sum(1 for n in nodos if n['estado'] == e) for e in ESTADOS}
    ahora = datetime.now(timezone.utc).isoformat(timespec='seconds').replace('+00:00', 'Z')
    return {'version': 1, 'sampled_at': ahora, 'totales': totales, 'horas': horas, 'cuenta': cuenta, 'nodos': nodos}


def collect_public_aduana(raiz):
    """Run the private collector for MAD's clone (read only) and project it."""
    colector = Path(raiz) / 'services' / 'monitor-actividad' / 'colector.py'
    if not colector.is_file():
        return None
    try:
        out = subprocess.run(['/usr/bin/python3', str(colector), 'mad'], capture_output=True,
                             text=True, timeout=90, check=True, cwd=str(colector.parent)).stdout
        return proyectar(json.loads(out))
    except (OSError, subprocess.SubprocessError, ValueError, UnicodeError):
        return None


if __name__ == '__main__':
    import sys
    print(json.dumps(collect_public_aduana(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[2]), ensure_ascii=False))
