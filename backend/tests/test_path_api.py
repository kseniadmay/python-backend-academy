import unittest

from fastapi.testclient import TestClient

from backend.app.main import app


class TestPathApi(unittest.TestCase):
    def setUp(self) -> None:
        self.client = TestClient(app)

    def test_path_overview_endpoint(self) -> None:
        """Проверка общего обзора тропы по всем 4 волнам и 49 уникальным юнитам."""
        res = self.client.get('/api/v1/path/overview')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data['ok'])
        self.assertEqual(len(data['echelons']), 4)
        self.assertEqual(data['total_units'], 49)
        self.assertEqual([e['total_units'] for e in data['echelons']], [13, 12, 12, 12])
        all_ids = [n['id'] for e in data['echelons'] for n in e['nodes']]
        self.assertEqual(len(all_ids), 49)
        self.assertEqual(len(set(all_ids)), 49)
        self.assertIn('active_echelon_id', data)

    def test_echelon_1_structure(self) -> None:
        """Проверка структуры Эшелона 1 (Старт): дидактический порядок, главы, узлы и ворота."""
        res = self.client.get('/api/v1/path/echelon/1')
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data['echelon_id'], 1)
        self.assertEqual(data['title'], 'Эшелон 1 · Старт')
        self.assertEqual(len(data['chapters']), 8)

        nodes = data.get('nodes', [])
        self.assertEqual(len(nodes), 13)
        self.assertEqual(
            [n['id'] for n in nodes],
            ['1.1', '1.2', '1.4', '1.7', '7.1', '5.1', '2.2', '2.3', '3.1', '5.5', '7.2', '0.1', '0.2'],
        )

        # Проверка наличия активного узла
        active_nodes = [n for n in nodes if n['status'] == 'active']
        self.assertEqual(len(active_nodes), 1)

        # Проверка рубежных ворот глав
        gates = [n for n in nodes if n['is_gate']]
        self.assertEqual(len(gates), len(data['chapters']))

    def test_echelon_invalid_id(self) -> None:
        """Проверка отклонения невалидного номера эшелона."""
        res = self.client.get('/api/v1/path/echelon/99')
        self.assertEqual(res.status_code, 422)


if __name__ == '__main__':
    unittest.main()
