import json
import unittest
from unittest.mock import patch

import aduana_publica as ad


def nodo(nid, zona, **extra):
    base = {'id': nid, 'zona': zona, 'estado': 'verde', 'h24': 2, 'd7': 9, 'aparte': False, 'serie': [0] * 23 + [2],
            'nombre': 'CANARY nombre', 'que_pasa': 'CANARY Pepe Pérez', 'fuente': '/Users/CANARY', 'recientes': ['CANARY'],
            'pista': 'CANARY', 'saltos': [{'url': 'CANARY'}]}
    base.update(extra)
    return base


class AduanaPublicaTest(unittest.TestCase):
    def test_only_allowlisted_ids_and_numbers(self):
        raw = {'totales': {'entra': 999}, 'aviso': 'CANARY', 'nodos': [
            nodo('wa-entra', 'entra'), nodo('agentes', 'procesa', h24=5, serie=[0] * 23 + [5]),
            nodo('CANARY-nuevo', 'sale'), nodo('wa-sale', 'sale', aparte=True, h24=7)]}
        out = ad.proyectar(raw)
        self.assertNotIn('CANARY', json.dumps(out))
        self.assertEqual([n['id'] for n in out['nodos']], ['wa-entra', 'agentes', 'wa-sale'])
        self.assertEqual(set(out['nodos'][0]), {'id', 'zona', 'estado', 'h24', 'd7', 'aparte'})
        self.assertEqual(out['totales'], {'entra': 2, 'procesa': 5, 'sale': 0})
        self.assertEqual(out['horas']['procesa'][23], 5)
        self.assertEqual(out['cuenta']['verde'], 3)

    def test_bad_values_are_none_and_unknown_state_is_grey(self):
        out = ad.proyectar({'nodos': [nodo('sms-entra', 'entra', h24='CANARY', d7=float('nan'), estado='CANARY'),
                                      nodo('plaud-entra', 'entra', estado='gris', h24=4),
                                      nodo('correo-entra', 'sale')]})
        self.assertEqual(out['nodos'][0]['estado'], 'gris')
        self.assertIsNone(out['nodos'][0]['h24'])
        self.assertIsNone(out['nodos'][1]['h24'])
        self.assertEqual(len(out['nodos']), 2)  # wrong zone dropped
        self.assertNotIn('CANARY', json.dumps(out))

    def test_nothing_publishable_is_none(self):
        for raw in (None, 'CANARY', {'nodos': 'x'}, {'nodos': [nodo('CANARY', 'entra')]}):
            self.assertIsNone(ad.proyectar(raw))

    def test_collector_failure_is_none(self):
        with patch.object(ad.subprocess, 'run', side_effect=ad.subprocess.TimeoutExpired('CANARY', 1)):
            self.assertIsNone(ad.collect_public_aduana(ad.Path(__file__).resolve().parents[2]))
        self.assertIsNone(ad.collect_public_aduana('/nonexistent'))

    def test_web_names_cover_exactly_the_allowlist(self):
        import re
        web = (ad.Path(__file__).resolve().parents[1] / 'web' / 'src' / 'lib' / 'aduana-public.mjs').read_text()
        ids = set(re.findall(r"^\s*'([a-z-]+)': \{ zona:", web, re.M))
        self.assertEqual(ids, set(ad.ZONA_DE))


if __name__ == '__main__':
    unittest.main()
