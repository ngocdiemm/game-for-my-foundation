defineLesson({
  id: 'policy-gradient',
  label: 'Policy gradient',
  title: 'Do more of what worked',
  icon: '<path d="M5 30h30M9 30v-6M17 30V18M25 30V10"/><path d="M31 22V8M27 12l4-4 4 4"/>',
  idea: 'Instead of learning values and picking the largest, learn the <b>policy</b> itself: a network that gives a probability for each action. If an action turned out better than expected, make it a little more likely. If it was worse, make it less likely. This simple rule is <b>REINFORCE</b>. A <b>baseline</b> makes it less noisy, a <b>critic</b> makes it faster, and <b>PPO</b> keeps the steps small. The same idea trains language models from human feedback.',
  medical:
    'A dose is a number on a scale, not one of a few buttons. A policy can output a mean dose and a spread directly. The hard part is the reward: a policy does exactly what the reward says, not what you meant.',
  formula:
    'loss = − A · ln π(a | s)     A = G − V(s)\nA ≈ r + γ·V(s′) − V(s)     (actor-critic)\nPPO:  max  E[ min( ρ·A , clip(ρ, 0.8, 1.2)·A ) ],   ρ = π_new / π_old',
  code: `# one actor-critic step
dist = torch.distributions.Categorical(logits=actor(s))
a = dist.sample()
s_next, r, done = env_step(a)
target = r + gamma * (1 - done) * critic(s_next).detach()
advantage = target - critic(s)
actor_loss = -dist.log_prob(a) * advantage.detach()
critic_loss = advantage ** 2`,
  reading: [
    'Schulman et al. (2017), Proximal Policy Optimization Algorithms',
    'https://arxiv.org/abs/1707.06347',
  ],
  exercise:
    'Train CartPole from Gymnasium with REINFORCE, first without and then with a baseline. Use 5 random seeds for each and plot all curves. How much calmer is the second group?',
  quiz: {
    question:
      'All returns in a task lie between 90 and 110. REINFORCE without a baseline learns very slowly. Why does a baseline of about 100 help?',
    options: [
      'It shows which actions were better or worse than usual',
      'It makes all rewards larger',
      'It removes the need for exploration',
    ],
    why: 'Without it every action gets a strong push up, the bad ones with 90 as well. After subtracting 100, good actions have positive values and bad ones negative values. The rewards themselves do not grow, and the agent still has to explore.',
  },
  sections: [
    [
      'A policy made of probabilities',
      `Q-learning asks "how good is each action?" and picks the best. Now a network gives the choice directly:
= π(a | s) = probability of action a in state s
A softmax turns its scores into probabilities. The agent draws its action from them, so it explores by itself. Small changes of the weights change the behaviour smoothly. And for a dose the network can give a mean and a spread instead of a list of buttons.
> π(left) = 0.7, π(right) = 0.3: right in about 30 of 100 visits`,
      checkQuestion(
        'Training makes one action more likely in a state. What happens to the other actions there, taken together?',
        'They become less likely',
        ['They stay the same', 'They become more likely too'],
        'The probabilities of all actions in a state must add up to 1. If one goes from 0.5 to 0.7, only 0.3 is left for the rest. So rewarding one action always takes something from the others.',
      ),
    ],
    [
      'Push up what paid off',
      `Nobody tells the agent the right action, and the world cannot be differentiated. But its own probabilities can. So play an episode, add up the return G that followed each action, and minimise
= loss = − G · ln π(a | s)
A large G pushes the probability of a up strongly, a small one only a little. This is <b>REINFORCE</b>.
> π(a | s) = 0.5, G = 2: loss = −2·(−0.693) = 1.39
It looks like cross-entropy, with the action taken as the label and G as its weight.`,
      checkQuestion(
        'An action was followed by a return of exactly G = 0. What does REINFORCE do with its probability?',
        'This experience does not change it',
        ['It pushes it down to 0', 'It pushes it up strongly'],
        'The loss is −G·ln π, so G is the strength of the push. With G = 0 the loss and its gradient are 0. For a push down, the weight would have to be negative.',
      ),
    ],
    [
      'Better than usual?',
      `If all returns are positive, every action is pushed up, also the poor ones. Only chance decides who is pushed most, so learning is noisy. Subtract what is normal in this state, the <b>baseline</b> V(s):
= A = G − V(s)
A is the <b>advantage</b>. Positive: better than usual. Negative: worse.
> V = 11: returns 10 and 12 give A = −1 and A = +1
A baseline that depends only on the state does not change the average gradient. It only makes it less noisy.`,
      checkQuestion(
        'An action gives G = 6, but the state normally brings V(s) = 8. What happens to this action?',
        'It becomes less likely',
        ['It becomes more likely', 'Nothing changes'],
        'Its advantage is 6 − 8 = −2, so it did worse than usual in this state. A negative weight pushes the probability down. Looking only at the positive 6 would reward an action that is below average.',
      ),
    ],
    [
      'Actor and critic',
      `REINFORCE must wait until the episode ends. A second network can judge earlier:
- The <b>actor</b> is the policy π. It chooses.
- The <b>critic</b> learns V(s). It judges.
After a single step the advantage can be estimated by the TD error:
= A ≈ r + γ·V(s′) − V(s)
> r = 1, γ = 0.9, V(s′) = 10, V(s) = 8: A = 1 + 9 − 8 = 2
This is less noisy, but it is biased while the critic is still wrong.`,
      checkQuestion(
        'What is the job of the critic?',
        'To estimate how good a state is',
        ['To choose the action', 'To give the reward'],
        'The critic predicts V(s), and this shows if a step went better or worse than expected. The actor makes the choice, and the reward comes from the environment. After training, only the actor is needed to act.',
      ),
    ],
    [
      'Small steps with PPO',
      `One step that is too large can ruin a policy, and the ruined policy then collects bad data. <b>PPO</b> compares the new policy with the one that collected the data:
= ρ = π_new(a | s) / π_old(a | s)
= maximise min( ρ·A, clip(ρ, 0.8, 1.2)·A )
clip keeps ρ (rho) between 0.8 and 1.2. For a good action there is nothing more to gain above 1.2, so the push stops.
> π_old = 0.4, π_new = 0.6: ρ = 1.5. With A = 2: min(3, 2.4) = 2.4`,
      checkQuestion(
        'A good action (A > 0) already has ρ = 1.4. The limit is 1.2. What does PPO do?',
        'It gives no reason to raise its probability further',
        ['It keeps pushing with full strength', 'It sets its probability to 0'],
        'Above 1.2 the clipped value stays the same, so a higher probability brings no gain and the gradient is 0. The action keeps its probability for now. New data from the new policy can allow another step.',
      ),
      graphFigure({
        label: 'PPO objective for an advantage of 1: it is flat above the ratio 1.2',
        x: [0, 2],
        y: [0, 2],
        curves: [[(r) => r, 'var(--blue-mid)', '6 5'], [(r) => Math.min(r, 1.2)]],
        points: [[1.2, 1.2, 'limit']],
      }),
    ],
    [
      'Be careful what you reward',
      `Language models learn this way too. The policy writes an answer, and a <b>reward model</b>, trained on human comparisons, scores it: reinforcement learning from human feedback (<b>RLHF</b>).
The agent maximises the reward as written, not as meant (<b>reward hacking</b>):
> reward "short hospital stay": patients are sent home too early
> reward "people like the answer": flattery instead of facts
Test for side effects, and keep safety limits outside the reward.`,
      checkQuestion(
        'A policy is rewarded only for short hospital stays. What is the main risk?',
        'It sends patients home before they are well',
        ['It learns nothing, because the reward is too simple', 'It keeps patients longer than needed'],
        'Early discharge raises this reward at once, and nothing in it counts the harm. The policy is not broken: it does what was written. Readmissions and deaths would have to be part of the reward as well.',
      ),
    ],
  ],
  problems: [
    () => {
      const usual = randInt(3, 10);
      const gap = randNonZero(-3, 4);
      const G = usual + gap;
      return textProblem(
        `An action brings the return G = ${G}. The baseline is V(s) = ${usual}. What does the policy gradient do with this action?`,
        gap > 0 ? 'Make it more likely' : 'Make it less likely',
        ['Make it more likely', 'Make it less likely', 'Leave it unchanged'],
        `The advantage is G − V(s) = ${G} − ${usual} = ${fmt(gap)}. It is ${gap > 0 ? 'positive, so the action did better than usual and its probability goes up' : 'negative, so the action did worse than usual and its probability goes down'}. The return alone does not tell you this.`,
      );
    },
    () => {
      const p = pick([0.2, 0.5, 0.8]);
      const A = randNonZero(-3, 4);
      const log = Math.log(p);
      const show = (v, digits) => (v < 0 ? `(${fmt(v, digits)})` : fmt(v, digits));
      return numberProblem(
        `The action had probability ${p}, with ln ${p} ≈ ${fmt(log, 3)}. The advantage is ${fmt(A)}. What is the loss −A·ln π?`,
        -A * log,
        `Multiply first: ${show(A)}·${show(log, 3)} ≈ ${fmt(A * log)}. Then turn the sign: ${fmt(-A * log)}. The logarithm of a probability below 1 is negative, so a ${A > 0 ? 'positive advantage gives a positive' : 'negative advantage gives a negative'} loss here.`,
        [A * log, -log, A * p],
      );
    },
    () => {
      const r = randInt(-1, 4);
      const g = pick([0.5, 0.9]);
      const next = randInt(2, 10);
      const now = randInt(1, 9);
      const A = r + g * next - now;
      return numberProblem(
        `Actor-critic: r = ${fmt(r)}, γ = ${g}, V(s′) = ${next}, V(s) = ${now}. What is the estimated advantage?`,
        A,
        `After the step the outlook is r + γ·V(s′) = ${fmt(r)} + ${g}·${next} = ${fmt(r + g * next)}. Before the step the critic expected ${now}. The difference is ${fmt(r + g * next)} − ${now} = ${fmt(A)}. The next value must be discounted, as it lies one step ahead.`,
        [r + g * next, r + next - now, r - now],
      );
    },
    () => {
      const [before, after] = pick([
        [0.4, 0.44],
        [0.5, 0.55],
        [0.2, 0.3],
        [0.5, 0.75],
        [0.4, 0.8],
      ]);
      const A = randInt(1, 5);
      const ratio = after / before;
      const isClipped = ratio > 1.2;
      const value = Math.min(ratio, 1.2) * A;
      return numberProblem(
        `PPO with the limits 0.8 and 1.2: π_old = ${before}, π_new = ${after}, A = ${A}. What is min(ρ·A, clip(ρ)·A)?`,
        value,
        `The ratio is ρ = ${after}/${before} = ${fmt(ratio)}. ${isClipped ? `That is above 1.2, so it is cut to 1.2, and the smaller product counts: 1.2·${A} = ${fmt(value)}. Raising the probability this far earns nothing extra.` : `That lies between 0.8 and 1.2, so nothing is cut: ${fmt(ratio)}·${A} = ${fmt(value)}. The limit matters only for larger changes.`}`,
        [isClipped ? ratio * A : 1.2 * A, after * A, A],
      );
    },
  ],
});
