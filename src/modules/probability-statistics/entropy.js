defineLesson({
  id: 'entropy',
  label: 'Entropy',
  title: 'How surprised will you be?',
  icon: '<path d="M5 29h30M7 29C9 12 14 7 20 7s11 5 13 22"/><path d="M20 12v8M20 24v1"/>',
  idea: 'Rare events surprise us, common ones do not. The <b>surprise</b> of an event is −log p. <b>Entropy</b> is the average surprise, so it measures how uncertain you are before you look. <b>Mutual information</b> tells how much of that uncertainty another variable removes.',
  medical:
    'A good diagnostic test lowers the uncertainty about the disease. Mutual information measures by how much, in bits.',
  formula: 'surprise = −log₂ p     H(X) = −Σ p(x)·log₂ p(x)     I(X, Y) = H(Y) − H(Y | X)',
  code: `import numpy as np
p = np.array([0.5, 0.25, 0.25])
surprise = -np.log2(p)          # 1, 2, 2 bits
H = (p * surprise).sum()        # 1.5 bits
H_nats = H * np.log(2)          # 1.04 nats`,
  reading: [
    'Shannon (1948), A Mathematical Theory of Communication',
    'https://doi.org/10.1002/j.1538-7305.1948.tb01338.x',
  ],
  exercise:
    'Take the blood group shares of your country and compute the entropy in bits. Compare it with four equally common groups.',
  quiz: {
    question:
      'A rare side effect would be a huge surprise. Why is the entropy of "side effect: yes or no" still small?',
    options: [
      'The large surprise is weighted with its tiny probability',
      'Entropy leaves out rare events',
      'Rare events have a surprise of 0',
    ],
    why: 'Entropy is an average over all outcomes. Nearly always you see "no", which hardly surprises you. The huge surprise of "yes" does count, but so seldom that it adds little to the average.',
  },
  sections: [
    [
      'Surprise',
      `Snow in January tells you little, snow in July is news. The less probable an event, the larger its <b>surprise</b>:
= surprise = −log₂ p = log₂(1/p)
> p = 1: surprise 0, you knew it before
> p = 1/2: surprise 1
> p = 1/8: surprise 3, because 2·2·2 = 8
Why a logarithm? For independent events the probabilities multiply, and the log turns this into a sum. So their surprises simply add up.`,
      checkQuestion(
        'An event has probability 1/4. What is its surprise −log₂ p?',
        '2',
        ['4', '0.25'],
        'Ask how often you must multiply 2 by itself to reach 1/p. Here 1/p = 4 and 2·2 = 4, so the surprise is 2. The value 4 forgets the logarithm, and 0.25 is only the probability.',
      ),
    ],
    [
      'Bits and nats',
      `The base of the logarithm sets the unit, like metres and feet.
- log₂ gives <b>bits</b>. One bit is the answer to one fair yes/no question.
- ln gives <b>nats</b>. Machine learning uses them, because ln has the simplest derivative.
= nats = bits·ln 2 ≈ bits·0.693
> p = 1/8: 3 bits, or 3·0.693 = 2.08 nats
The surprise is the same, only the unit differs.`,
      checkQuestion(
        'A surprise is 2 bits. How many nats is that?',
        '1.39',
        ['2.89', '2'],
        'One bit is about 0.693 nats, so multiply: 2·0.693 = 1.39. A nat is the larger unit, so you need fewer of them. The value 2.89 comes from dividing instead of multiplying.',
      ),
    ],
    [
      'Entropy: the average surprise',
      `Before you look, you do not know which surprise you will get. Its expected value is the <b>entropy</b>:
= H(X) = −Σ p(x)·log₂ p(x)
Each surprise is weighted with its own probability.
> Three results with p = 1/2, 1/4, 1/4
> Surprises: 1, 2 and 2 bits
> H = 0.5·1 + 0.25·2 + 0.25·2 = 1.5 bits
An outcome with p = 0 never happens and adds 0.`,
      checkQuestion(
        'Four results have p = 1/2, 1/4, 1/8, 1/8. What is the entropy?',
        '1.75 bits',
        ['2.25 bits', '2 bits'],
        'The surprises are 1, 2, 3 and 3 bits. Weight each one with its probability: 0.5 + 0.5 + 0.375 + 0.375 = 1.75. A plain average gives 2.25, but it treats rare results as if they were as common as the others.',
      ),
    ],
    [
      'Most uncertain: all equal',
      `If one result is certain, H = 0. H is largest when all K results are equally likely, because then nothing helps you to guess:
= largest H = log₂ K
> 2 equal results: 1 bit
> 4 equal results: 2 bits
The figure shows a yes/no variable. The top is at p = 0.5. At p = 0.1 the entropy is only 0.47 bits, since "no" is a safe guess.`,
      checkQuestion(
        'What is the largest possible entropy with 8 results?',
        '3 bits',
        ['8 bits', '1 bit'],
        'Uncertainty is greatest when all 8 results are equally likely. Then each has the surprise log₂ 8 = 3, and so has the average. In other words, three fair yes/no questions are enough to find one of 8 results.',
      ),
      graphFigure({
        label: 'Entropy of a yes/no variable against the probability of yes',
        x: [0, 1],
        y: [0, 1.2],
        curves: [[(p) => -p * Math.log2(p) - (1 - p) * Math.log2(1 - p)]],
        points: [
          [0.5, 1, '1 bit'],
          [0.1, 0.469, '0.47', 'var(--blue)'],
        ],
      }),
    ],
    [
      'What is left after a test',
      `<b>Conditional entropy</b> H(Y | X) is the uncertainty about Y that is left, on average, when you know X:
= H(Y | X) = Σ p(x)·H(Y | X = x)
> X is a test, Y the disease. 40% test positive, and half of them are ill: 1 bit left
> 60% test negative, and all of them are healthy: 0 bits left
> H(Y | X) = 0.4·1 + 0.6·0 = 0.4 bits
On average, knowing X never raises the uncertainty.`,
      checkQuestion(
        'A perfect test X always shows the true disease state Y. What is H(Y | X)?',
        '0',
        ['H(Y)', '1 bit'],
        'After a perfect test you know the disease state for sure. A certain answer has no surprise, so no uncertainty is left in any group. H(Y) would be left over only if the test told you nothing.',
      ),
    ],
    [
      'Mutual information',
      `How much did X tell you about Y? Take the uncertainty before minus the uncertainty after:
= I(X, Y) = H(Y) − H(Y | X)
> In the test example 20% are ill: H(Y) = 0.72 bits
> I = 0.72 − 0.40 = 0.32 bits
<b>Mutual information</b> is the same in both directions. It is 0 exactly when X and Y are independent. Unlike correlation it also notices curved relations.`,
      checkQuestion(
        'X and Y are independent. What is their mutual information?',
        '0',
        ['H(Y)', 'A negative number'],
        'If the variables are independent, knowing X changes nothing about Y. The uncertainty before and after is the same, so the difference is 0. It cannot be negative, because on average knowledge never adds uncertainty.',
      ),
    ],
  ],
  problems: [
    () => {
      const k = randInt(2, 7),
        n = 2 ** k;
      return numberProblem(
        `An event has probability 1/${n}. What is its surprise in bits?`,
        k,
        `The surprise is −log₂(1/${n}) = log₂ ${n}. You must multiply ${k} twos to get ${n}, so the answer is ${k} bits. The logarithm asks for the exponent, not for the number ${n} itself.`,
        [n, 1 / n, k + 1],
        3,
      );
    },
    () => {
      const p = pick([0.05, 0.1, 0.2, 0.25, 0.3, 0.4]),
        q = 1 - p,
        a = -Math.log2(p),
        b = -Math.log2(q);
      return numberProblem(
        `${fmt(100 * p)}% of patients have a disease. What is the entropy of "ill or healthy" in bits?`,
        p * a + q * b,
        `The surprise is ${fmt(a)} bits for "ill" and ${fmt(b)} bits for "healthy". Weight each with its probability: ${p}·${fmt(a)} + ${fmt(q)}·${fmt(b)} = ${fmt(p * a + q * b)}. It is below 1 bit, because "healthy" is the better guess.`,
        [(a + b) / 2, p * a, 1],
      );
    },
    () => {
      const k = randInt(2, 6),
        n = 2 ** k;
      return numberProblem(
        `${n} diagnoses are equally likely. What is the entropy in bits?`,
        k,
        `Every diagnosis has probability 1/${n}, so each one has the same surprise log₂ ${n} = ${k} bits. The average of equal numbers is that number: ${k} bits. This is also the largest entropy possible with ${n} results.`,
        [n, n / 2, 1 / n],
        3,
      );
    },
    () => {
      const h = randInt(60, 100) / 100,
        c = randInt(10, 50) / 100;
      return numberProblem(
        `Before a test the uncertainty about a disease is ${h} bits. After the test ${c} bits are left on average. What is the mutual information in bits?`,
        h - c,
        `Mutual information is what the test removed: uncertainty before minus uncertainty after. That is ${h} − ${c} = ${fmt(h - c)} bits. The ${c} bits are what you still do not know, so they are not the gain.`,
        [c, h + c, h],
      );
    },
  ],
});
