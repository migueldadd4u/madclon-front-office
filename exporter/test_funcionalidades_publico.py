"""Bloque `funcionalidades` del exportador: valida y copia; nunca calcula. Datos inventados."""
import json
import runpy
import subprocess
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

fp = runpy.run_path(str(Path(__file__).with_name("funcionalidades_publicas.py")))

AHORA = datetime(2026, 12, 14, 16, 0, tzinfo=timezone.utc)
PELDANOS = fp["PELDANOS"]


class Avisos(list):
    def nota(self, texto):
        self.append(texto)


def niveles(**n):
    return {p: n.get(p, 0) for p in PELDANOS}


def porcion(destacadas=(), generado=None):
    return {
        "version": 1,
        "generado": generado or (AHORA - timedelta(minutes=5)).isoformat(),
        "total": 5,
        "medidas": 3,
        "areas": [
            {"area": "Motor, flota y operación", "total": 3, "medidas": 1, "porNivel": niveles(idea=1)},
            {"area": "Frontales, paneles y webs", "total": 2, "medidas": 2, "porNivel": niveles(construida=2)},
        ],
        "destacadas": list(destacadas),
    }


def destacada(titulo="Contesta en el panel", area="Frontales, paneles y webs"):
    return {"titulo_publico": titulo, "area": area, "nivel": "construida", "porcentaje": 40}


class Vault:
    def __init__(self, fichas):
        self.tmp = tempfile.TemporaryDirectory()
        self.vault = Path(self.tmp.name) / "MAD-brain"
        carpeta = self.vault / "08_PLANIFICACION" / "FUNCIONALIDADES"
        carpeta.mkdir(parents=True)
        for i, (titulo, publico) in enumerate(fichas):
            (carpeta / f"func-{i}.md").write_text(
                f'---\ntipo: funcionalidad\ntitulo: "Servicio interno :8650 {i}"\npublico: {"true" if publico else "false"}\n'
                f'titulo_publico: {json.dumps(titulo) if titulo else "null"}\n---\n', encoding="utf-8")
        scripts = Path(self.tmp.name) / "panel-mad" / "web" / "scripts"
        scripts.mkdir(parents=True)
        (scripts / "indice-cero-a-cien.mjs").write_text("// --publico-funcionalidades <fich>\n", encoding="utf-8")

    def correr(self, salida, rc=0):
        def falso(cmd, **kw):
            if salida is not None:
                Path(cmd[cmd.index("--publico-funcionalidades") + 1]).write_text(json.dumps(salida), encoding="utf-8")
            return subprocess.CompletedProcess(cmd, rc, "", "")

        avisos = Avisos()
        bloque = fp["bloque_funcionalidades"](self.vault, avisos, ahora=AHORA, panel_dir=Path(self.tmp.name) / "panel-mad", ejecutar=falso)
        return bloque, avisos


class BloqueFuncionalidades(unittest.TestCase):
    def test_copia_literal_sin_nombres(self):
        bloque, avisos = Vault([]).correr(porcion())
        self.assertEqual(bloque["estado"], "ok")
        self.assertEqual(bloque["total"], 5)
        self.assertEqual(bloque["destacadas"], [])
        self.assertEqual(avisos, [])

    def test_titulo_declarado_publico_sale(self):
        bloque, _ = Vault([("Contesta en el panel", True)]).correr(porcion([destacada()]))
        self.assertEqual(bloque["destacadas"][0]["titulo_publico"], "Contesta en el panel")

    def test_titulo_no_declarado_tumba_el_bloque(self):
        for fichas in ([], [("Contesta en el panel", False)], [("Otro título", True)]):
            bloque, avisos = Vault(fichas).correr(porcion([destacada()]))
            self.assertEqual(bloque, {"estado": "en revisión"}, fichas)
            self.assertIn("ninguna ficha", avisos[0])

    def test_clave_de_mas_tumba_el_bloque(self):
        p = porcion()
        p["areas"][0]["slugs"] = ["x"]
        self.assertEqual(Vault([]).correr(p)[0], {"estado": "en revisión"})
        d = destacada()
        d["fichero"] = "08_PLANIFICACION/x.md"
        self.assertEqual(Vault([("Contesta en el panel", True)]).correr(porcion([d]))[0], {"estado": "en revisión"})

    def test_area_fuera_de_la_lista_cerrada(self):
        p = porcion()
        p["areas"][0]["area"] = "Cliente secreto"
        bloque, avisos = Vault([]).correr(p)
        self.assertEqual(bloque, {"estado": "en revisión"})
        self.assertIn("lista cerrada", avisos[0])

    def test_recuentos_que_no_cuadran(self):
        p = porcion()
        p["total"] = 6
        self.assertEqual(Vault([]).correr(p)[0], {"estado": "en revisión"})
        p = porcion()
        p["areas"][1]["porNivel"] = niveles(construida=1)
        self.assertEqual(Vault([]).correr(p)[0], {"estado": "en revisión"})

    def test_dato_viejo(self):
        viejo = porcion(generado=(AHORA - timedelta(hours=25)).isoformat())
        self.assertEqual(Vault([]).correr(viejo)[0], {"estado": "en revisión"})

    def test_generador_falla_o_no_existe(self):
        self.assertEqual(Vault([]).correr(None, rc=2)[0], {"estado": "en revisión"})
        v = Vault([])
        (Path(v.tmp.name) / "panel-mad" / "web" / "scripts" / "indice-cero-a-cien.mjs").write_text("// --publico\n")
        bloque, avisos = v.correr(porcion())
        self.assertEqual(bloque, {"estado": "en revisión"})
        self.assertIn("--publico-funcionalidades", avisos[0])


if __name__ == "__main__":
    unittest.main()
