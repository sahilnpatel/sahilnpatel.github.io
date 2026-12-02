# How much can three cities tell us about antibiotic resistance?

A reproducible statistical audit of a study behind Sahil Patel’s 2023 AP Seminar paper and presentation on antibiotic resistance in densely populated cities.

**A correlation of 0.86 looks large. With three independent cities, an absolute correlation at least that large occurs 34.1% of the time under a Gaussian model with zero association.** The project derives that probability, checks its implementation against known distributions, and simulates what a larger surveillance study could detect.

## From the seminar to a testable question

The presentation asked how serious resistance is in dense cities. The paper cited Bruinsma et al. to connect density, antibiotic use and resistance, then recommended stronger surveillance. This project asks how many independent locations that surveillance would need to distinguish a moderate association from noise.

The cited study compared St Johns, Athens and Groningen. Its abstract gives regional antibiotic consumption in defined daily doses per 1,000 residents per day and ranges of correlations with resistance. The reported range was −0.93 to 0.87 for per-resident consumption and 0.86 to 1.00 for consumption per area. The small set of published inputs is transcribed in [study.json](study.json). [Original study, Bruinsma et al. (2003)](https://pubmed.ncbi.nlm.nih.gov/12562707/)

## What changes with more sites?

Each row summarizes 5,000 simulated studies. Power is the probability of detecting a prespecified association when the true site-level correlation is 0.5. The last two columns give the probability of at least one false positive across four correlated outcomes when all four associations are zero.

| Independent sites | Power for one outcome | Any false positive | Any false positive after Bonferroni correction |
| ---: | ---: | ---: | ---: |
| 3 | 6.4% | 18.4% | 4.8% |
| 6 | 17.2% | 16.9% | 5.0% |
| 12 | 41.0% | 16.7% | 4.6% |
| 24 | 73.1% | 15.9% | 4.5% |
| 48 | 96.0% | 14.6% | 4.2% |

For this design, moving from 12 to 24 independent sites increased power by about 32 percentage points. Sampling additional residents within the original three cities could improve estimates for each city, but the between-city comparison would still have three observations. The simulation uses continuous standardized outcomes and hypothetical design parameters. Applying these numbers to a real surveillance network would require site-level variance estimates, sampling denominators and information about spatial dependence.

## Statistical method

1. **Analytic benchmark.** Under independent Gaussian sampling with zero correlation, Pearson’s sample correlation has density proportional to $(1-r^2)^{(n-4)/2}$. Substituting $r=\sin(\theta)$ reduces the tail integral to powers of cosine. At three sites the two-sided tail is $2\arccos(|r|)/\pi$. A two-sided 5% test therefore requires an absolute correlation of approximately 0.9969. The upper endpoint printed as 1.00 in the abstract is rounded. Its exact tail probability cannot be recovered from that summary. [Distribution reference](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.pearsonr.html)
2. **Monte Carlo design.** Each site receives independent standard normal draws for exposure, a common outcome component and four endpoint-specific errors. Each null outcome combines equal proportions of common and unique variance, giving a pairwise outcome correlation of 0.5. For the power experiment, the first outcome is transformed to have population correlation 0.5 with exposure. The choice of four outcomes is illustrative.
3. **Multiple testing.** Compare the maximum absolute correlation across four null outcomes with either the single-test critical value or the Bonferroni threshold at 0.05/4. The code obtains thresholds by inverting the exact null tail. [results.csv](results.csv) includes rejection counts, denominators, thresholds and Monte Carlo standard errors. These standard errors quantify simulation noise.
4. **Identification.** Per-area consumption combines per-resident use and density after unit conversion. A closer association with that composite leaves the independent contribution of density unresolved. Even a regression on both predictors plus an intercept would use all three site-level degrees of freedom. Household crowding, recruitment differences and city-level prescribing practices would require separate measurements.

## Reproduce

From this project directory, using Python 3.10 or newer and its standard library:

~~~sh
python3 -m unittest -v
python3 analysis.py
~~~

The script regenerates the CSV and prints the three-site benchmark. The checked-in output used Python 3.12 and the seed in the configuration. To explore sensitivity, edit the site counts, outcome count, shared variance fraction or alternative correlation in the design block and rerun. Use positive integer simulation and outcome counts, at least three sites per design, fractions in [0, 1] and a significance level strictly between zero and one.

## Scope and provenance

This is a methods extension of Patel’s seminar work. Published summary values, analytic calculations and simulated observations have distinct roles. No individual records or city-specific resistance measurements were reconstructed. The results quantify uncertainty in a study design and do not establish whether living in a denser city changes an individual’s risk. The original policy and treatment recommendations were outside this analysis. Implementation and documentation were prepared with AI assistance.
