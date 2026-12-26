defineLesson({
  id: 'random-variables',
  label: 'Random variables',
  title: 'Chance turned into numbers',
  icon: '<path d="M5 30h30"/><path d="M9 30v-6M15 30V16M21 30V8M27 30V18M33 30v-5"/>',
  idea: 'A <b>random variable</b> gives a number to every outcome. Its <b>PMF</b> or <b>density</b> says how probability is spread, its <b>CDF</b> adds it up from the left.',
  medical:
    '"Number of admissions tonight" is a random variable. Planning beds needs its whole distribution, not only the average.',
  formula: 'F(x) = P(X ≤ x)     P(a < X ≤ b) = F(b) − F(a)',
  code: `from scipy import stats
X = stats.binom(10, 0.3)
print(X.pmf(3), X.cdf(3), 1 - X.cdf(3))`,
  reading: READ_STAT110,
  exercise: 'Write the PMF and the CDF of the sum of two dice.',
  quiz: {
    question: 'A density has the value 2.5 at some point. Is that possible?',
    options: [
      'Yes, only the area must be 1',
      'No, probabilities are at most 1',
      'Only for discrete variables',
    ],
    why: 'A density is not a probability. A narrow curve must be high.',
  },
  sections: [
    [
      'A number for every outcome',
      `Toss two coins. The outcomes are HH, HT, TH, TT. Let X be the number of heads: 2, 1, 1, 0. X is a random variable. The outcomes are equally likely, the values of X are not.`,
      checkQuestion(
        'Two coins, X = number of heads. What is P(X = 1)?',
        '1/2',
        ['1/3', '1/4'],
        'HT and TH: 2 of 4 outcomes.',
      ),
    ],
    [
      'The PMF',
      `For discrete variables the probability mass function lists P(X = x) for every value. All values are at least 0 and add up to 1.
> X = 0, 1, 2 with ¼, ½, ¼
> P(X ≥ 1) = ½ + ¼ = ¾`,
      checkQuestion(
        'A PMF gives 0.2, 0.5 and an unknown third value. What is it?',
        '0.3',
        ['0.7', '0.2'],
        'Together they must be 1.',
      ),
      barFigure({
        label: 'PMF of the number of heads in two tosses',
        bars: [
          ['0', 0.25],
          ['1', 0.5],
          ['2', 0.25],
        ],
      }),
    ],
    [
      'The density',
      `For continuous variables single values have probability 0. A density p(x) gives probabilities as areas.
= P(a < X < b) = ∫ₐᵇ p(x) dx
> Uniform between 0 and 10: p(x) = 0.1
> P(2 < X < 5) = 3·0.1 = 0.3`,
      checkQuestion(
        'X is uniform between 0 and 4. What is P(X < 1)?',
        '0.25',
        ['1', '0.1'],
        'Width 1 times height 1/4.',
      ),
    ],
    [
      'The CDF',
      `F(x) = P(X ≤ x) works for all variables. It starts at 0, never falls, and ends at 1.
> P(3 < X ≤ 7) = F(7) − F(3)
For continuous variables the density is its derivative: p = F′.
The survival function is S(t) = 1 − F(t).`,
      checkQuestion('F(10) = 0.8. What is P(X > 10)?', '0.2', ['0.8', '0.1'], 'The rest: 1 − 0.8.'),
    ],
    [
      'Quantiles',
      `Read the CDF backwards: which x has F(x) = q? This is the q-quantile. The median is the 0.5-quantile. Growth charts for children show quantiles: "on the 90th percentile" means that 90% of children of this age are lighter.`,
      checkQuestion(
        'Your sample is on the 25th percentile. What does it mean?',
        '25% of the values are lower',
        ['25% of the values are higher', 'It is 25% of the mean'],
        'Quantiles count from the left.',
      ),
    ],
    [
      'Functions of random variables',
      `If X is random, so is g(X). To get its PMF, collect all x that lead to the same value.
> X = −1, 0, 1 with ⅓ each, Y = X²
> P(Y = 1) = ⅔, P(Y = 0) = ⅓
Useful trick: if U is uniform on (0, 1), then F⁻¹(U) has the CDF F. So computers draw from many distributions with uniform numbers.`,
      checkQuestion(
        'X = −2 or 2 with ½ each. What is X²?',
        'Always 4',
        ['0 on average', '−4 or 4'],
        'Both values have the same square.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 4) / 10,
        b = randInt(1, 4) / 10;
      return numberProblem(
        `X takes the values 1, 2, 3 with P(1) = ${a} and P(2) = ${b}. What is P(3)?`,
        1 - a - b,
        `1 − ${a} − ${b}.`,
        [a + b, a * b],
      );
    },
    () => {
      const n = pick([5, 10, 20]),
        a = randInt(1, n / 5),
        b = a + randInt(1, n / 5 + 1);
      return numberProblem(
        `X is uniform between 0 and ${n}. What is P(${a} &lt; X &lt; ${b})?`,
        (b - a) / n,
        `Width ${b - a} times height 1/${n}.`,
        [b / n, 1 / n === (b - a) / n ? 0.5 : 1 / n, (b - a) / 10],
      );
    },
    () => {
      const a = randInt(1, 5) / 10,
        b = a + randInt(1, 4) / 10;
      return numberProblem(
        `F(4) = ${fmt(a)} and F(9) = ${fmt(b)}. What is P(4 &lt; X ≤ 9)?`,
        b - a,
        `F(9) − F(4) = ${fmt(b - a)}.`,
        [b, 1 - b, a + b],
      );
    },
    () => {
      const s = randInt(3, 7);
      const w = s - 1;
      return textProblem(
        `Two dice. What is P(sum = ${s})?`,
        `${w}/36`,
        [`${w + 1}/36`, `1/11`, `${s}/12`],
        `${w} of 36 outcomes give the sum ${s}.`,
      );
    },
  ],
});
