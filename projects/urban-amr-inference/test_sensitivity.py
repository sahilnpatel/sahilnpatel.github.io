import json
import math
import unittest
from analysis import ROOT, experiment
from sensitivity import simulate, wilson


class SensitivityTests(unittest.TestCase):
    def test_projection_matches_direct_simulation(self):
        cfg = json.loads((ROOT/'study.json').read_text())['design']
        direct = {row['metric']: row for row in experiment(24, cfg)}
        projection = {row['rho']: row for row in simulate(24)}
        for rho, metric in [(0.0, 'single_null'), (0.5, 'power')]:
            a, b = direct[metric], projection[rho]
            p, q = float(a['rate']), b['rate']
            se = math.sqrt(p*(1-p)/a['trials'] + q*(1-q)/b['trials'])
            self.assertLess(abs(p-q), 4*se)

    def test_wilson_boundaries_and_symmetry(self):
        self.assertAlmostEqual(wilson(0, 20)[0], 0)
        self.assertAlmostEqual(wilson(20, 20)[1], 1)
        low, high = wilson(10, 20)
        self.assertAlmostEqual(low, 1-high)
        self.assertAlmostEqual(low, .299298, places=5)
