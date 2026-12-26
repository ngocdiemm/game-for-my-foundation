defineLesson({
  id: 'q-learning',
  label: 'Q-learning',
  title: 'Learn from each surprise',
  icon: '<path d="M5 6h30v24H5ZM5 14h30M5 22h30M15 6v24M25 6v24"/><path d="m17 18 2 2 4-4"/>',
  idea: 'Q-learning keeps an estimate <b>Q(s, a)</b> of how good each action is in each state. After each step it compares the estimate with what really happened. The difference is the <b>temporal-difference error</b>, a measure of surprise, and the estimate moves a little towards it. The agent must also <b>explore</b>, or it never finds out what it misses. Deep Q-networks replace the table by a neural network.',
  medical:
    'Researchers have applied Q-learning to intensive care records to suggest fluids and blood pressure drugs in sepsis. The policy was never tried while learning, so its estimates for unusual doses may be far too optimistic.',
  formula: 'δ = r + γ·max Q(s′, a′) − Q(s, a)\nQ(s, a) ← Q(s, a) + α·δ',
  code: `q = online(s).gather(1, a)                       # a, r, done: shape (batch, 1)
with torch.no_grad():
    best_next = target_net(s_next).max(1, keepdim=True).values
    target = r + gamma * (1 - done) * best_next
loss = F.smooth_l1_loss(q, target)`,
  reading: [
    'Mnih et al. (2015), Human-level control through deep reinforcement learning',
    'https://doi.org/10.1038/nature14236',
  ],
  exercise:
    'Solve FrozenLake from Gymnasium with a Q table. Compare ε = 0, ε = 0.1 and an ε that falls from 1 to 0.05. Plot the success rate over the episodes.',
  quiz: {
    question:
      'Q-learning on old hospital records gives a very high Q to a dose that doctors almost never used. What is the best reading?',
    options: [
      'The value is mostly a guess, since hardly any data support it',
      'The doctors overlooked the best treatment',
      'The learning rate was too small',
    ],
    why: 'With few examples the estimate can be far off, and the max in the target prefers values that are too high. Nobody can try the dose to correct it. A high number without data is a warning, not a discovery.',
  },
  sections: [
    [
      'A table of advice',
      `Q(s, a) says how much total reward to expect if you take action a in state s and act well afterwards. For small problems, write it as a table: one row per state, one column per action. At the start all entries are 0, because nothing is known.
> state "thirsty": Q(drink) = 5, Q(wait) = 1, so drink
Learning means correcting the entries. Once they are right, reading the row gives the best action. No model of the world is needed.`,
      checkQuestion(
        'A problem has 5 states and 3 actions in each state. How many numbers does the Q table hold?',
        '15',
        ['8', '5'],
        'Each state needs its own value for each action. That gives 5 rows with 3 entries, so 5·3 = 15. Adding 5 + 3 = 8 counts the rows and columns, not the cells.',
      ),
    ],
    [
      'The surprise',
      `You act, get the reward r and land in state s′. Compare what you now believe with what you believed before:
= δ = r + γ·max Q(s′, a′) − Q(s, a)
δ (delta) is the <b>temporal-difference error</b>, or TD error. Positive means better than expected. Then correct by a small share α:
= Q(s, a) ← Q(s, a) + α·δ
> r = 1, γ = 0.9, best next Q = 10, old Q = 8
> δ = 1 + 9 − 8 = 2. With α = 0.1 the new Q is 8.2
α is small because one lucky try proves little.`,
      checkQuestion(
        'r = 2, γ = 0.5, the best next Q is 4, and the old Q is 3. What is the TD error?',
        '1',
        ['4', '3'],
        'The new view is reward plus discounted future: 2 + 0.5·4 = 4. The old belief was 3, so the surprise is 4 − 3 = 1. Stopping at 4 gives the target, and 3 comes from forgetting the discount.',
      ),
    ],
    [
      'Dare to try',
      `If you always take the action that looks best now, you never test the others. <b>ε-greedy</b> is a simple cure (ε is epsilon):
- with probability ε, take a random action
- otherwise take the action with the largest Q
The random draw can also hit the best action:
= P(best) = 1 − ε + ε/n   for n actions
> ε = 0.1, n = 4: 0.9 + 0.025 = 0.925
Often ε starts near 1 and falls while the agent learns.`,
      checkQuestion(
        'ε = 0.2 and there are 2 actions. How likely is it that the agent takes the action with the larger Q?',
        '0.9',
        ['0.8', '0.2'],
        'In 80% of the cases it chooses the better one on purpose. In the other 20% it draws at random, and half of these draws hit it as well: 0.8 + 0.2/2 = 0.9. The answer 0.8 forgets those lucky draws.',
      ),
    ],
    [
      'Act one way, learn another',
      `While learning, the agent sometimes acts at random. Yet the target uses max Q(s′, a′), the best next action, even if the agent then does something else. So it learns about the greedy policy while following another one. This is called <b>off-policy</b> learning.
> next state: Q(left) = 6, Q(right) = 2, and the agent explores "right"
> the target still uses 6
The benefit: you can learn from old experience, or from someone else's.`,
      checkQuestion(
        'In the next state the Q-values are 3 and 7. The agent explores and takes the action with 3. Which value goes into the Q-learning target?',
        '7',
        ['3', '5'],
        'The target asks how good the next state is if you act as well as possible from there, so it takes the maximum, 7. The random try is only for gathering experience. A method that used 3 would be on-policy.',
      ),
    ],
    [
      'Deep Q-networks',
      `A table for all possible images is impossible. A <b>deep Q-network</b> (DQN) takes the state as input and gives one Q-value per action. The loss is the squared TD error. In 2015 this learned Atari games from the screen. Two tricks keep it stable:
- <b>Replay memory</b>: store experiences and train on a random mix, since neighbours in time are too alike.
- <b>Target network</b>: compute the target with an older copy that is refreshed now and then.`,
      checkQuestion(
        'Why does a DQN compute its targets with an older copy of the network?',
        'So that the target does not move with every training step',
        ['So that the agent explores more', 'So that fewer rewards are needed'],
        'The target contains Q-values of the network itself. If they change after each step, the network chases its own tail and the values can grow without limit. A copy that stands still for a while gives a steady goal.',
      ),
    ],
    [
      'Old patient records',
      `Off-policy learning sounds perfect for hospital data: learn better treatment without experiments. But the max looks for the <b>highest</b> estimate, and for rarely used doses the estimates are guesses. Guesses that are too high win. In a game, trying the action would correct this. Here nobody tries.
Also, sicker patients get stronger drugs, so the drug may look harmful. Careful methods stay close to what doctors did, and a trial must confirm any advice.`,
      checkQuestion(
        'Which recommendation from offline Q-learning deserves the most distrust?',
        'A dose with a high Q that hardly appears in the records',
        ['A dose that doctors often gave, with a middle Q', 'A dose with a low Q that was used often'],
        'Few examples make an estimate unreliable, and taking the maximum picks out the ones that are too high. Values for common doses rest on many patients. They can be biased as well, but they are not pure guesses.',
      ),
    ],
  ],
  problems: [
    () => {
      const r = randInt(-2, 4);
      const g = pick([0.5, 0.9]);
      const next = randInt(2, 10);
      const q = randInt(1, 9);
      const target = r + g * next;
      const delta = target - q;
      const sign =
        delta > 1e-9 ? 'better than expected' : delta < -1e-9 ? 'worse than expected' : 'just as expected';
      return numberProblem(
        `r = ${fmt(r)}, γ = ${g}, the best next Q is ${next}, and the old Q is ${q}. What is the TD error?`,
        delta,
        `The target is reward plus discounted future: ${fmt(r)} + ${g}·${next} = ${fmt(target)}. Subtract the old belief: ${fmt(target)} − ${q} = ${fmt(delta)}. So the step went ${sign}. The target alone, ${fmt(target)}, is not yet the error.`,
        [target, r + next - q, -delta],
      );
    },
    () => {
      const q = randInt(2, 9);
      const delta = randNonZero(-5, 5);
      const a = pick([0.1, 0.2, 0.5]);
      return numberProblem(
        `The old Q is ${q}, the TD error is ${fmt(delta)}, and α = ${a}. What is the new Q?`,
        q + a * delta,
        `Only a share α of the surprise is used: ${a}·${delta < 0 ? `(${fmt(delta)})` : delta} = ${fmt(a * delta)}. Add it to the old value: ${q} + ${fmt(a * delta)} = ${fmt(q + a * delta)}. Adding the whole error would trust a single experience too much.`,
        [q + delta, q - a * delta, a * delta],
      );
    },
    () => {
      const e = pick([0.1, 0.2, 0.4]);
      const n = pick([2, 4, 5]);
      return numberProblem(
        `An ε-greedy agent has ε = ${e} and ${n} actions. With which probability does it take the action with the largest Q?`,
        1 - e + e / n,
        `On purpose it takes this action with probability 1 − ${e} = ${fmt(1 - e)}. A random draw hits it in 1 of ${n} cases, which adds ${e}/${n} = ${fmt(e / n, 3)}. The sum is ${fmt(1 - e + e / n, 3)}. Leaving out the second part is a common mistake.`,
        [1 - e, e / n, e],
        3,
      );
    },
    () => {
      const best = randInt(6, 10);
      const taken = randInt(1, 5);
      const r = randInt(0, 4);
      const g = pick([0.5, 0.9]);
      return numberProblem(
        `Reward r = ${r}, γ = ${g}. In the next state the Q-values are ${best} and ${taken}, and the agent explores the action with ${taken}. What is the Q-learning target?`,
        r + g * best,
        `Q-learning assumes the best next action, whatever the agent really does. The larger value is ${best}, so the target is ${r} + ${g}·${best} = ${fmt(r + g * best)}. Using ${taken} would judge the random try instead of the best plan.`,
        [r + g * taken, r + best, r + (g * (best + taken)) / 2],
      );
    },
  ],
});
