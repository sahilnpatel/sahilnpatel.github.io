# Antibiotic resistance in densely populated cities

Sahil Patel’s 2023 AP Seminar paper asked two questions: **How serious is antibiotic resistance in densely populated areas, and what can communities do to prevent and manage it?** The accompanying presentation argued for exploring alternative treatments alongside public-health measures. This project follows that argument and adds a computational case study to one of its five policy recommendations: better surveillance.

## The original argument

| Part of the seminar | What the paper and presentation covered |
| --- | --- |
| Why resistance matters | The paper connected difficult-to-treat infections with longer hospital stays, higher costs and mortality. The slides put the loss of effective treatments in the context of medical advances that depend on them. |
| How resistance emerges | The seminar used the peppered moth example from *Urban Evolution* to explain natural selection. The analogy illustrates how an existing trait can become more common under selection. The paper discussed antibiotic overuse, inappropriate prescribing and agricultural use as sources of selection pressure. |
| Why examine cities? | The paper discussed crowding alongside housing quality, sanitation, waste management, ventilation, food and water quality, hospitals and shared public spaces. It used tuberculosis as an example of infection in crowded settings and community MRSA as an example of antibiotic resistance. These examples address different parts of the argument. |
| What responses are possible? | The seminar challenged the idea that simply increasing antibiotic use would solve resistance. It considered two complementary responses: research into alternative treatments and public-health policy. |

### Four treatment approaches in the seminar

| Approach | What the 2023 seminar weighed |
| --- | --- |
| Immunotherapy | Using the immune response to address infection, weighed against cost and the need for further safety and effectiveness studies. |
| Bacteriophages | Their ability to target particular bacteria, alongside limitations involving host range, stability and suitability for clinical use. |
| Probiotics | Possible supportive roles alongside antibiotics, weighed against concerns about carriage of resistance genes. |
| Nanotechnology | Potential for targeted delivery, alongside open questions about delivery, metabolism and toxicity. |

The original conclusion singled out **bacteriophages and nanotechnology** as priorities for further investigation. That ranking represents the seminar’s reading of the literature in 2023. The simulation below evaluates surveillance design and supplies no clinical comparison of these treatments.

### Five public-health recommendations

1. Make information about antibiotic resistance and its effects accessible.
2. Regulate antibiotic use and disposal.
3. Strengthen infection prevention and control programs.
4. Increase surveillance of antibiotic-resistant bacteria.
5. Prepare response plans for resistant outbreaks.

The presentation closed with two limitations: treatment development and trials take time and money, and public policies can help manage resistance while the underlying evolutionary process continues. Its call to action was to pursue both treatment research and prevention.

## Quantitative extension · How much can three cities tell us?

Recommendation 4 raises a practical question. If surveillance aims to identify a relationship across cities, how many independent cities would give the study a reasonable chance of detecting it?

**A correlation of 0.86 looks large. With three independent cities, an absolute correlation at least that large occurs 34.1% of the time under a Gaussian model with zero association.** The project derives that probability, checks its implementation against known distributions, and simulates what a larger surveillance study could detect.

## From the seminar to a testable question

The presentation asked how serious resistance is in dense cities. The paper cited Bruinsma et al. to connect density, antibiotic use and resistance, then recommended stronger surveillance. This project asks how many independent locations that surveillance would need to distinguish a moderate association from noise.

The cited study compared St Johns, Athens and Groningen. Its abstract gives regional antibiotic consumption in defined daily doses per 1,000 residents per day and ranges of correlations with resistance. The reported range was −0.93 to 0.87 for per-resident consumption and 0.86 to 1.00 for consumption per area. The small set of published inputs is transcribed in [study.json](study.json). [Original study, Bruinsma et al. (2003)](https://pubmed.ncbi.nlm.nih.gov/12562707/)

## How sensitive is the result to the assumed effect?

![Power heatmap across seven site counts and four true correlations](power.svg)

At 24 sites a moderate correlation (ρ = 0.5) was detected in 14,549 of 20,000 draws, or 72.75% (95% Monte Carlo interval 72.12–73.36%). A weaker correlation (ρ = 0.2) was detected in only 3,041 of the same 20,000 draws. Even at 96 sites its detection rate was 49.71%. In the zero-effect row, the observed false-positive rate stayed between 4.89% and 5.23% across all seven designs.

[Download all 28 estimates, rejection counts and Wilson intervals](sensitivity.csv). Each site count uses 20,000 independent draws. The four effect sizes share those draws for paired comparisons. That yields 140,000 independent simulation draws and 560,000 scenario evaluations in the sensitivity analysis. Intervals describe Monte Carlo precision conditional on the assumptions.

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
python3 sensitivity.py
~~~

The script regenerates the CSV and prints the three-site benchmark. The checked-in output used Python 3.12 and the seed in the configuration. To explore sensitivity, edit the site counts, outcome count, shared variance fraction or alternative correlation in the design block and rerun. Use positive integer simulation and outcome counts, at least three sites per design, fractions in [0, 1] and a significance level strictly between zero and one.

## Why two simulation implementations?

The original experiment generates each city observation explicitly, which makes it easy to model four correlated outcomes. The sensitivity analysis exploits the geometry of Pearson correlation to explore a larger grid. After centering an exposure vector measured at n sites, its squared length has a chi-square distribution with n−1 degrees of freedom. Independent Gaussian noise has one component along the exposure and n−2 remaining orthogonal components in the centered space.

If L is the exposure length, Z is the parallel noise, Q is the squared orthogonal noise length and s = √(1−ρ²), the resulting sample correlation is

$$r = \frac{\rho L+sZ}{\sqrt{(\rho L+sZ)^2+s^2Q}}.$$

The three random quantities are independent under the model. This representation needs only three random variates per trial regardless of the number of sites. The code checks the projection implementation against the explicit-city simulator at a shared design point. At 24 sites the two independently seeded implementations gave 73.06% and 72.75% power for ρ = 0.5.

## Scope and provenance

This is a methods extension of Patel’s seminar work. Published summary values, analytic calculations and simulated observations have distinct roles. No individual records or city-specific resistance measurements were reconstructed. The results quantify uncertainty in a study design and do not establish whether living in a denser city changes an individual’s risk. The seminar’s treatment and policy recommendations are summarized above. The quantitative extension evaluates only the design of a cross-city comparison. Implementation and documentation were prepared with AI assistance.
