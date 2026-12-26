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
    why: 'In such a model the next word depends only on the current word, not on the earlier ones. That is exactly the Markov property, with words as states. It is called a bigram model. A transformer looks at many earlier words.',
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
        'The state may be anything, as long as it holds all that matters for the next step. If you use "yesterday and today" as one state, the next state depends only on this pair. The price is a larger number of states.',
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
        'From any state you must go somewhere, even if it is back to the same state. So each row adds up to 1, and the missing part is 1 − 0.2 − 0.5 = 0.3. The 0.7 is only the sum of the known entries.',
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
        'Healthy people come from two groups. Of the 0.5 healthy, 90% stay healthy: 0.45. Of the 0.5 ill, 50% recover: 0.25. Together 0.45 + 0.25 = 0.70. Stopping at 0.45 forgets those who recovered.',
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
        'In balance, as many move from A to B as back. With equal rates this only works if both places hold the same share, so each has one half. The start does not matter, because any extra share slowly moves over.',
      ),
    ],
    [
      'Absorbing states',
      `"Dead" is a state you never leave: its row has a 1 on the diagonal. In the long run everybody ends there. The interesting numbers are the time until then and the time spent in good states. Each year in a state may get a quality weight; the sum is the number of QALYs used in health economics.`,
      checkQuestion(
        'How do you recognise an absorbing state in P?',
        'A 1 on the diagonal',
        ['A row of zeros', 'A column of zeros'],
        'Entry (i, i) is the probability of staying in state i. If it is 1, you stay for ever. The rest of the row is then 0, but a full row of zeros is impossible, because each row must add up to 1.',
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
        'You see only signals that depend on the state, for example symptoms or DNA letters. The state behind them, like "ill" or "inside a gene", is not observed. You must work it out from the signals.',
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
        `State 1 receives people from both states. From state 1: ${x}·${a} = ${fmt(x * a)}. From state 2: ${fmt(1 - x)}·${b} = ${fmt((1 - x) * b)}. Together: ${fmt(x * a + (1 - x) * b)}. Counting only those who stay in state 1 leaves out the second part.`,
        [a, x * a, x * a + (1 - x) * (1 - b)],
      );
    },
    () => {
      const p = randInt(1, 4) / 10,
        q = randInt(1, 5) / 10;
      return numberProblem(
        `A → B with ${p}, B → A with ${q}. What is the long-run share of A?`,
        q / (p + q),
        `In balance both flows are equal: A·${p} = B·${q}. This gives A = ${q}/(${p} + ${q}) = ${fmt(q / (p + q))}. ${p === q ? 'Both ways are equally likely, so each state holds one half.' : `The share of A grows with the way into A, so ${q} stands on top, not ${p}.`}`,
        [p / (p + q) === q / (p + q) ? 0.75 : p / (p + q), q, 1 - p],
      );
    },
    () => {
      const p = pick([0.5, 0.8, 0.9]),
        n = randInt(2, 3);
      return numberProblem(
        `You stay in a state with probability ${p} each day. What is the chance to stay ${n} days in a row?`,
        p ** n,
        `You must stay on each of the ${n} days, and each day is a new independent chance. So multiply ${n} times: ${n === 2 ? `${p}·${p}` : `${p}·${p}·${p}`} = ${fmt(p ** n, 3)}. The chance gets smaller with every extra day.`,
        [p * n > 1 ? p / n : p * n, 1 - p, p],
        3,
      );
    },
    () => {
      const q = pick([0.05, 0.1, 0.2, 0.25]);
      return numberProblem(
        `You leave a state with probability ${q} per day. How many days do you stay on average?`,
        1 / q,
        `If a share of ${q} leaves each day, the average stay is one divided by this share: 1/${q} = ${fmt(1 / q)} days. The smaller the chance to leave, the longer you stay.`,
        [q * 100 === 1 / q ? 15 : q * 100, 1 / (1 - q)],
      );
    },
  ],
});
