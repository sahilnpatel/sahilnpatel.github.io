"""Small-site inference audit. Python 3.10+, standard library only."""
import csv
import json
import math
import random
from pathlib import Path
from statistics import correlation

ROOT = Path(__file__).resolve().parent


def cos_integral(power, angle):
    """Integral of cos(x)**power from zero to angle by reduction."""
    result = math.sin(angle) if power % 2 else angle
    for k in range(2 + power % 2, power + 1, 2):
        result = (math.sin(angle) * math.cos(angle) ** (k - 1)
                  + (k - 1) * result) / k
    return result


def null_tail(n, r):
    """Two-sided Pearson tail probability for iid Gaussian pairs."""
    if n < 3 or not 0 <= abs(r) <= 1:
        raise ValueError("Require at least three sites and |r| <= 1")
    power = n - 3
    mass = cos_integral(power, math.asin(abs(r)))
    return max(0.0, 1.0 - mass / cos_integral(power, math.pi / 2))


def critical_r(n, alpha):
    lo, hi = 0.0, 1.0
    for _ in range(52):
        mid = (lo + hi) / 2
        if null_tail(n, mid) > alpha:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


def experiment(n, cfg):
    """Use shared draws for paired comparisons across testing rules."""
    rng = random.Random(cfg['seed'] + n)
    normal = rng.normalvariate
    m = cfg['endpoints']
    share = math.sqrt(cfg['shared_noise_fraction'])
    unique = math.sqrt(1 - cfg['shared_noise_fraction'])
    rho = cfg['alternative_rho']
    single = critical_r(n, cfg['alpha'])
    adjusted = critical_r(n, cfg['alpha'] / m)
    counts = dict.fromkeys(['single_null', 'any_null', 'bonferroni_any_null', 'power'], 0)
    for _ in range(cfg['replicates']):
        x = [normal(0, 1) for _ in range(n)]
        common = [normal(0, 1) for _ in range(n)]
        correlations = []
        for j in range(m):
            y = [share * z + unique * normal(0, 1) for z in common]
            correlations.append(abs(correlation(x, y)))
            if j == 0:
                alternative = [rho*a + math.sqrt(1-rho**2)*b for a, b in zip(x, y)]
                counts['power'] += abs(correlation(x, alternative)) >= single
        counts['single_null'] += correlations[0] >= single
        counts['any_null'] += max(correlations) >= single
        counts['bonferroni_any_null'] += max(correlations) >= adjusted
    for metric, hits in counts.items():
        rate = hits / cfg['replicates']
        se = math.sqrt(rate * (1-rate) / cfg['replicates'])
        yield dict(sites=n, metric=metric, hits=hits, trials=cfg['replicates'],
                   rate=f'{rate:.4f}', mc_se=f'{se:.5f}', critical_abs_r=f'{adjusted if metric == "bonferroni_any_null" else single:.6f}')


def main():
    study = json.loads((ROOT / 'study.json').read_text())
    cfg = study['design']
    rows = [row for n in cfg['sites'] for row in experiment(n, cfg)]
    with (ROOT / 'results.csv').open('w', newline='') as out:
        writer = csv.DictWriter(out, fieldnames=rows[0], lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    n = study['sites']
    lower, upper = study['reported_correlation_ranges']['per_area']
    print(f'At {n} sites, P(|r| >= {lower}) = {null_tail(n, lower):.4f}')
    print(f'Rounded upper endpoint {upper:.2f}: exact observed r unavailable.')
    print(f'5% critical |r| = {critical_r(n, cfg["alpha"]):.6f}')


if __name__ == '__main__':
    main()
