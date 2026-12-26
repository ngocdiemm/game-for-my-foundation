defineLesson({
  id: 'cross-entropy',
  label: 'Cross-entropy',
  title: 'The price of a wrong belief',
  icon: '<path d="M4 28c6 0 7-18 12-18s6 18 12 18"/><path d="M12 28c6 0 7-14 12-14s6 14 12 14" stroke-dasharray="3 3"/>',
  idea: 'The world follows p, but your model believes q. <b>Cross-entropy</b> is your average surprise in that situation. The part that comes only from the wrong belief is the <b>KL divergence</b>. Training a classifier or a language model means making this part small.',
  medical:
    'A risk model that says 1% for patients who fall ill in 20% of cases pays a high price in cross-entropy. Such false certainty is what the loss punishes.',
  formula: 'H(p, q) = −Σ p(x)·log q(x)     D(p ‖ q) = H(p, q) − H(p) ≥ 0',
  code: `import numpy as np
p = np.array([0.5, 0.25, 0.25])    # truth
q = np.array([0.25, 0.25, 0.5])    # model
H_p = -(p * np.log2(p)).sum()      # 1.5 bits
H_pq = -(p * np.log2(q)).sum()     # 1.75 bits
kl = H_pq - H_p                    # 0.25 bits`,
  reading: [
    'Kullback and Leibler (1951), On Information and Sufficiency',
    'https://doi.org/10.1214/aoms/1177729694',
  ],
  exercise:
    'Take p = (0.5, 0.5) and q = (0.9, 0.1). Compute the KL divergence in both directions and explain the difference.',
  quiz: {
    question:
      'Patients with exactly the same data sometimes recover and sometimes do not. Can a perfect model reach a cross-entropy of 0?',
    options: [
      'No, the entropy of the outcome itself remains',
      'Yes, if it is trained long enough',
      'Yes, because the KL divergence can be negative',
    ],
    why: 'Cross-entropy is the entropy of the truth plus the KL divergence. A perfect model brings the KL part to 0. The other part stays, because the outcome is uncertain even if you know the true probabilities.',
  },
  sections: [
    [
      'A code for the wrong world',
      `To send messages cheaply, give frequent ones short codes. The best code length for an event is its surprise, −log₂ p bits. Now your belief q is wrong:
> Truth p = 1/2, 1/4, 1/4. Belief q = 1/4, 1/4, 1/2
> Your code lengths follow q: 2, 2 and 1 bits
> Average: 0.5·2 + 0.25·2 + 0.25·1 = 1.75 bits
> The best code needs only H(p) = 1.5 bits
You waste 0.25 bits per message.`,
      checkQuestion(
        'An event has p = 1/2, but your code was built for q = 1/8. How many bits do you spend when it happens?',
        '3',
        ['1', '8'],
        'You chose the code length from your belief, so it is −log₂(1/8) = 3 bits. One bit would be right for the true p = 1/2, but your code does not know that. This is why wrong beliefs cost extra.',
      ),
    ],
    [
      'Cross-entropy',
      `The average cost when p is true and you believe q is the <b>cross-entropy</b>:
= H(p, q) = −Σ p(x)·log q(x)
The truth p decides how often each event happens. The model q decides how much it surprises you.
> Truth: 80% recover. Model: 50%
> H(p, q) = −0.8·ln 0.5 − 0.2·ln 0.5 = 0.69 nats
If q gives 0 to something that does happen, the cost is infinite.`,
      checkQuestion(
        'Which distribution stands inside the logarithm of H(p, q)?',
        'The model q',
        ['The truth p', 'The average of p and q'],
        'Your surprise depends on what you expected, and that is the model q. The truth p stands in front as a weight, because it decides how often each event really happens. With p in both places you get the plain entropy.',
      ),
    ],
    [
      'KL divergence: the extra cost',
      `Even the best model pays H(p). The extra part, caused only by the wrong belief, is the <b>Kullback-Leibler divergence</b>:
= D(p ‖ q) = H(p, q) − H(p) = Σ p(x)·log( p(x)/q(x) )
> From the first example: 1.75 − 1.5 = 0.25 bits
Read D(p ‖ q) as "how much it costs to use q when p is true".`,
      checkQuestion(
        'H(p, q) = 2.1 bits and H(p) = 1.6 bits. What is D(p ‖ q)?',
        '0.5 bits',
        ['3.7 bits', '−0.5 bits'],
        'The KL divergence is the cost with your model minus the cost that nobody can avoid: 2.1 − 1.6 = 0.5 bits. Adding them counts the unavoidable part twice. Subtracting in the wrong order gives a negative value.',
      ),
    ],
    [
      'Never negative, not symmetric',
      `No code beats the best one, so D(p ‖ q) ≥ 0. It is 0 only if p = q. But it is not a distance, because the direction matters:
> p = (1/2, 1/2), q = (1/4, 3/4)
> D(p ‖ q) = 0.21 bits, D(q ‖ p) = 0.19 bits
In D(p ‖ q) the truth p sets the weights. So a model that calls a common event nearly impossible is punished hard. The figure shows D(p ‖ q) in pink and D(q ‖ p) in blue for p = (0.5, 0.5).`,
      checkQuestion(
        'D(p ‖ q) = 0. What do you know?',
        'p and q are the same distribution',
        ['p and q are independent', 'q is uniform'],
        'Zero means that using q costs nothing extra. This happens only when q gives every event its true probability, so p = q. Independence is a different idea: there it is the mutual information that becomes 0.',
      ),
      graphFigure({
        label: 'KL divergence in both directions between a fair coin and a coin with probability q, in bits',
        x: [0, 1],
        y: [0, 1.6],
        curves: [
          [(q) => -1 - 0.5 * Math.log2(q) - 0.5 * Math.log2(1 - q)],
          [(q) => 1 + q * Math.log2(q) + (1 - q) * Math.log2(1 - q), 'var(--blue)', '7 5'],
        ],
        points: [[0.5, 0, 'p = q']],
      }),
    ],
    [
      'Why we train with it',
      `The data come from p, and the model is q. We cannot change H(p), it belongs to the world. So these goals have the same solution:
- lowest cross-entropy
- lowest KL divergence
- <b>maximum likelihood</b>, since the mean of −ln q(xᵢ) over the data is the cross-entropy
> 3 of 4 patients recover. Model 0.5: loss 0.69
> Model 0.75: loss 0.56, the lowest possible`,
      checkQuestion(
        'Why does lowering the cross-entropy also lower the KL divergence?',
        'They differ only by H(p), which the model cannot change',
        ['The KL divergence is always 0', 'Cross-entropy is symmetric in p and q'],
        'Cross-entropy is H(p) plus the KL divergence. H(p) depends only on the data, so it stays fixed during training. Each drop of the cross-entropy must therefore come from the KL part.',
      ),
    ],
    [
      'KL between two bell curves',
      `For two normal distributions there is a ready formula, in nats:
= D = ln(σ₂/σ₁) + (σ₁² + (μ₁ − μ₂)²)/(2σ₂²) − 1/2
Here N(μ₁, σ₁²) is the truth and N(μ₂, σ₂²) the model. With the same σ only the means count:
= D = (μ₁ − μ₂)²/(2σ²)
> N(1, 1) against N(0, 1): D = 1/2
Diffusion models and VAEs, which make images, use this formula in their loss.`,
      checkQuestion(
        'What is D between N(2, 1) and N(0, 1)?',
        '2',
        ['1', '4'],
        'Both variances are 1, so the short formula works: square the difference of the means and divide by 2σ². That is 2²/2 = 2. The value 1 forgets the square, and 4 forgets to divide by 2.',
      ),
    ],
  ],
  problems: [
    () => {
      const p = shuffle([2, 4, 8, 8]),
        q = shuffle([2, 4, 8, 8]),
        bits = q.map(Math.log2),
        value = p.reduce((sum, d, i) => sum + bits[i] / d, 0);
      return numberProblem(
        `Truth p = ${p.map((d) => `1/${d}`).join(', ')}. Model q = ${q.map((d) => `1/${d}`).join(', ')}. What is H(p, q) in bits?`,
        value,
        `The surprises come from the model q: ${bits.join(', ')} bits. Weight them with the truth p: ${p.map((d, i) => `${bits[i]}/${d}`).join(' + ')} = ${fmt(value, 3)}. The truth says how often each result happens, the model says how much it costs.`,
        [2.25, 1.75, value + 0.5],
        3,
      );
    },
    () => {
      const h = randInt(5, 20) / 10,
        d = randInt(1, 9) / 10;
      return numberProblem(
        `A model has cross-entropy ${fmt(h + d)} bits, and the entropy of the truth is ${h} bits. What is the KL divergence in bits?`,
        d,
        `The KL divergence is the extra cost of the model: cross-entropy minus entropy. So ${fmt(h + d)} − ${h} = ${fmt(d)} bits. The other ${h} bits are uncertainty of the world, and even a perfect model pays them.`,
        [2 * h + d, -d, h],
      );
    },
    () => {
      const p = pick([0.1, 0.2, 0.3, 0.6]),
        q = pick([0.05, 0.4, 0.5, 0.7]),
        cross = (a, b) => -a * Math.log(b) - (1 - a) * Math.log(1 - b),
        [a, b] = [-Math.log(q), -Math.log(1 - q)];
      return numberProblem(
        `In truth ${fmt(100 * p)}% of patients fall ill. A model says ${fmt(100 * q)}% for everyone. What is the cross-entropy in nats?`,
        cross(p, q),
        `The model is surprised by −ln ${q} = ${fmt(a, 3)} for "ill" and by −ln ${fmt(1 - q)} = ${fmt(b, 3)} for "healthy". Weight both with the truth: ${p}·${fmt(a, 3)} + ${fmt(1 - p)}·${fmt(b, 3)} = ${fmt(cross(p, q))}.`,
        [cross(q, p), cross(p, p), a],
      );
    },
    () => {
      const m = randInt(0, 5),
        d = randInt(1, 4),
        s = pick([1, 2]);
      return numberProblem(
        `Truth N(${m + d}, ${s ** 2}), model N(${m}, ${s ** 2}). What is the KL divergence in nats?`,
        d ** 2 / (2 * s ** 2),
        `Both variances are ${s ** 2}, so only the distance of the means counts: (${m + d} − ${m})² = ${d ** 2}. Divide by two times the variance: ${d ** 2}/${2 * s ** 2} = ${fmt(d ** 2 / (2 * s ** 2), 3)}. Because of the square, twice the distance costs four times as much.`,
        [d ** 2 / s ** 2, d / (2 * s ** 2), d],
        3,
      );
    },
  ],
});
