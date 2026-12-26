defineLesson({
  id: 't-tests',
  label: 't-tests, ANOVA',
  title: 'Compare means the right way',
  icon: '<path d="M4 28c6 0 6-18 10-18s4 18 10 18"/><path d="M16 28c6 0 6-18 10-18s4 18 10 18"/>',
  idea: 'A <b>t-test</b> compares two means, measured in standard errors. Use the <b>paired</b> version for before and after, and <b>ANOVA</b> for more than two groups.',
  medical:
    'Blood pressure before and after a drug in the same patients calls for a paired test: each patient is their own control.',
  formula: 't = (x̄₁ − x̄₂)/√(s₁²/n₁ + s₂²/n₂)',
  code: `from scipy import stats
before = [150, 142, 160, 155]; after = [144, 139, 151, 150]
print(stats.ttest_rel(before, after))    # paired
print(stats.ttest_ind(before, after, equal_var=False))`,
  reading: READ_OPENINTRO,
  exercise: 'Run both tests of the code above and explain why the p-values differ.',
  quiz: {
    question: 'You compare 4 drugs with all 6 pairwise t-tests at 5%. What is the problem?',
    options: ['The chance of a false alarm is far above 5%', 't-tests need equal groups', 'Nothing'],
    why: 'Start with ANOVA or correct for multiple tests.',
  },
  sections: [
    [
      'Why t and not z?',
      `The true SD is unknown, so you use s from the sample. For small samples s itself is shaky, and extreme ratios are more common. The t distribution has heavier tails for this reason. Its shape depends on the degrees of freedom, n − 1 for one sample.
> 95% limits: 2.78 for 4 degrees of freedom, 2.09 for 19, 1.96 for ∞`,
      checkQuestion(
        'What happens to the t distribution when n grows?',
        'It approaches the normal curve',
        ['Its tails get heavier', 'It becomes flat'],
        's becomes a reliable estimate of σ.',
      ),
    ],
    [
      'Two independent groups',
      `= t = (x̄₁ − x̄₂)/√(s₁²/n₁ + s₂²/n₂)
> Means 128 and 120, SD 10 in both, 25 patients each
> SE = √(100/25 + 100/25) = 2.83
> t = 8/2.83 = 2.83, so p < 0.01
This is Welch's version, which allows different variances. Use it by default.`,
      checkQuestion(
        'Same means and SDs, but 4 times as many patients. What happens to t?',
        'It doubles',
        ['It stays the same', 'It is 4 times larger'],
        'The SE halves.',
      ),
    ],
    [
      'Paired data',
      `The same patients before and after: compute the difference for each one, then test whether its mean is 0.
> Differences 6, 3, 9, 5: mean 5.75, s = 2.5
> SE = 2.5/√4 = 1.25, t = 4.6
The large differences between patients drop out, so a paired test sees much smaller effects.`,
      checkQuestion(
        'Left eye treated, right eye not, in each patient. Which test?',
        'Paired',
        ['Two independent groups', 'ANOVA with 2 groups per eye'],
        'Both eyes belong to the same person.',
      ),
    ],
    [
      'Conditions',
      `- Independent patients
- Means roughly normal: fine for large n, check plots for small n
- No extreme outliers
If this fails, use a rank test (Mann-Whitney, Wilcoxon) or a permutation test. They work with order or shuffling and not with the values themselves.`,
      checkQuestion(
        '12 patients, very skewed costs. What is a good choice?',
        'A permutation or rank test',
        ['A z-test', 'A t-test after deleting high values'],
        'The sample is too small for the central limit theorem.',
      ),
    ],
    [
      'ANOVA',
      `More than two groups: compare the spread between the group means with the spread inside the groups.
= F = (variance between)/(variance within)
F near 1: no sign of a difference. A large F: at least one mean differs. Then look which one, with corrected pairwise tests.`,
      checkQuestion(
        'F is significant. What do you know?',
        'At least one group mean differs',
        ['All means differ', 'Which group is best'],
        'ANOVA does not say where the difference is.',
      ),
    ],
    [
      'Effect size',
      `= Cohen's d = (x̄₁ − x̄₂)/s
It tells the difference in SDs and does not depend on n. Roughly 0.2 is small, 0.5 medium, 0.8 large. But what counts in the clinic is whether patients notice it (the minimal important difference).`,
      checkQuestion('Difference 5, SD 10. What is d?', '0.5', ['2', '5'], '5/10.'),
    ],
  ],
  problems: [
    () => {
      const d = randInt(2, 9),
        se = pick([1, 2, 2.5, 4]);
      return numberProblem(`Difference ${d}, standard error ${se}. What is t?`, d / se, `${d}/${se}.`, [
        d * se,
        d - se,
      ]);
    },
    () => {
      const s = randInt(2, 8),
        n = pick([4, 9, 16, 25]);
      return numberProblem(
        `The differences of ${n} pairs have s = ${s}. What is the SE of the mean difference?`,
        s / Math.sqrt(n),
        `${s}/√${n}.`,
        [s / n, s, (s * s) / n],
      );
    },
    () => {
      const g = randInt(3, 6);
      return numberProblem(
        `${g} groups. How many pairwise comparisons are there?`,
        (g * (g - 1)) / 2,
        `${g}·${g - 1}/2.`,
        [g * (g - 1), g],
      );
    },
    () => {
      const [q, a, w] = pick([
        ['The same 20 patients before and after a diet', 'Paired t-test', ['ANOVA', 'Welch t-test']],
        ['Blood pressure in 40 treated and 40 other patients', 'Welch t-test', ['Paired t-test', 'ANOVA']],
        ['Pain in 5 different therapy groups', 'ANOVA', ['Paired t-test', 'Welch t-test']],
      ]);
      return textProblem(
        `${q}. Which test?`,
        a,
        w,
        'Count the groups and ask whether the same people appear twice.',
      );
    },
  ],
});
