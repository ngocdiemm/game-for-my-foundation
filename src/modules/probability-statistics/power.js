defineLesson({
  id: 'power',
  label: 'Power',
  title: 'How many patients do you need?',
  icon: '<path d="M22 4 10 20h9l-2 12 13-17h-9Z"/>',
  idea: '<b>Power</b> is the chance to find an effect that is really there. It grows with sample size and effect size, and falls with noise. Plan it before the study.',
  medical:
    'A trial that is too small exposes patients to risk and still answers nothing. Ethics boards ask for a sample size calculation.',
  formula: 'n per group ≈ 16·(σ/Δ)²     (80% power, α = 0.05)',
  code: `from statsmodels.stats.power import TTestIndPower
print(TTestIndPower().solve_power(effect_size=0.5, power=0.8))   # 64`,
  reading: READ_OPENINTRO,
  exercise:
    'Simulate 1,000 trials with 20 patients per group and an effect of 0.5 SD. How often is p < 0.05?',
  quiz: {
    question: 'A field runs many tiny studies and publishes only significant ones. What happens?',
    options: ['Published effects are too large', 'Published effects are too small', 'Nothing'],
    why: 'With low power only exaggerated estimates reach significance. This is the winner’s curse.',
  },
  sections: [
    [
      'Four outcomes',
      `- Real effect, significant: power (1 − β)
- Real effect, missed: type II error (β)
- No effect, significant: type I error (α)
- No effect, not significant: right
α is chosen by you. β follows from the size of the study.`,
      checkQuestion('Power 90%. How large is β?', '10%', ['5%', '90%'], 'β = 1 − power.'),
    ],
    [
      'What raises power?',
      `- More patients: SE falls like 1/√n
- A larger effect Δ
- Less noise σ: better measurements, paired designs
- A larger α, at the price of more false alarms`,
      checkQuestion(
        'Which change raises power without more patients?',
        'A more precise measurement',
        ['A smaller α', 'More outcomes'],
        'Less noise makes the signal clearer.',
      ),
    ],
    [
      'A rule of thumb',
      `For two groups, 80% power and α = 0.05:
= n per group ≈ 16·(σ/Δ)²
> σ = 12 mmHg, Δ = 6 mmHg: 16·4 = 64 per group
> Half the effect needs 4 times as many: 256 per group`,
      checkQuestion('σ = 10, Δ = 10. How many patients per group?', '16', ['100', '160'], '16·1².'),
      graphFigure({
        label: 'Power against patients per group for an effect of half an SD',
        x: [0, 150],
        y: [0, 1],
        curves: [[() => 0.8, 'var(--blue-mid)', '8 7'], [(n) => normalCdf(0.5 * Math.sqrt(n / 2) - 1.96)]],
        points: [[63, 0.8, '64 patients']],
      }),
    ],
    [
      'Which effect to plan for?',
      `Take the smallest effect that would matter to patients, not the one you hope for. Pilot studies overestimate effects, because we notice the lucky ones. Add patients for dropouts:
> Needed 100, dropout 20%: recruit 100/0.8 = 125`,
      checkQuestion(
        'You need 90 patients and expect 10% dropouts. How many do you recruit?',
        '100',
        ['99', '90'],
        '90/0.9.',
      ),
    ],
    [
      'Do not peek',
      `If you test after every 10 patients and stop as soon as p < 0.05, the error rate climbs far above 5%. With 5 looks it is about 14%. Planned interim analyses use stricter limits at each look (group sequential designs).`,
      checkQuestion(
        'Why is stopping at the first p < 0.05 a problem?',
        'Each look is a new chance for a false alarm',
        ['It saves too much money', 'p-values only work for n > 100'],
        'It is multiple testing in time.',
      ),
    ],
    [
      'For machine learning',
      `Test sets need a plan too. Accuracy 90% on n patients has SE = √(0.09/n).
> n = 100: ±6 points. n = 900: ±2 points
To compare two models, run both on the same patients and look at the cases where they disagree. This is a paired design (McNemar's test).`,
      checkQuestion(
        'Two models differ by 1 point on 100 test patients. What can you conclude?',
        'Almost nothing',
        ['The first is better', 'Both are useless'],
        'The uncertainty is several times larger.',
      ),
    ],
  ],
  problems: [
    () => {
      const s = pick([8, 10, 12, 20]),
        k = pick([1, 2, 4]);
      return numberProblem(
        `σ = ${s}, Δ = ${fmt(s / k)}. How many patients per group (80% power)?`,
        16 * k * k,
        `16·(${k})² = ${16 * k * k}.`,
        [16 * k + (k === 1 ? 4 : 0), s * s, 8 * k * k],
      );
    },
    () => {
      const n = pick([80, 120, 180, 200]),
        d = pick([0.1, 0.2, 0.25]);
      return numberProblem(
        `You need ${n} patients and expect ${d * 100}% dropouts. How many do you recruit?`,
        Math.ceil(n / (1 - d)),
        `${n}/${1 - d}, rounded up.`,
        [Math.round(n * (1 + d)), n],
        0,
      );
    },
    () => {
      const b = pick([5, 10, 15, 20, 30]);
      return numberProblem(
        `The chance to miss a real effect is ${b}%. What is the power?`,
        100 - b,
        `100% − ${b}%.`,
        [b, 95 === 100 - b ? 90 : 95],
        0,
        '%',
      );
    },
    () => {
      const n = randInt(2, 9) * 10,
        k = pick([2, 3]);
      return numberProblem(
        `${n} patients per group are enough for an effect Δ. How many for Δ/${k}?`,
        n * k * k,
        `${k}² = ${k * k} times as many.`,
        [n * k, n / k],
      );
    },
  ],
});
