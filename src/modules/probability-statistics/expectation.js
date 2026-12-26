defineLesson({
  id: 'expectation',
  label: 'Mean, SD',
  title: 'Find the balance',
  icon: '<path d="M20 12v14M6 12h28M20 26l-6 4h12ZM10 12V6M26 12V8M31 12V9"/>',
  idea: 'The <b>expected value</b> is the balance point of a distribution. The <b>variance</b> is the average squared distance from it, and the <b>standard deviation</b> brings it back to the original unit.',
  medical:
    'Length of hospital stay has a long right tail. A few very long stays pull the mean far above the median, so report both.',
  formula: 'E[X] = Σ x·P(x)     Var(X) = E[X²] − E[X]²',
  code: `import numpy as np
x = np.array([0, 1, 2, 3])
p = np.array([.1, .4, .3, .2])
mu = np.sum(x * p)                 # 1.6
var = np.sum((x - mu)**2 * p)      # 0.84`,
  reading: READ_MML_PROBABILITY,
  exercise: 'Prove Var(X) = E[X²] − E[X]² by expanding the square.',
  quiz: {
    question: 'A dataset has mean 50 and median 30. What does it look like?',
    options: ['It has a long tail of large values', 'It is symmetric', 'It has a long tail of small values'],
    why: 'A few very large values pull the mean up, but they hardly move the middle person, the median. So a mean far above the median points to a long tail on the high side. In a symmetric dataset both would be nearly equal.',
  },
  sections: [
    [
      'Random variables',
      `A <b>random variable</b> X is a number that depends on chance: the result of a die, the blood pressure of the next patient. <b>Discrete</b> variables take separate values. <b>Continuous</b> variables can take any value in a range.`,
      checkQuestion(
        'Which one is a discrete random variable?',
        'The number of admissions today',
        ['Body temperature', 'Time until discharge'],
        'Admissions are 0, 1, 2 and so on, with nothing in between. That makes the number discrete. Temperature and time can take any value in a range, like 37.24 °C, so they are continuous.',
      ),
    ],
    [
      'Expected value',
      `The <b>expected value</b> E[X] is the long-run average. Weight each value by its probability and add.
= E[X] = Σ x · P(X = x)
> A fair die: (1 + 2 + 3 + 4 + 5 + 6)/6 = 3.5
It need not be a possible value. Think of it as the balance point of the distribution. We often write μ (mu).`,
      checkQuestion(
        'X is 0 or 10 with probability ½ each. What is E[X]?',
        '5',
        ['10', '0'],
        'Weight each value by its probability and add: ½·0 + ½·10 = 5. X can never be 5, and that is fine, because E[X] is the average over many repetitions and not a prediction of a single result.',
      ),
    ],
    [
      'Rules for E',
      `= E[a·X + b] = a·E[X] + b
= E[X + Y] = E[X] + E[Y]
The second rule holds always, even when X and Y depend on each other.`,
      checkQuestion(
        'E[X] = 4. What is E[3X + 1]?',
        '13',
        ['12', '15'],
        'Scaling and shifting carry over to the mean: 3·4 = 12, and then 12 + 1 = 13. Stopping at 12 forgets the shift. To get 15 you would have to multiply the 1 by 3 as well.',
      ),
    ],
    [
      'Variance and standard deviation',
      `How far do values lie from the mean? Square the distances so that they do not cancel, then average:
= Var(X) = E[(X − μ)²] = E[X²] − μ²
= SD = σ = √Var(X)
> Values 2 and 6 with probability ½ each: μ = 4
> Var = ½·(−2)² + ½·2² = 4, so σ = 2
The standard deviation has the same unit as X, which makes it easier to read.
= Var(a·X + b) = a²·Var(X)
Adding b moves everything together and changes no distance.`,
      checkQuestion(
        'Var(X) = 4. What is the standard deviation of X?',
        '2',
        ['4', '16'],
        'The standard deviation is the square root of the variance: √4 = 2. The root brings you back to the unit of X, because variance is measured in squared units. 16 comes from squaring instead of taking the root.',
      ),
    ],
    [
      'From a sample',
      `= x̄ = (1/n)·Σ xᵢ     s² = Σ (xᵢ − x̄)² / (n − 1)
We divide by n − 1 because x̄ was computed from the same data and lies a bit too close to them.
> Data 2, 4, 9: x̄ = 5, squared distances 9, 1, 16. s² = 26/2 = 13, s ≈ 3.6
The <b>median</b> is the middle value, here 4. Outliers hardly move it, but they pull the mean.`,
      checkQuestion(
        'Why divide by n − 1 in s²?',
        'The sample mean lies too close to its own data',
        ['One patient is always wrong', 'To make s² smaller'],
        'x̄ is computed from the same data and is the point closest to them. So the squared distances to x̄ are a little too small compared with distances to the true mean. Dividing by n − 1 instead of n makes s² slightly larger and repairs this.',
      ),
    ],
    [
      'Covariance and correlation',
      `Do two variables move together?
= Cov(X, Y) = E[ (X − μₓ)·(Y − μᵧ) ]
= ρ = Cov(X, Y) / ( σₓ·σᵧ ),  always between −1 and 1
- ρ near 1: high X goes with high Y.
- ρ near 0: no <b>linear</b> relation. A U shape can also give 0.
- Correlation does not prove that one causes the other.
If X and Y are independent, Var(X + Y) = Var(X) + Var(Y).`,
      checkQuestion(
        'The correlation is 0. What is certain?',
        'There is no linear relation',
        ['There is no relation at all', 'X causes Y'],
        'Correlation only measures how well a straight line fits. A U-shaped relation can be strong and still give 0, because its falling and rising halves cancel. And no value of the correlation can prove a cause.',
      ),
    ],
  ],
  problems: [
    () => {
      const x = [randInt(1, 5), randInt(4, 8), randInt(6, 12), randInt(1, 9)],
        m = mean(x);
      return numberProblem(
        `Data: ${x.join(', ')}. What is the sample mean?`,
        m,
        `Add all values: ${x.join(' + ')} = ${x.reduce((a, b) => a + b)}. Then divide by how many there are: ${x.reduce((a, b) => a + b)}/4 = ${fmt(m)}. Dividing by n − 1 = 3 is only used for the sample variance, not for the mean.`,
        [x.reduce((a, b) => a + b) / 3, [...x].sort((a, b) => a - b)[1]],
      );
    },
    () => {
      const v = [randInt(0, 3), randInt(4, 7), randInt(8, 12)],
        p = pick([
          [0.2, 0.5, 0.3],
          [0.5, 0.3, 0.2],
          [0.25, 0.5, 0.25],
        ]),
        m = v.reduce((s, x, i) => s + x * p[i], 0);
      return numberProblem(
        `X is ${v.join(', ')} with probabilities ${p.join(', ')}. What is E[X]?`,
        m,
        `Multiply each value by its probability and add: ${v.map((x, i) => `${x}·${p[i]}`).join(' + ')} = ${fmt(m)}. The plain average of the three values would treat them as equally likely, but they are not.`,
        [mean(v), v[1]],
      );
    },
    () => {
      const q = pick([
        [0.9, 'Strong positive linear relation'],
        [-0.85, 'Strong negative linear relation'],
        [0.02, 'Almost no linear relation'],
      ]);
      return textProblem(
        `Two lab values have correlation ${fmt(q[0])}. What does this mean?`,
        q[1],
        [
          'Strong positive linear relation',
          'Strong negative linear relation',
          'Almost no linear relation',
          'One value causes the other',
        ],
        `The sign gives the direction and the distance from 0 gives the strength. ${q[0] > 0.5 ? 'With 0.9, high values go with high values, close to a straight line.' : q[0] < 0 ? 'With −0.85, high values of one go with low values of the other.' : 'With 0.02, a straight line explains almost nothing.'} Whether one value causes the other cannot be read from this number.`,
      );
    },
    () => {
      const a = randInt(1, 6),
        d = randInt(1, 4);
      return numberProblem(
        `X is ${a} or ${a + 2 * d}, each with probability ½. What is Var(X)?`,
        d * d,
        `The mean lies in the middle: ${a + d}. Both values are ${d} away from it, so each squared distance is ${d}² = ${d * d}, and so is their average. The full gap of ${2 * d} between the values is not the distance to the mean.`,
        [d, 2 * d, 4 * d * d],
      );
    },
    () => {
      const m = randInt(2, 9),
        s = randInt(1, 4),
        a = randNonZero(-3, 3),
        b = randInt(1, 9),
        k = a === 1 ? 2 : a;
      return numberProblem(
        `E[X] = ${m} and Var(X) = ${s}. What is Var(${fmt(k)}X + ${b})?`,
        k * k * s,
        `A factor in front of X counts squared, because variance measures squared distances: (${fmt(k)})²·${s} = ${k * k}·${s} = ${k * k * s}. The + ${b} moves all values together, so no distance changes and it has no effect.`,
        [k * s + b, k * k * s + b, Math.abs(k) * s],
      );
    },
  ],
});
