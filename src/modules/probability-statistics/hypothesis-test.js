defineLesson({
  id: 'hypothesis-test',
  label: 'p-values',
  title: 'Is it just luck?',
  icon: '<path d="M6 10h20l-5-5M34 24H14l5 5"/>',
  idea: 'A <b>p-value</b> says how often pure chance would give a result at least as extreme as yours. The <b>permutation test</b> shows this directly by shuffling the labels. A small p is evidence against "no effect". It is neither the size of the effect nor the probability that you are wrong.',
  medical:
    'Drug trials fix one primary outcome and the analysis plan before they start. Otherwise somebody could test 20 outcomes and report the lucky one.',
  formula: 'p = P( |T| ≥ |t observed|  given H₀ )     power = 1 − β',
  code: `import numpy as np
rng = np.random.default_rng(0)
obs = drug.mean() - placebo.mean()
both = np.r_[drug, placebo]; n = len(drug)
null = []
for _ in range(5000):
    s = rng.permutation(both)
    null.append(s[:n].mean() - s[n:].mean())
p = np.mean(np.abs(null) >= abs(obs))`,
  reading: READ_OPENINTRO,
  exercise:
    'Simulate 1,000 studies without any effect and compute p for each. Plot the p-values. What shape do you get, and why?',
  quiz: {
    question: 'A study with 8 patients per group reports p = 0.20. What should you conclude?',
    options: [
      'The study cannot tell; it may be too small to see a real effect',
      'The drug does not work',
      'The drug works with 80% probability',
    ],
    why: 'With only 8 patients per group, chance differences are large, so even a useful drug could give p = 0.20. A high p-value is not proof that nothing happens. The confidence interval shows which effects are still possible.',
  },
  sections: [
    [
      'Could it be luck?',
      `Patients on a new drug recover 2 days faster on average. Is that the drug, or just chance in who landed in which group? A <b>hypothesis test</b> measures how surprising the data would be if only chance were at work.`,
      checkQuestion(
        'What does a hypothesis test measure?',
        'How surprising the data are if only chance is at work',
        ['How large the effect is', 'How good the drug is'],
        'The test asks: if the drug did nothing, how often would we see data like these? A rare result speaks against pure chance. How large or useful the effect is needs other numbers, like the difference itself and its interval.',
      ),
    ],
    [
      'The steps',
      `- State the <b>null hypothesis</b> H₀: no difference.
- Choose a <b>test statistic</b>, like the difference in means.
- Find its distribution under H₀.
- The <b>p-value</b> is the probability, under H₀, of a result at least as extreme as yours.
- If p is below a level α set in advance, often 0.05, reject H₀.`,
      checkQuestion(
        'What is H₀ usually?',
        'No difference',
        ['A large difference', 'What you hope to show'],
        'H₀ is the boring explanation: no effect, only chance. You start from it and check whether the data are too surprising for it. What you hope to show is the alternative, and the test only supports it by rejecting H₀.',
      ),
    ],
    [
      'A test without formulas',
      `If the drug does nothing, the group labels are meaningless. So shuffle the labels, compute the difference again and repeat many times. The share of shuffles with a difference at least as large as yours is the p-value. This is the <b>permutation test</b>.`,
      checkQuestion(
        'Why may you shuffle the labels in a permutation test?',
        'If the drug does nothing, labels mean nothing',
        ['Labels are always wrong', 'It makes groups larger'],
        'Without any effect, a patient would have the same result in either group, so the label is just a name. Every new assignment of labels is then as plausible as the real one. Shuffling shows how large the differences get by pure chance.',
      ),
    ],
    [
      'The t-test',
      `= t = ( x̄₁ − x̄₂ ) / SE(difference)
It counts how many standard errors apart the means are. For large samples, |t| > 1.96 corresponds to p < 0.05.
> Difference 3, SE 1.2: t = 2.5, so p ≈ 0.01`,
      checkQuestion(
        'A difference of 6 has SE 2. What is t?',
        '3',
        ['12', '4'],
        't counts how many standard errors fit into the difference: 6/2 = 3. That is more than 1.96, so chance alone would rarely give it. Multiplying to 12 would make a shaky result look stronger, which makes no sense.',
      ),
    ],
    [
      'What p is not',
      `- p is <b>not</b> the probability that H₀ is true.
- p > 0.05 does <b>not</b> prove "no effect". The study may be too small.
- A tiny p does not mean a large or important effect. With a million patients, a useless difference becomes significant.
Always report the effect size and its confidence interval too.`,
      checkQuestion(
        'p = 0.30. What may you say?',
        'The data are compatible with no effect',
        ['There is no effect', 'H₀ is true with 30%'],
        'A result at least this extreme would appear in 30% of studies even without any effect, so it is not surprising. That does not prove there is no effect, since the study may be too small. And p never gives the probability of H₀.',
      ),
    ],
    [
      'Errors and power',
      `- <b>Type I error</b>: you claim an effect that does not exist. Its rate is α.
- <b>Type II error</b>: you miss a real effect. Its rate is β.
- <b>Power</b> = 1 − β. Studies are usually planned for 80% or more.
Power grows with sample size and with effect size. Compute it before collecting data.`,
      checkQuestion(
        'Power is 80%. What is the chance to miss a real effect of the planned size?',
        '20%',
        ['5%', '80%'],
        'Power is the chance to find an effect that is really there. If you find it in 80% of studies, you miss it in the other 100% − 80% = 20%. The 5% is the usual rate of false alarms when there is no effect.',
      ),
    ],
    [
      'Many tests, many false alarms',
      `Test 20 useless genes at α = 0.05 and you expect one "discovery". The chance of at least one is 1 − 0.95²⁰ ≈ 64%.
- <b>Bonferroni</b>: use α divided by the number of tests.
- <b>Benjamini-Hochberg</b>: controls the share of false discoveries, common in genomics.
Trying 20 models on one test set is the same problem.`,
      checkQuestion(
        'You run 100 useless tests at α = 0.05. How many "discoveries" do you expect?',
        '5',
        ['0', '95'],
        'Each useless test still has a 5% chance to look significant by luck. With 100 tests that makes 100·0.05 = 5 false alarms on average. This is why results from many tests need a stricter level.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'p = 0.03. Which statement is correct?',
        'If there were no effect, a result this extreme would occur about 3% of the time',
        [
          'The probability that there is no effect is 3%',
          'The effect is large',
          'The result will be repeated 97% of the time',
        ],
        'A p-value is computed as if there were no effect, and it says how rare such an extreme result would then be: about 3%. So it cannot also be the probability that there is no effect. It says nothing about the size either.',
      ),
    () => {
      const d = randInt(1, 6),
        s = pick([0.5, 1, 2]);
      return textProblem(
        `Difference in means ${d}, standard error ${s}, large samples. Is it significant at α = 0.05?`,
        d / s > 1.96 ? 'Yes' : 'No',
        [d / s > 1.96 ? 'No' : 'Yes', 'You need the p-value of another study'],
        `Divide the difference by its standard error: t = ${d}/${s} = ${fmt(d / s)}. For large samples the limit is 1.96. ${d / s > 1.96 ? 'The value is above it, so pure chance would rarely give such a difference.' : 'The value is below it, so chance alone could easily give such a difference. That does not prove there is no effect.'}`,
      );
    },
    () => {
      const m = pick([5, 10, 20, 50]);
      return numberProblem(
        `You run ${m} tests and use Bonferroni with α = 0.05. Which level do you use for each test?`,
        0.05 / m,
        `Bonferroni shares the allowed error among all tests: 0.05/${m} = ${fmt(0.05 / m, 4)} for each one. Then the chance of any false alarm in the whole family stays at 5% or less. Using 0.05 each time would let it grow.`,
        [0.05, 0.05 * m > 1 ? 1 : 0.05 * m, 1 / m],
        4,
      );
    },
    () => {
      const m = pick([5, 10, 14]);
      return numberProblem(
        `${m} independent tests of useless drugs at α = 0.05. What is the chance of at least one false positive?`,
        1 - 0.95 ** m,
        `One test avoids a false alarm with probability 0.95. All ${m} avoid it with 0.95<sup>${m}</sup> = ${fmt(0.95 ** m)}. The rest is the chance of at least one: 1 − ${fmt(0.95 ** m)} = ${fmt(1 - 0.95 ** m)}. Simply adding ${m}·0.05 = ${fmt(0.05 * m)} counts overlaps twice.`,
        [0.05, 0.05 * m, 0.95 ** m],
      );
    },
  ],
});
