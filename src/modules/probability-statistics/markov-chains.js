defineLesson({
  id: 'markov-chains',
  label: 'Markov chains',
  title: 'Only the present matters',
  icon: '<circle cx="9" cy="18" r="6"/><circle cx="31" cy="18" r="6"/><path d="M14 13c4-4 8-4 12 0M26 23c-4 4-8 4-12 0"/>',
  idea: 'In a <b>Markov chain</b> the next state depends only on the current one. A matrix holds all transition probabilities, its powers give the future, and an eigenvector gives the balance.',
  medical:
    'Models of disease stages use yearly transition probabilities between healthy, ill and dead to compare the cost and benefit of treatments.',
  formula: 'πₜ₊₁ = πₜ·P     balance: π = π·P',
  code: `import numpy as np
P = np.array([[.9, .1], [.5, .5]])        # rows: from, columns: to
print(np.linalg.matrix_power(P, 50))      # every row: [0.833 0.167]`,
  reading: READ_STAT110,
  exercise: 'Find the balance of the chain with rows (0.7, 0.3) and (0.6, 0.4).',
  quiz: {
    question: 'What does a language model that sees only the last word correspond to?',
    options: ['A Markov chain on words', 'A transformer', 'A sorted list'],
    why: 'It is the bigram model: the next word depends on the current one only.',
  },
  sections: [
    [
      'The Markov property',
      `= P(next | present, past) = P(next | present)
The weather of tomorrow depends on today, not on last week. If more history matters, put it into the state: "ill for 3 days" can be a state of its own.`,
      checkQuestion(
        'You need the last two days to predict tomorrow. Can it still be a Markov chain?',
        'Yes, use pairs of days as states',
        ['No, never', 'Only with 2 states'],
        'The state must hold everything that matters.',
      ),
    ],
    [
      'The transition matrix',
      `Row i holds the probabilities to go from state i to each state. Every row adds up to 1.
> From healthy: 0.9 stay healthy, 0.1 fall ill
> From ill: 0.5 recover, 0.5 stay ill
= P = ( 0.9 0.1 ; 0.5 0.5 )`,
      checkQuestion(
        'A row reads (0.2, 0.5, ?). What is missing?',
        '0.3',
        ['0.7', '1'],
        'The row must add up to 1.',
      ),
    ],
    [
      'One step',
      `Collect the shares of all states in a row vector π and multiply:
= π_next = π·P
> 100% healthy: (1, 0) → (0.9, 0.1)
> Next: healthy 0.9·0.9 + 0.1·0.5 = 0.86, ill 0.14
After n steps: π·Pⁿ.`,
      checkQuestion(
        'Shares (0.5, 0.5), matrix as above. What is the share of healthy people after one step?',
        '0.70',
        ['0.90', '0.45'],
        '0.5·0.9 + 0.5·0.5.',
      ),
    ],
    [
      'Balance',
      `After many steps the shares stop changing: π = π·P. In balance the flow in both directions is equal:
> healthy·0.1 = ill·0.5, so healthy = 5·ill
> Together 1: healthy 5/6 ≈ 0.83, ill 1/6 ≈ 0.17
π is an eigenvector (from the left) with eigenvalue 1. The start does not matter, as long as every state can be reached and the chain does not run in a strict cycle.`,
      checkQuestion(
        'Flow A → B is 0.2, B → A is 0.2. What is the balance?',
        'Half and half',
        ['All in A', 'It depends on the start'],
        'Equal rates give equal shares.',
      ),
    ],
    [
      'Absorbing states',
      `"Dead" is a state you never leave: its row has a 1 on the diagonal. In the long run everybody ends there. The interesting numbers are the time until then and the time spent in good states. Each year in a state may get a quality weight; the sum is the number of QALYs used in health economics.`,
      checkQuestion(
        'How do you recognise an absorbing state in P?',
        'A 1 on the diagonal',
        ['A row of zeros', 'A column of zeros'],
        'With probability 1 you stay.',
      ),
    ],
    [
      'Where you meet them',
      `- PageRank: a random walk through web pages
- MCMC: a chain built so that its balance is the posterior
- Hidden Markov models: the state is hidden, you see only signals, as in gene finding
- Diffusion models: adding noise step by step is a Markov chain
- Reinforcement learning: a chain with actions and rewards`,
      checkQuestion(
        'In a hidden Markov model, what is hidden?',
        'The state',
        ['The signal', 'The matrix rows'],
        'You infer it from what you observe.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 9) / 10,
        b = randInt(1, 9) / 10,
        x = randInt(2, 8) / 10;
      return numberProblem(
        `P has the rows (${a}, ${fmt(1 - a)}) and (${b}, ${fmt(1 - b)}). Shares (${x}, ${fmt(1 - x)}). Share of state 1 after one step?`,
        x * a + (1 - x) * b,
        `${x}·${a} + ${fmt(1 - x)}·${b}.`,
        [a, x * a, x * a + (1 - x) * (1 - b)],
      );
    },
    () => {
      const p = randInt(1, 4) / 10,
        q = randInt(1, 5) / 10;
      return numberProblem(
        `A → B with ${p}, B → A with ${q}. What is the long-run share of A?`,
        q / (p + q),
        `${q}/(${p} + ${q}).`,
        [p / (p + q) === q / (p + q) ? 0.75 : p / (p + q), q, 1 - p],
      );
    },
    () => {
      const p = pick([0.5, 0.8, 0.9]),
        n = randInt(2, 3);
      return numberProblem(
        `You stay in a state with probability ${p} each day. What is the chance to stay ${n} days in a row?`,
        p ** n,
        `${p} to the power ${n}.`,
        [p * n > 1 ? p / n : p * n, 1 - p, p],
        3,
      );
    },
    () => {
      const q = pick([0.05, 0.1, 0.2, 0.25]);
      return numberProblem(
        `You leave a state with probability ${q} per day. How many days do you stay on average?`,
        1 / q,
        `1/${q}.`,
        [q * 100 === 1 / q ? 15 : q * 100, 1 / (1 - q)],
      );
    },
  ],
});
