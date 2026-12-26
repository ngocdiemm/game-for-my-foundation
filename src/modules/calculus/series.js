defineLesson({
  id: 'series',
  label: 'Series',
  title: 'Adding infinitely many numbers',
  icon: '<path d="M5 30V8h8v22M15 30V18h7v12M24 30v-7h5v7M31 30v-3h4v3"/>',
  idea: 'An infinite sum can be finite if its terms shrink fast enough. The <b>geometric series</b> 1 + r + r² + ... = 1/(1 − r) is the most useful of all.',
  medical:
    'Take a tablet every day while a part of the old doses remains: the sum of all remainders is a geometric series and gives the steady level.',
  formula: 'Σ a·rᵏ (k from 0) = a/(1 − r),  |r| < 1',
  code: `r = 0.5
print(sum(r**k for k in range(50)), 1 / (1 - r))
print(sum(1/k for k in range(1, 10**6)))   # still growing`,
  reading: READ_MIT_CALCULUS,
  exercise: 'Show that 0.999... = 1 with a geometric series.',
  quiz: {
    question: 'The terms of a series go to 0. Does the sum have to be finite?',
    options: ['No, 1 + 1/2 + 1/3 + ... is infinite', 'Yes, always', 'Only for positive terms'],
    why: 'Terms that go to 0 are needed, but they must also shrink fast enough. In 1 + 1/2 + 1/3 + ... the terms go to 0, and still the sum passes every number, only very slowly. All its terms are positive, so that does not help.',
  },
  sections: [
    [
      'Sequences and partial sums',
      `A sequence is a list of numbers: 1, 1/2, 1/4, 1/8... Add them one after another and you get the partial sums: 1, 1.5, 1.75, 1.875... If they approach a number, the series converges to it.`,
      checkQuestion(
        'What do the partial sums 1, 1.5, 1.75, 1.875 approach?',
        '2',
        ['1', '∞'],
        'The gaps to 2 are 1, 0.5, 0.25 and 0.125, so each step halves the rest. The sums come as close to 2 as you like but never pass it. They start at 1 and grow, so they cannot come back to 1.',
      ),
      barFigure({
        label: 'Partial sums approaching 2',
        bars: [
          ['1', 1],
          ['2', 1.5],
          ['3', 1.75],
          ['4', 1.875],
          ['5', 1.9375],
        ],
      }),
    ],
    [
      'The geometric series',
      `Each term is r times the one before.
= a + a·r + a·r² + ... = a/(1 − r)     if |r| is below 1
> 100 + 50 + 25 + ... = 100/(1 − 0.5) = 200
Proof: call the sum S. Then S − r·S = a, so S = a/(1 − r).`,
      checkQuestion(
        'What is 1 + 1/3 + 1/9 + ...?',
        '1.5',
        ['1.33', '∞'],
        'Each term is 1/3 of the one before, so a = 1 and r = 1/3. The sum is a/(1 − r) = 1/(2/3) = 3/2 = 1.5. Stopping after two terms gives only 1.33. The sum is not infinite, because the terms shrink fast.',
      ),
    ],
    [
      'Repeated doses',
      `Each day 100 mg are taken, and 30% of the old amount is still there.
> Right after the dose in the long run: 100 + 30 + 9 + ... = 100/(1 − 0.3) ≈ 143 mg
The same sum appears in reinforcement learning: rewards discounted by γ = 0.9 look about 1/(1 − 0.9) = 10 steps ahead.`,
      checkQuestion(
        'Daily dose 60 mg, half remains each day. What is the long-run amount after a dose?',
        '120 mg',
        ['60 mg', '90 mg'],
        'After a dose you have the new 60 mg plus the rest of all earlier ones: 60 + 30 + 15 + ... = 60/(1 − 0.5) = 120 mg. Check: half of 120 is 60, and the next dose brings it back to 120. The 90 counts only two doses.',
      ),
    ],
    [
      'Series that diverge',
      `= 1 + 1/2 + 1/3 + 1/4 + ... = ∞
The harmonic series grows without bound, but very slowly, like ln n. In contrast Σ 1/n² is finite (π²/6 ≈ 1.645). The border is the same as for integrals: Σ 1/nᵖ converges only for p > 1.`,
      checkQuestion(
        'Which series converges?',
        'Σ 1/n²',
        ['Σ 1/n', 'Σ 1/√n'],
        'Σ 1/nᵖ has a finite sum only if p is above 1. Here the powers are 2, 1 and ½. Only 1/n² shrinks fast enough, and its sum is about 1.645. The other two sums grow without end.',
      ),
    ],
    [
      'The ratio test',
      `Compare neighbours: L = lim |aₙ₊₁/aₙ|.
- L below 1: converges
- L above 1: diverges
- L = 1: no answer
> aₙ = 1/n!: the ratio is 1/(n + 1) → 0
> So the series of e = 1 + 1 + 1/2 + 1/6 + ... converges very fast`,
      checkQuestion(
        'Each term is 0.9 times the one before. Does the sum converge?',
        'Yes, the ratio is below 1',
        ['No, 0.9 is too large', 'The test gives no answer'],
        'The ratio is 0.9, and every ratio below 1 is enough. The terms shrink by 10% each time, so the sum is finite: it is 1/(1 − 0.9) = 10 times the first term. The test gives no answer only when the ratio is exactly 1.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 9),
        r = pick([0.5, 0.2, 0.75, 0.8]);
      return numberProblem(
        `What is ${a} + ${a}·${r} + ${a}·${r}<sup>2</sup> + ...?`,
        a / (1 - r),
        `Every term is ${r} times the one before, so this is a geometric series. Its sum is a/(1 − r) = ${a}/(1 − ${r}) = ${a}/${fmt(1 - r)} = ${fmt(a / (1 - r))}. Adding only the first two terms gives less, because all later terms are missing.`,
        [a * (1 + r), a / r],
      );
    },
    () => {
      const d = pick([50, 100, 200]),
        r = pick([0.2, 0.5, 0.6]);
      const eq = (v, d = 2) =>
        (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '= ' : '≈ ') + fmt(v, d);
      return numberProblem(
        `Dose ${d} mg per day, ${r * 100}% of the old amount remains. Long-run amount right after a dose?`,
        d / (1 - r),
        `After a dose you have the new ${d} mg plus what remains of all earlier doses. This is a geometric series: ${d}/(1 − ${r}) = ${d}/${fmt(1 - r)} ${eq(d / (1 - r), 0)} mg. Counting only the last two doses would give too little.`,
        [d * (1 + r), d / r],
        0,
        ' mg',
      );
    },
    () => {
      const g = pick([0.9, 0.95, 0.99, 0.8]);
      return numberProblem(
        `Discount γ = ${g}, reward 1 at every step. What is the total value?`,
        1 / (1 - g),
        `The rewards count 1, then ${g}, then ${g}·${g}, and so on. This geometric series has the sum 1/(1 − ${g}) = 1/${fmt(1 - g)} = ${fmt(1 / (1 - g))}. A γ closer to 1 gives the future more weight, so the total would be larger.`,
        [g * 10, 1 / g, 100],
        0,
      );
    },
    () => {
      const [a, w] = pick([
        ['Σ 1/n<sup>3</sup>', ['Σ 1/n', 'Σ n/(n + 1)']],
        ['Σ 0.99<sup>n</sup>', ['Σ 1.01<sup>n</sup>', 'Σ 1/n']],
        ['Σ 1/n!', ['Σ 1/√n', 'Σ 2<sup>n</sup>']],
      ]);
      return textProblem(
        'Which series converges?',
        a,
        w,
        `${a.includes('n!') ? 'n! grows so fast that each term is only a small part of the one before, so the sum is finite. In contrast, 1/√n shrinks too slowly, and 2<sup>n</sup> even grows.' : a.includes('0.99') ? 'This is a geometric series with the ratio 0.99. That is below 1, so the sum is finite, even if it takes many terms. With 1.01 the terms grow, and 1/n shrinks too slowly.' : 'The power 3 is above 1, so the terms shrink fast enough. For 1/n the power is only 1, which is too slow. And n/(n + 1) goes to 1 instead of 0, so you keep adding almost 1.'}`,
      );
    },
  ],
});
