defineLesson({
  id: 'joint-distributions',
  label: 'Joint',
  title: 'Two random variables at once',
  icon: '<path d="M6 6h28v24H6ZM15 6v24M25 6v24M6 14h28M6 22h28"/>',
  idea: 'A <b>joint distribution</b> holds everything about two variables. Add up to get a <b>marginal</b>, slice and rescale to get a <b>conditional</b>.',
  medical:
    'A table of smoking by cough is a joint distribution. Its margins give the prevalence, its rows the risk in each group.',
  formula: 'p(x) = Σᵧ p(x, y)     p(y | x) = p(x, y)/p(x)',
  code: `import numpy as np
P = np.array([[.40, .10], [.20, .30]])    # rows x, columns y
print(P.sum(axis=1), P.sum(axis=0))       # marginals
print(P[1] / P[1].sum())                  # p(y | x = 1)`,
  reading: READ_STAT110,
  exercise: 'Build a 2 × 2 table with the margins 0.3 and 0.6 in which both variables are independent.',
  quiz: {
    question: 'You know both marginals. Do you know the joint distribution?',
    options: ['No, the link between the variables is missing', 'Yes, always', 'Only for normal variables'],
    why: 'Many tables have the same margins.',
  },
  sections: [
    [
      'A table of probabilities',
      `X: smoker or not. Y: cough or not.
> smoker and cough 0.12, smoker without cough 0.18
> non-smoker and cough 0.07, non-smoker without 0.63
All cells add up to 1. Each cell answers: how likely are both together?`,
      checkQuestion(
        'What must all cells of a joint table add up to?',
        '1',
        ['The number of cells', '0.5'],
        'Some combination must happen.',
      ),
    ],
    [
      'Marginals',
      `Add up a row or a column to forget the other variable. The sums stand in the margin of the table, hence the name.
> P(smoker) = 0.12 + 0.18 = 0.30
> P(cough) = 0.12 + 0.07 = 0.19
For continuous variables, integrate instead.`,
      checkQuestion(
        'p(x=1, y=0) = 0.2 and p(x=1, y=1) = 0.5. What is p(x=1)?',
        '0.7',
        ['0.1', '0.35'],
        'Add over all values of y.',
      ),
    ],
    [
      'Conditionals',
      `Keep one row and rescale it so that it adds up to 1.
= p(y | x) = p(x, y)/p(x)
> P(cough | smoker) = 0.12/0.30 = 0.40
> P(cough | non-smoker) = 0.07/0.70 = 0.10`,
      checkQuestion(
        'p(x, y) = 0.06 and p(x) = 0.2. What is p(y | x)?',
        '0.3',
        ['0.012', '0.26'],
        '0.06/0.2.',
      ),
    ],
    [
      'Independence in a table',
      `X and Y are independent if every cell is the product of its margins.
= p(x, y) = p(x)·p(y)
> 0.30·0.19 = 0.057, but the cell says 0.12
> So smoking and cough are not independent`,
      checkQuestion(
        'Margins 0.5 and 0.4. Which cell value means independence?',
        '0.2',
        ['0.9', '0.1'],
        '0.5·0.4.',
      ),
    ],
    [
      'The bivariate normal',
      `Two normal variables with a correlation ρ form an oval hill. The contour lines are ellipses. Its great advantage: all marginals and conditionals are normal again.
= E[Y | X = x] = μᵧ + ρ·(σᵧ/σₓ)·(x − μₓ)
This is a straight line: linear regression.`,
      checkQuestion(
        'ρ = 0 for a bivariate normal. What does learning x tell you about Y?',
        'Nothing',
        ['Everything', 'Its sign'],
        'The line E[Y | X = x] is flat.',
      ),
    ],
    [
      'Regression to the mean',
      `From the formula: if x is 2 SDs above average and ρ = 0.5, we expect y only 1 SD above average. Patients picked because of an extreme value will look better next time, even without treatment. That is why studies need a control group.`,
      checkQuestion(
        'Patients with very high blood pressure are measured again without treatment. What do you expect on average?',
        'Lower values',
        ['Higher values', 'The same values'],
        'Part of the extreme value was chance.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 4) / 10,
        b = randInt(1, 4) / 10;
      return numberProblem(`p(x=0, y=0) = ${a}, p(x=0, y=1) = ${b}. What is p(x=0)?`, a + b, `${a} + ${b}.`, [
        a * b,
        1 - a - b === a + b ? 0.15 : 1 - a - b,
      ]);
    },
    () => {
      const p = pick([0.2, 0.4, 0.5]),
        c = pick([0.1, 0.25, 0.3, 0.6]);
      return numberProblem(
        `p(x) = ${p} and p(x, y) = ${fmt(p * c, 3)}. What is p(y | x)?`,
        c,
        `${fmt(p * c, 3)}/${p}.`,
        [p * c, p * p * c, 1 - c],
        3,
      );
    },
    () => {
      const a = randInt(2, 8) / 10,
        b = randInt(2, 8) / 10;
      return numberProblem(
        `X and Y are independent with p(x) = ${a}, p(y) = ${b}. What is p(x, y)?`,
        a * b,
        `${a}·${b}.`,
        [a + b, Math.min(a, b)],
      );
    },
    () => {
      const r = pick([0.3, 0.5, 0.6, 0.8]),
        z = randInt(1, 3);
      return numberProblem(
        `Correlation ρ = ${r}. A patient is ${z} SD${z > 1 ? 's' : ''} above average in X. How many SDs above average do you expect in Y?`,
        r * z,
        `ρ·${z} = ${fmt(r * z)}.`,
        [z, z / r, r + z],
      );
    },
  ],
});
