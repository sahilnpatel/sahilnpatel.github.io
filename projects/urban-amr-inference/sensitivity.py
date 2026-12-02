"""Estimate Pearson test power using the Gaussian projection representation."""
import csv
import math
import random
from xml.etree import ElementTree as ET

from analysis import ROOT, critical_r

SITES = (3, 6, 12, 24, 36, 48, 96)
EFFECTS = (0.0, 0.2, 0.5, 0.8)
TRIALS = 20_000
SEED = 35481


def wilson(hits, trials):
    p = hits / trials
    z = 1.959963984540054
    scale = 1 + z*z/trials
    center = (p + z*z/(2*trials)) / scale
    half = z * math.sqrt(p*(1-p)/trials + z*z/(4*trials**2)) / scale
    return max(0, center-half), min(1, center+half)


def simulate(n, trials=TRIALS):
    rng = random.Random(SEED + n)
    threshold = critical_r(n, 0.05)
    hits = [0] * len(EFFECTS)
    for _ in range(trials):
        # After centering there are n-1 dimensions. Project noise onto
        # the exposure direction and its n-2 dimensional complement.
        length = math.sqrt(rng.gammavariate((n-1)/2, 2))
        parallel_noise = rng.gauss(0, 1)
        orthogonal_length = math.sqrt(rng.gammavariate((n-2)/2, 2))
        for idx, rho in enumerate(EFFECTS):
            sigma = math.sqrt(1-rho*rho)
            parallel = rho*length + sigma*parallel_noise
            r = parallel / math.hypot(parallel, sigma*orthogonal_length)
            hits[idx] += abs(r) >= threshold
    for rho, k in zip(EFFECTS, hits):
        low, high = wilson(k, trials)
        yield dict(sites=n, rho=rho, hits=k, trials=trials, rate=k/trials,
                   low95=round(low, 6), high95=round(high, 6))


def draw(rows):
    svg = ET.Element('svg', xmlns='http://www.w3.org/2000/svg', viewBox='0 0 760 365',
                     role='img', attrib={'aria-labelledby': 'title desc'})
    ET.SubElement(svg, 'title', id='title').text = 'Detection probability by site count and true correlation'
    ET.SubElement(svg, 'desc', id='desc').text = 'Each cell shows a two-sided rejection rate. Exact values and intervals are in sensitivity.csv.'
    def label(x, y, value, size=17, color='#18364a', anchor='middle'):
        ET.SubElement(svg, 'text', x=str(x), y=str(y), fill=color,
                      attrib={'font-family': 'Arial, sans-serif', 'font-size': str(size),
                              'text-anchor': anchor}).text = value
    ET.SubElement(svg, 'rect', width='760', height='365', fill='white')
    label(20, 37, 'How often does the study detect an association?', 25, anchor='start')
    label(20, 63, '20,000 draws per cell   ·   Two-sided 5% test   ·   Independent Gaussian sites', 16, anchor='start')
    label(19, 100, 'True ρ', anchor='start')
    for i, n in enumerate(SITES):
        label(134+93*i, 100, str(n))
    for row in rows:
        x = 90 + 93*SITES.index(row['sites'])
        y = 114 + 50*EFFECTS.index(row['rho'])
        p = row['rate']
        color = '#%02x%02x%02x' % tuple(round(a+(b-a)*p) for a,b in zip((232,243,245),(12,76,96)))
        ET.SubElement(svg, 'rect', x=str(x), y=str(y), width='88', height='44', rx='4', fill=color)
        label(x+44, y+28, f'{100*p:.1f}%', color='white' if p>.55 else '#102e3b')
    for i, rho in enumerate(EFFECTS):
        label(43, 142+50*i, f'{rho:.1f}')
    label(417, 345, 'Independent study sites', 17)
    ET.ElementTree(svg).write(ROOT/'power.svg', encoding='utf-8', xml_declaration=True)


if __name__ == '__main__':
    rows = [row for n in SITES for row in simulate(n)]
    with (ROOT/'sensitivity.csv').open('w', newline='') as stream:
        writer = csv.DictWriter(stream, rows[0].keys(), lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
    draw(rows)
