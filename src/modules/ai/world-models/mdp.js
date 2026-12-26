defineLesson({
  id: 'mdp',
  label: 'MDP, rewards',
  title: 'Decisions that change the future',
  icon: '<circle cx="9" cy="26" r="5"/><circle cx="31" cy="26" r="5"/><circle cx="20" cy="8" r="5"/><path d="M12 22 17 12M23 12l5 10M14 26h12"/>',
  idea: 'A <b>Markov decision process</b> has states, actions, transitions and rewards. The <b>Bellman equation</b> says: the value of now is the reward plus the discounted value of next. <b>Q-learning</b> learns this from experience.',
  medical:
    'Choosing doses in intensive care is a chain of decisions. Learning from old records is risky: you never see what the other dose would have done.',
  formula: 'checkQuestion(s, a) = r + γ·max checkQuestion(s′, a′)',
  code: `target = r + gamma * Q[s_next].max()
Q[s, a] += alpha * (target - Q[s, a])     # Q-learning`,
  reading: [
    'Reinforcement Learning: An Introduction (free book by Sutton and Barto)',
    'http://incompleteideas.net/book/the-book-2nd.html',
  ],
  exercise: 'Solve a 4 × 4 grid world with value iteration on paper or in Python.',
  quiz: {
    question: 'γ = 0. How does the agent behave?',
    options: ['It cares only about the next reward', 'It plans forever', 'It acts at random'],
    why: 'All later rewards are multiplied by 0.',
  },
  sections: [
    [
      'The five parts',
      `- States s: what the situation is
- Actions a: what you can do
- Transitions P(s′ | s, a): what happens then
- Rewards r: how good that was
- Discount γ: how much later rewards count
A policy π says which action to take in each state. The goal is the policy with the highest expected total reward.`,
      checkQuestion(
        'What does a policy do?',
        'It chooses an action for each state',
        ['It gives rewards', 'It predicts the next state'],
        'That is what the agent learns.',
      ),
    ],
    [
      'The return',
      `= G = r₁ + γ·r₂ + γ²·r₃ + ...
> Rewards 1, 0, 10 with γ = 0.9: 1 + 0 + 8.1 = 9.1
γ near 1 looks far ahead, about 1/(1 − γ) steps.`,
      checkQuestion(
        'Reward 10 comes two steps later, γ = 0.5. What is it worth now?',
        '2.5',
        ['5', '10'],
        '0.5²·10.',
      ),
    ],
    [
      'Values',
      `V(s) is the expected return from state s. checkQuestion(s, a) is the expected return if you take action a first. If you know Q, acting is easy: take the action with the largest Q.
> checkQuestion(rest) = 4, checkQuestion(walk) = 7: walk`,
      checkQuestion(
        'Q-values: left 2, right 5, wait 3. What does a greedy agent do?',
        'Right',
        ['Left', 'Wait'],
        'It takes the largest value.',
      ),
    ],
    [
      'The Bellman equation',
      `The value now is the next reward plus the discounted value of the next state:
= V(s) = max over a of ( r + γ·V(s′) )
> r = 2, γ = 0.9, V(s′) = 10: 2 + 9 = 11
Apply this to all states again and again (value iteration) and the values settle. It is dynamic programming.`,
      checkQuestion('r = 1, γ = 0.5, V(s′) = 6. What is the value?', '4', ['7', '3.5'], '1 + 3.'),
    ],
    [
      'Learning by trying',
      `Without knowing the transitions, learn from single experiences:
= Q ← Q + α·( r + γ·max checkQuestion(s′, a′) − Q )
> Q = 5, target 9, α = 0.5: new Q = 7
You must also try actions that look bad (exploration), for example at random in 10% of cases. Deep Q-networks replace the table by a neural network.`,
      checkQuestion(
        'An agent never explores. What is the risk?',
        'It misses better actions',
        ['It learns too fast', 'γ becomes 1'],
        'It repeats what looked good first.',
      ),
    ],
    [
      'With or without a model',
      `- Model-free: learn Q or the policy directly. Simple, but needs very many trials.
- Model-based: learn a world model first and practise in imagination. Needs fewer real trials.
With patients you cannot explore freely. Offline reinforcement learning uses only old data and must stay near what doctors really did.`,
      checkQuestion(
        'Which approach needs fewer real trials?',
        'Model-based',
        ['Model-free', 'Both the same'],
        'Imagined trials are free.',
      ),
    ],
  ],
  problems: [
    () => {
      const r = [randInt(0, 3), randInt(0, 5), randInt(1, 8)],
        g = pick([0.5, 0.9]);
      return numberProblem(
        `Rewards ${r.join(', ')} and γ = ${g}. What is the return?`,
        r[0] + g * r[1] + g * g * r[2],
        `${r[0]} + ${g}·${r[1]} + ${fmt(g * g)}·${r[2]}.`,
        [r[0] + r[1] + r[2], g * (r[0] + r[1] + r[2])],
      );
    },
    () => {
      const r = randInt(-2, 5),
        v = randInt(2, 20),
        g = pick([0.5, 0.9, 0.8]);
      return numberProblem(
        `r = ${fmt(r)}, γ = ${g}, V(s′) = ${v}. What is the Bellman target?`,
        r + g * v,
        `${fmt(r)} + ${g}·${v}.`,
        [r + v, g * (r + v), g * v + (r ? 0 : 3)],
      );
    },
    () => {
      const q = randInt(0, 8),
        t = q + randNonZero(-4, 6),
        a = pick([0.1, 0.5]);
      return numberProblem(
        `Q = ${q}, target ${fmt(t)}, α = ${a}. What is the new Q?`,
        q + a * (t - q),
        `${q} + ${a}·(${fmt(t - q)}).`,
        [t, a * t, q + t],
      );
    },
    () => {
      const g = pick([0.9, 0.95, 0.98, 0.99]);
      return numberProblem(
        `γ = ${g}. About how many steps does the agent look ahead?`,
        1 / (1 - g),
        `1/(1 − ${g}).`,
        [g * 100, 10 === Math.round(1 / (1 - g)) ? 5 : 10],
        0,
      );
    },
  ],
});
