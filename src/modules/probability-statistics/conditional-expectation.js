defineLesson({
  id: 'conditional-expectation',
  label: 'Given averages',
  title: 'The best guess when you know something',
  icon: '<path d="M6 30V6M6 30h28"/><path d="M8 24h7v-6h7v-6h8"/>',
  idea: '<b>E[Y | X]</b> is the average of Y among cases with the same X, and the best prediction in squared error. Averaging these averages gives back E[Y].',
  medical:
    'Mean length of stay by ward is a conditional expectation. The hospital mean is their weighted average.',
  formula: 'E[Y] = E[ E[Y | X] ]     Var(Y) = E[Var(Y | X)] + Var(E[Y | X])',
  code: `import pandas as pd
df = pd.DataFrame({'ward': ['A', 'A', 'B'], 'days': [2, 4, 9]})
print(df.groupby('ward').days.mean())    # E[days | ward]`,
  reading: READ_STAT110,
  exercise:
    'You toss a coin until the first head. Find the expected number of tosses by conditioning on the first toss.',
  quiz: {
    question: 'A network is trained with squared error on huge data. What does it approximate?',
    options: ['E[Y | X = x]', 'The median of Y', 'P(Y)'],
    why: 'At each x, the number with the smallest average squared error is the mean of the Y values found there. With huge data the network can learn this mean for every x. The median would come from training with absolute error.',
  },
  sections: [
    [
      'Average within a group',
      `E[Y | X = x] is the average of Y where X has the value x.
> Ward A: stays of 2 and 4 days, mean 3
> Ward B: stays of 9 and 11 days, mean 10
> So E[days | ward = B] = 10`,
      checkQuestion(
        'Men have a mean of 80 kg, women of 66 kg. What is E[weight | woman]?',
        '66 kg',
        ['73 kg', '80 kg'],
        'The part after the bar says which group you may use: only women. Their mean weight is 66 kg. The value 73 kg is the average over both groups, which ignores the condition.',
      ),
    ],
    [
      'The tower rule',
      `= E[Y] = Σ E[Y | X = x]·P(X = x)
Average the group means, weighted by group size.
> 30% of patients in A (mean 3), 70% in B (mean 10)
> E[days] = 0.3·3 + 0.7·10 = 7.9`,
      checkQuestion(
        'Half of the patients stay 2 days on average, the other half 6. What is the overall mean?',
        '4',
        ['8', '3'],
        'Weight each group mean by the share of patients in that group, then add: 0.5·2 + 0.5·6 = 1 + 3 = 4. Adding 2 and 6 without the weights gives 8, which is longer than either group mean.',
      ),
    ],
    [
      'The best prediction',
      `Which function g(X) has the smallest E[(Y − g(X))²]? The conditional mean. At each x you face the old question "which single number is closest?", and the answer is the mean.
With absolute error the answer would be the conditional median.`,
      checkQuestion(
        'You train with absolute error. What do the predictions approximate?',
        'The conditional median',
        ['The conditional mean', 'The largest value'],
        'The loss decides which "centre" the model learns. The median is the point with the smallest average absolute distance, so absolute error leads to the conditional median. Squared error would lead to the conditional mean.',
      ),
    ],
    [
      'Two sources of variance',
      `= Var(Y) = E[Var(Y | X)] + Var(E[Y | X])
Total = within the groups + between the groups.
> Within each ward the variance is 1, the ward means 3 and 10 are equally common: between = 12.25
> Total 13.25
R² is the share of the part "between", which X explains.`,
      checkQuestion(
        'All groups have the same mean. How much of the variance does the group explain?',
        'Nothing',
        ['All', 'Half'],
        'Total variance is the part within the groups plus the part between them. If all group means are equal, the part between is 0. Knowing the group then does not improve your prediction, so it explains nothing.',
      ),
    ],
    [
      'Solve puzzles by conditioning',
      `How many rolls until the first six? Call the answer m. The first roll counts always. With probability 5/6 you are back at the start:
> m = 1 + (5/6)·m
> m/6 = 1, so m = 6
In general the mean of a geometric variable is 1/p. The Bellman equation in reinforcement learning uses the same trick.`,
      checkQuestion(
        'A treatment works with probability 0.25 at each try. How many tries on average?',
        '4',
        ['2.5', '25'],
        'Each try works in 1 of 4 cases, so on average you need 4 tries for one success. As a formula: 1/p = 1/0.25 = 4. The 25 comes from reading 25% as a number of tries.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 6),
        b = a + randInt(2, 8),
        p = pick([0.2, 0.3, 0.4, 0.6]);
      return numberProblem(
        `Group A (share ${p}) has mean ${a}, group B mean ${b}. What is the overall mean?`,
        p * a + (1 - p) * b,
        `Each group mean counts as much as its group is large. Group B has the share 1 − ${p} = ${fmt(1 - p)}. So the overall mean is ${p}·${a} + ${fmt(1 - p)}·${b} = ${fmt(p * a + (1 - p) * b)}. The plain average ${fmt((a + b) / 2)} would only fit equal groups.`,
        [(a + b) / 2, (1 - p) * a + p * b],
      );
    },
    () => {
      const p = pick([0.1, 0.2, 0.5, 0.05]);
      return numberProblem(
        `An event has probability ${p} per day. How many days until it happens, on average?`,
        1 / p,
        `If something happens on a share of ${p} of all days, the average wait is one divided by this share: 1/${p} = ${fmt(1 / p)} days. The rarer the event, the smaller p and the longer the wait.`,
        [p * 100, 1 / p / 2],
      );
    },
    () => {
      const w = randInt(1, 6),
        d = randInt(1, 5);
      return numberProblem(
        `Two equally large groups with means ${10 - d} and ${10 + d}, and variance ${w} inside each. What is the total variance?`,
        w + d * d,
        `Total variance = within + between. Within the groups it is ${w}. Both group means lie ${d} away from the overall mean 10, so the part between is ${d}² = ${d * d}. Together: ${w} + ${d * d} = ${w + d * d}.`,
        [w, d * d, w + 2 * d],
      );
    },
    () => {
      const t = pick([10, 20, 50]),
        b = t * pick([0.2, 0.4, 0.7]);
      return numberProblem(
        `Total variance ${t}, variance between groups ${fmt(b)}. Which share does the group explain?`,
        (b / t) * 100,
        `The explained share is the variance between groups divided by the total variance: ${fmt(b)}/${t} = ${fmt(b / t)}, which is ${fmt((b / t) * 100, 0)}%. The remaining ${fmt(100 - (b / t) * 100, 0)}% are differences between people inside the same group.`,
        [100 - (b / t) * 100, b],
        0,
        '%',
      );
    },
  ],
});
