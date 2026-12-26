defineLesson({
  id: 'central-limit',
  label: 'CLT',
  title: 'The power of averages',
  icon: '<path d="M6 28h28M8 28v-4h5v4M13 28V16h5v12M18 28V6h5v22M23 28V15h5v13M28 28v-5h4v5"/>',
  idea: 'Averages of independent values become <b>normal</b>, and their spread is the <b>standard error</b> σ/√n. This is the <b>central limit theorem</b>. To halve the uncertainty you need four times the data.',
  medical:
    'Rare disease studies have few patients, so their estimates swing widely. Hospitals pool data or train together with federated learning to increase n.',
  formula: 'x̄ ≈ N(μ, σ²/n)     SE = σ/√n',
  code: `import numpy as np
rng = np.random.default_rng(0)
x = rng.exponential(12, size=(10_000, 36))   # very skewed
means = x.mean(axis=1)
means.std()                   # close to 12 / 6 = 2`,
  reading: READ_OPENINTRO,
  exercise:
    'Repeat the simulation with a Cauchy distribution. The averages never calm down. Which assumption is violated?',
  quiz: {
    question:
      'A dataset has 5,000 scans from 50 patients. What is the effective sample size for a claim about patients?',
    options: ['Close to 50', '5,000', '2,500'],
    why: 'Scans of one patient look alike, so the second scan tells you little that is new about other patients. For a claim about patients, the 50 patients are what counts. Using 5,000 would make the result look far more certain than it is.',
  },
  sections: [
    [
      'Population and sample',
      `You want to know the mean blood pressure of all adults: the <b>population</b> mean μ. You can only measure some people: the <b>sample</b>. Its mean x̄ is an <b>estimate</b>. Another sample would give another x̄. So x̄ is itself a random variable.`,
      checkQuestion(
        'Two teams measure different samples. Why do their means differ?',
        'The sample mean is itself random',
        ['One team must be wrong', 'The population mean changes'],
        'Each team happens to catch other people, so each gets a slightly different mean. That is normal chance variation, not an error. The population mean itself is one fixed number and does not move.',
      ),
    ],
    [
      'The sampling distribution',
      `Imagine that 1,000 teams each measure 25 people and report their mean. The histogram of those 1,000 means is the <b>sampling distribution</b>. It is narrower than the histogram of single people, because high and low values cancel within each sample.`,
      checkQuestion(
        'Which is narrower?',
        'The histogram of sample means',
        ['The histogram of single people', 'Both are equal'],
        'Inside one sample, high and low values partly cancel, so its mean lands near the centre. Single people have nothing to cancel with and spread much more. That is why the histogram of means is narrower.',
      ),
    ],
    [
      'The standard error',
      `= SE = σ / √n
This is the standard deviation of the sample mean.
> σ = 12, n = 36: SE = 12/6 = 2
> To halve the error you need 4 times as many patients: n = 144 gives SE = 1
Do not confuse SD and SE. SD describes how much <b>patients</b> differ. SE describes how uncertain the <b>mean</b> is.`,
      checkQuestion(
        'σ = 20 and n = 100. What is the standard error?',
        '2',
        ['0.2', '20'],
        'The standard error is σ divided by the square root of n. Here √100 = 10, so SE = 20/10 = 2. Dividing by 100 instead of 10 gives 0.2 and forgets the root. 20 is the spread of single patients.',
      ),
    ],
    [
      'The central limit theorem',
      `Take the mean of many independent values with finite variance. Its distribution approaches a <b>normal</b> curve, whatever the original distribution looks like.
= x̄ ≈ N( μ, σ²/n )
Even waiting times with a long tail give bell-shaped means when n is large. This is why the normal curve is everywhere in statistics.`,
      checkQuestion(
        'Which data can the central limit theorem handle?',
        'Skewed data too, if n is large',
        ['Only normal data', 'Only yes/no data'],
        'The theorem is about the mean, not about the single values. When many independent values are averaged, the mean becomes nearly normal even if the data have a long tail. The variance must be finite, and n must be large enough.',
      ),
    ],
    [
      'The law of large numbers',
      `As n grows, x̄ gets closer and closer to μ. This justifies training on samples: the average loss over a large dataset is near the expected loss. A <b>mini-batch</b> gradient is a sample mean too, and its noise shrinks like 1/√(batch size).`,
      checkQuestion(
        'What happens to x̄ when n grows?',
        'It gets closer to μ',
        ['It gets larger', 'It becomes exactly normal at n = 10'],
        'This is the law of large numbers: with more data, chance errors cancel better, so the average settles near μ. It does not drift upwards. There is also no fixed sample size at which the mean becomes exactly normal.',
      ),
    ],
    [
      'When it fails',
      `- Measurements from the same patient are not independent. 100 scans of 5 people are closer to n = 5 than to n = 100.
- A larger sample does not repair a <b>biased</b> sample. Asking a million gym members does not tell you the fitness of the country.`,
      checkQuestion(
        'A survey in a gym has a million answers. What does the size repair?',
        'Not the bias',
        ['The bias', 'Everything'],
        'More answers only reduce chance variation. People in a gym are fitter than the average person, and a million of them share this same shift. The result is very exact, but it describes gym members, not the country.',
      ),
    ],
  ],
  problems: [
    () => {
      const r = pick([4, 5, 6, 8, 10]),
        s = r * randInt(1, 4);
      return numberProblem(
        `σ = ${s}, n = ${r * r}. What is the standard error of the mean?`,
        s / r,
        `Divide the spread of single patients by √n. The root of ${r * r} is ${r}, so SE = ${s}/${r} = ${fmt(s / r)}. Dividing by n = ${r * r} itself is a common mistake, because it forgets the square root.`,
        [s / (r * r), s * r, s],
      );
    },
    () => {
      const k = pick([2, 3, 5]);
      return numberProblem(
        `You want the standard error to be ${k} times smaller. How many times more patients do you need?`,
        k * k,
        `The standard error is σ/√n, so it falls only with the square root of n. To make √n ${k} times larger, n must become ${k}² = ${k * k} times larger. With just ${k} times more patients, the error gets smaller only by a factor of √${k} ≈ ${fmt(Math.sqrt(k))}.`,
        [k, 2 * k, k ** 3],
      );
    },
    () => {
      const s = pick([10, 15, 20]),
        t = pick([1, 2, 5]);
      return numberProblem(
        `σ = ${s}. How many patients do you need for a standard error of ${t}?`,
        (s / t) ** 2,
        `Turn SE = σ/√n around: √n = σ/SE = ${s}/${t} = ${fmt(s / t)}. Then square to get n itself: ${fmt(s / t)}² = ${fmt((s / t) ** 2)} patients. Stopping at ${fmt(s / t)} is a typical mistake, because that is √n.`,
        [s / t, s * t, s * s],
        2,
      );
    },
  ],
});
