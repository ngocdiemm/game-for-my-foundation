defineLesson({
  id: 'confounding',
  label: 'Confound',
  title: 'The kidney stone puzzle',
  icon: '<circle cx="20" cy="7" r="4"/><circle cx="7" cy="26" r="4"/><circle cx="33" cy="26" r="4"/><path d="M17 11 10 22M23 11l7 11M12 26h15"/>',
  idea: "In this real dataset, treatment B wins overall, but treatment A wins for small stones and also for large stones. This is <b>Simpson's paradox</b>. Doctors gave A more often to patients with large stones, who do worse anyway. Stone size affects both the treatment and the outcome, so it is a <b>confounder</b>. Adjusting for it gives the fair comparison. Adjusting for everything is wrong too: a variable caused by the treatment (a <b>mediator</b> or a <b>collider</b>) should usually stay out. Data alone cannot tell you which is which. You need a causal assumption.",
  medical:
    'Hospital records show what doctors chose, and sicker patients get stronger drugs. A model that predicts well can still give harmful treatment advice. Randomised trials remove this problem by design.',
  formula: 'P(Y | do(T)) = Σ_z P(Y | T, z) · P(z)',
  code: `rate = df.groupby(["treatment", "size"]).success.mean().unstack()
p_size = df["size"].value_counts(normalize=True)
adjusted = (rate * p_size).sum(axis=1)   # back-door adjustment
print(adjusted)                          # A 0.83, B 0.78`,
  reading: [
    'Charig et al. (1986), treatment of renal calculi, BMJ',
    'https://doi.org/10.1136/bmj.292.6524.879',
  ],
  exercise:
    'Draw a causal graph for one question you care about. Mark confounders, mediators and colliders before you touch any data.',
  quiz: {
    question:
      'You study whether a drug lowers mortality. Blood pressure measured after treatment is available. Should you adjust for it?',
    options: [
      'Usually not, because the drug may work through it',
      'Yes, always adjust for every variable',
      'Yes, because it was measured',
    ],
    why: 'Post-treatment variables can be mediators. Adjusting for them removes part of the effect you want to measure.',
  },
  sections: [
    [
      'Correlation is not causation',
      `Ice cream sales and drownings rise together. Neither causes the other. Summer causes both. A common cause like this is a <b>confounder</b>.`,
      checkQuestion(
        'Why do ice cream sales and drownings rise together?',
        'Summer causes both',
        ['Ice cream causes drowning', 'Pure luck'],
        'Summer is the confounder.',
      ),
    ],
    [
      'The confounder in medicine',
      `Doctors give the stronger drug to the sicker patients. Compare the groups, and the stronger drug seems to kill. This is <b>confounding by indication</b>. Severity influences both the treatment and the outcome.`,
      checkQuestion(
        'Sicker patients get the stronger drug. How does the drug look in raw data?',
        'Worse than it is',
        ['Better than it is', 'Exactly right'],
        'Their severity is blamed on the drug.',
      ),
    ],
    [
      "Simpson's paradox",
      `A trend inside every group can turn around when you pool the groups.
> Small stones: treatment A cures 93%, B 87%. A is better
> Large stones: A cures 73%, B 69%. A is better
> All stones: A 78%, B 83%. B looks better
A was used mostly for large stones, which are harder to cure. These are the real numbers from Charig and colleagues (1986).`,
      checkQuestion(
        'Treatment A is better for small and for large stones, but worse overall. How?',
        'A was used more for the difficult cases',
        ['The numbers are wrong', 'A harms some patients'],
        "This is Simpson's paradox.",
      ),
    ],
    [
      'Draw the causal graph',
      `An arrow A → B means "A influences B". Such a drawing without loops is a <b>DAG</b>.
- <b>Confounder</b>: X ← C → Y. Adjust for C.
- <b>Mediator</b>: X → M → Y. Do not adjust if you want the total effect.
- <b>Collider</b>: X → K ← Y. Do <b>not</b> adjust. That would create a false link.
More adjustment is not always better.`,
      checkQuestion(
        'X → M → Y. You want the total effect of X. Should you adjust for M?',
        'No',
        ['Yes', 'Only if M is large'],
        'M is part of the way in which X works.',
      ),
    ],
    [
      'How to adjust',
      `- <b>Stratify</b>: compare within groups, then average over the groups. This is standardisation:
= effect = Σ P(group)·[ rate(A, group) − rate(B, group) ]
- <b>Regression</b> with the confounder as a feature
- <b>Matching</b> or weighting with a <b>propensity score</b>, the probability of getting the treatment given the features
None of them helps against a confounder that you did not measure.`,
      checkQuestion(
        'Which confounder does a propensity score not fix?',
        'One that was not measured',
        ['Age', 'Severity, if recorded'],
        'No method can balance what nobody wrote down.',
      ),
    ],
    [
      'The randomised trial',
      `Toss a coin to decide who gets the drug. The coin has no causes, so all confounders, known and unknown, are balanced on average. That is why randomised trials are the strongest evidence. A prediction model with a high AUROC does <b>not</b> tell you what happens if you change a feature.`,
      checkQuestion(
        'Why is a coin toss so strong?',
        'It balances known and unknown confounders',
        ['It makes the sample larger', 'It is quick'],
        'Nothing about the patient influences the coin.',
      ),
    ],
  ],
  problems: [
    () => {
      const q = pick([
        ['Age influences both exercise and heart disease', 'Confounder'],
        ['Smoking causes tar in the lungs, and tar causes cancer. Tar is a...', 'Mediator'],
        ['Both talent and good looks make a person famous. Fame is a...', 'Collider'],
      ]);
      return textProblem(
        `${q[0]}${q[1] === 'Confounder' ? '. Age is a...' : ''}`,
        q[1],
        ['Confounder', 'Mediator', 'Collider'],
        'Common cause: confounder. In the middle of a chain: mediator. Common effect: collider.',
      );
    },
    () =>
      textProblem(
        'Why does randomisation solve confounding?',
        'Nothing but chance decides who gets the treatment',
        ['It makes both groups larger', 'It removes all measurement errors', 'It makes the outcome certain'],
        'So the groups differ systematically only in the treatment.',
      ),
    () => {
      const a = randInt(20, 80),
        n = randInt(100, 200),
        b = randInt(20, 80),
        m = randInt(100, 200);
      return numberProblem(
        `Treatment A cured ${a} of ${n}, B cured ${b} of ${m}. What is the crude difference in cure rate (A minus B)?`,
        (a / n) * 100 - (b / m) * 100,
        `${fmt((a / n) * 100, 1)}% − ${fmt((b / m) * 100, 1)}% = ${fmt((a / n) * 100 - (b / m) * 100, 1)} points. Crude means: not adjusted for anything.`,
        [a - b],
        1,
        ' points',
      );
    },
    () => {
      const s = pick([0.5, 0.6, 0.7]),
        a = [randInt(85, 95), randInt(60, 75)],
        b = [a[0] - randInt(2, 8), a[1] - randInt(2, 8)],
        v = s * (a[0] - b[0]) + (1 - s) * (a[1] - b[1]);
      return numberProblem(
        `${Math.round(s * 100)}% of patients are mild. Cure rates of A: ${a[0]}% mild, ${a[1]}% severe. B: ${b[0]}% mild, ${b[1]}% severe. What is the adjusted advantage of A?`,
        v,
        `${s}·${a[0] - b[0]} + ${fmt(1 - s)}·${a[1] - b[1]} = ${fmt(v, 1)} points.`,
        [a[0] - b[0] + a[1] - b[1], -v],
        1,
        ' points',
      );
    },
  ],
});
