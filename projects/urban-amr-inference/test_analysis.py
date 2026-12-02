import json
import math
import unittest

from analysis import ROOT, critical_r, experiment, null_tail


class AuditTests(unittest.TestCase):
    def test_three_site_arcsine_law(self):
        self.assertAlmostEqual(null_tail(3, .86), 2 * math.acos(.86) / math.pi)

    def test_four_site_uniform_law(self):
        self.assertAlmostEqual(null_tail(4, -.7), .3)

    def test_critical_value_against_t_table(self):
        # n=12 implies 10 df, two-sided t(.975) = 2.228139.
        t = 2.228139
        self.assertAlmostEqual(critical_r(12, .05), t / math.sqrt(10 + t*t), places=6)

    def test_endpoints_and_invalid_inputs(self):
        for n in (3, 6, 48):
            self.assertAlmostEqual(null_tail(n, 0), 1)
            self.assertAlmostEqual(null_tail(n, 1), 0)
        with self.assertRaises(ValueError):
            null_tail(2, .5)

    def test_calibration_and_nested_events(self):
        cfg = json.loads((ROOT / 'study.json').read_text())['design']
        rows = {r['metric']: float(r['rate']) for r in experiment(6, cfg)}
        self.assertLess(abs(rows['single_null'] - .05), .015)
        self.assertLessEqual(rows['bonferroni_any_null'], rows['any_null'])
        self.assertLessEqual(rows['single_null'], rows['any_null'])
