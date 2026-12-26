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
    why: 'Each test has its own 5% chance of a false alarm, and with 6 tests these chances build up, to as much as about 26% if the tests were independent. Start with one ANOVA for all groups, or use a stricter level for each test.',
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
        'The t distribution is wider only because s is a shaky estimate of the true SD. With more patients, s becomes reliable, so the extra width disappears. The tails get lighter, not heavier.',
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
        'The standard error contains 1/√n. Four times more patients make it half as large, because √4 = 2. The difference on top stays the same, so t = difference/SE doubles. It would be 4 times larger only without the root.',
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
        'Both eyes belong to the same person and share age, genes and habits. So look at the difference between the eyes within each patient, and test these differences. An independent test would treat the eyes as different people and lose this advantage.',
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
        'Twelve values are too few for the mean to become normal when the data are so skewed. Rank and permutation tests do not need the normal shape. Deleting high costs is not honest, because they are real patients.',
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
        'ANOVA asks one question: could all means be equal? A large F says no, so at least one differs. It does not tell which one or in which direction. For that you need corrected pairwise tests afterwards.',
      ),
    ],
    [
      'Effect size',
      `= Cohen's d = (x̄₁ − x̄₂)/s
It tells the difference in SDs and does not depend on n. Roughly 0.2 is small, 0.5 medium, 0.8 large. But what counts in the clinic is whether patients notice it (the minimal important difference).`,
      checkQuestion(
        'Difference 5, SD 10. What is d?',
        '0.5',
        ['2', '5'],
        "Cohen's d measures the difference in units of the standard deviation: 5/10 = 0.5. So the group means lie half an SD apart, a medium effect. Turning the fraction around gives 2, which answers a different question.",
      ),
    ],
  ],
  problems: [
    () => {
      const d = randInt(2, 9),
        se = pick([1, 2, 2.5, 4]);
      return numberProblem(
        `Difference ${d}, standard error ${se}. What is t?`,
        d / se,
        `t tells how many standard errors the difference is wide: ${d}/${se} = ${fmt(d / se)}. ${d / se > 2 ? 'With large groups, a value above about 2 is rarely due to chance alone.' : 'A value of about 2 or less is often possible by chance alone.'} Multiplying would make noisy results look strong.`,
        [d * se, d - se],
      );
    },
    () => {
      const s = randInt(2, 8),
        n = pick([4, 9, 16, 25]);
      return numberProblem(
        `The differences of ${n} pairs have s = ${s}. What is the SE of the mean difference?`,
        s / Math.sqrt(n),
        `The standard error of a mean is s divided by the root of the number of pairs. √${n} = ${Math.sqrt(n)}, so SE = ${s}/${Math.sqrt(n)} = ${fmt(s / Math.sqrt(n))}. The ${s} itself describes single patients, not the mean.`,
        [s / n, s, (s * s) / n],
      );
    },
    () => {
      const g = randInt(3, 6);
      return numberProblem(
        `${g} groups. How many pairwise comparisons are there?`,
        (g * (g - 1)) / 2,
        `Each of the ${g} groups can be compared with ${g - 1} others, which gives ${g}·${g - 1} = ${g * (g - 1)}. Every pair is now counted twice, as A with B and as B with A. So divide by 2: ${(g * (g - 1)) / 2}.`,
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
        a === 'Paired t-test'
          ? 'The same 20 people are measured twice, so each one is their own control. Test the differences within each person. An independent test would mix these changes with the large differences between people.'
          : a === 'ANOVA'
            ? 'There are 5 groups, and a t-test compares only two means. ANOVA checks all groups in one test. Many single t-tests would collect false alarms.'
            : 'There are two groups with different people in them, so nothing can be paired. The Welch test compares two independent means and also allows different variances. ANOVA is meant for more than two groups.',
      );
    },
  ],
});
