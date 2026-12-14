"""Bloque `novedades` del exportador: recuentos de todo, títulos solo del escaparate. Datos inventados."""
import json
import runpy
import tempfile
import unittest
from datetime import date
from pathlib import Path

npub = runpy.run_path(str(Path(__file__).with_name("novedades_publicas.py")))
HOY = date(2026, 12, 14)
CINCO = {p: {"ok": True, "evidencia": "/Users/alguien/scratch/log-secreto.log", "fecha": "2026-12-09T10:00:00+01:00"} for p in npub["PRUEBAS"]}


class Avisos(list):
    def nota(self, texto):
        self.append(texto)


def novedad(repo, titulo, fecha="2026-12-09T10:00:00+01:00", pruebas=None, donde=None):
    return {"id": titulo, "titulo": titulo, "que_hace": f"Qué hace {titulo}", "donde": donde, "origen": "mad",
            "sesion": "local_abc", "repo": repo, "commit": "deadbeef", "fecha": fecha, "pruebas": pruebas or CINCO}


def correr(novedades, actualizado="2026-12-14T14:37:10+01:00"):
    with tempfile.TemporaryDirectory() as tmp:
        ruta = Path(tmp) / "novedades.json"
        ruta.write_text(json.dumps({"actualizado": actualizado, "novedades": novedades}), encoding="utf-8")
        avisos = Avisos()
        return npub["bloque_novedades"](avisos, ruta=ruta, hoy=HOY), avisos


class BloqueNovedades(unittest.TestCase):
    def test_titulos_solo_del_escaparate(self):
        b, avisos = correr([
            novedad("panel-mad", "Licitación del cliente X"),
            novedad("automejora", "Correo de MAD"),
            novedad("front-office", "Escaparate: botón arreglado", donde="/tokens"),
        ])
        self.assertEqual(b["estado"], "ok")
        self.assertEqual(b["total"], 3)
        self.assertEqual(b["por_destino"], {"panel": 1, "servicios": 1, "escaparate": 1, "otros": 0})
        self.assertEqual([e["titulo"] for e in b["escaparate"]], ["Escaparate: botón arreglado"])
        self.assertEqual(b["escaparate"][0]["donde"], "/tokens")
        texto = json.dumps(b, ensure_ascii=False)
        for privado in ("cliente X", "Correo de MAD", "log-secreto", "deadbeef", "local_abc"):
            self.assertNotIn(privado, texto)
        self.assertEqual(avisos, [])

    def test_ruta_fuera_de_la_lista_se_descarta(self):
        b, _ = correr([novedad("front-office", "A", donde="https://malo.example/x"), novedad("front-office", "B", donde="/privado")])
        self.assertEqual([e["donde"] for e in b["escaparate"]], [None, None])

    def test_cuenta_pruebas_y_semanas(self):
        media = dict(CINCO, aviso={"ok": False, "evidencia": "", "fecha": None})
        b, _ = correr([novedad("panel-mad", "a"), novedad("front-office", "b", pruebas=media),
                       novedad("panel-mad", "c", fecha="2026-12-14T09:00:00+01:00"),
                       novedad("panel-mad", "vieja", fecha="2026-01-05T09:00:00+01:00")])
        self.assertEqual(b["cinco_pruebas"], 3)
        self.assertEqual(b["por_prueba"]["aviso"], 3)
        self.assertEqual(b["escaparate"], [], "lo que no pasó las cinco pruebas no se anuncia")
        self.assertEqual(len(b["por_semana"]), 8)
        self.assertEqual(b["por_semana"][-1], {"semana": "2026-12-14", "n": 1})
        self.assertEqual(b["por_semana"][-2], {"semana": "2026-12-07", "n": 2})
        self.assertEqual(sum(s["n"] for s in b["por_semana"]), 3, "lo de hace meses no entra en las 8 semanas")

    def test_sin_semanas_anteriores_a_la_primera_novedad(self):
        b, _ = correr([novedad("panel-mad", "a", fecha="2026-12-02T10:00:00+01:00")])
        self.assertEqual([s["semana"] for s in b["por_semana"]], ["2026-11-30", "2026-12-07", "2026-12-14"])

    def test_repo_desconocido_cuenta_como_otros(self):
        b, _ = correr([novedad("repo-nuevo", "Algo interno")])
        self.assertEqual(b["por_destino"]["otros"], 1)
        self.assertNotIn("Algo interno", json.dumps(b, ensure_ascii=False))

    def test_fichero_roto_o_ausente(self):
        avisos = Avisos()
        self.assertEqual(npub["bloque_novedades"](avisos, ruta=Path("/no/existe.json"), hoy=HOY), {"estado": "en revisión"})
        self.assertIn("no se pudo leer", avisos[0])
        b, avisos = correr([novedad("panel-mad", "a", fecha="ayer")])
        self.assertEqual(b, {"estado": "en revisión"})
        b, _ = correr([], actualizado="sin fecha")
        self.assertEqual(b, {"estado": "en revisión"})


if __name__ == "__main__":
    unittest.main()
