defineLesson({
  id: 'latent-planning',
  label: 'Planning',
  title: 'Imagine, act, look again',
  icon: '<path d="M6 28c4-12 8-14 13-10s9 0 13-10"/><path d="M27 7l6 0 0 6"/><circle cx="6" cy="28" r="2.5"/>',
  idea: 'With a world model, planning is a search: imagine many action sequences, score where each one ends, and take the best. <b>Model predictive control</b> carries out only the first action, looks at the real world and plans again. That corrects errors of the model, such as an unknown current. A short <b>horizon</b> is greedy and gets stuck at walls. A long one costs more and trusts the model for longer.',
  medical:
    'An artificial pancreas works like this: predict the glucose for several insulin doses, give the best dose now, measure again in a few minutes and replan. Hard safety limits stay outside the learned model.',
  formula:
    'a* = argmin  ‖ ẑ_H − z_goal ‖ ,   ẑₜ₊₁ = predictor( ẑₜ , aₜ )\ncost per decision  =  horizon · candidates · rounds',
  code: `# cross-entropy method in latent space
mu, std = torch.zeros(H, A), torch.ones(H, A)
z0, z_goal = encoder(image), encoder(goal_image)
for _ in range(rounds):
    actions = mu + std * torch.randn(K, H, A)
    z = z0.expand(K, -1)
    for t in range(H):
        z = predictor(z, actions[:, t])        # imagine
    cost = (z - z_goal).abs().sum(-1)
    elite = actions[cost.topk(n_elite, largest=False).indices]
    mu, std = elite.mean(0), elite.std(0)
act(mu[0])                                     # one real step, then replan`,
  reading: [
    'Assran et al. (2025), V-JEPA 2: Self-Supervised Video Models Enable Understanding, Prediction and Planning',
    'https://arxiv.org/abs/2506.09985',
  ],
  exercise:
    'Write a cross-entropy planner for the Pendulum environment in Gymnasium with the true dynamics. Then replace the dynamics by a small learned network. How much worse does it get, and does replanning help?',
  quiz: {
    question:
      'A robot plans 20 steps with a slightly wrong world model. Which change helps most at no extra training cost?',
    options: [
      'Carry out the first step only, look again and replan',
      'Carry out all 20 steps as fast as possible',
      'Plan 200 steps ahead',
    ],
    why: 'New observations reset the error before it can grow. A longer plan with the same model only adds more error.',
  },
  sections: [
    [
      'Planning is search',
      `You know where you are (z₀) and where you want to be (z_goal). The world model tells you where an action sequence ends. So try many sequences in imagination and choose the best:
= a* = argmin ‖ ẑ_H − z_goal ‖
H is the <b>horizon</b>, the number of imagined steps.`,
      checkQuestion(
        'What does H stand for in planning?',
        'The number of imagined steps',
        ['The height of the goal', 'The number of robots'],
        'It is called the horizon.',
      ),
    ],
    [
      'Why in latent space?',
      `The goal can be a photo: "the cup stands here". Encode it, and compare vectors instead of pixels. A shadow on the table should not matter. If the encoder forgot something important, however, the planner cannot see it either.`,
      checkQuestion(
        'Why compare latent vectors and not photos?',
        'Shadows and noise should not count',
        ['Photos cannot be stored', 'Vectors are always right'],
        'The encoder keeps what matters, if it was trained well.',
      ),
    ],
    [
      'The cross-entropy method',
      `Random plans are mostly bad. So improve them in rounds:
- Draw K action sequences around a mean.
- Imagine all of them and keep the best few, the <b>elite</b>.
- Move the mean to the elite and draw again.
= imagined steps = horizon · candidates · rounds
> H = 5, K = 100, 4 rounds: 2,000 calls of the predictor`,
      checkQuestion('H = 4, K = 50, 5 rounds. How many predictor calls?', '1,000', ['59', '200'], '4·50·5.'),
    ],
    [
      'Horizon',
      `- <b>Too short</b>: the planner is greedy. It runs straight at the goal and gets stuck behind a wall.
- <b>Too long</b>: more to compute, and small errors of the model add up.
> A wall needs a detour of 4 steps. With H = 2 the detour looks like a mistake.`,
      checkQuestion(
        'A wall needs a detour of 6 steps, H = 3. What happens?',
        'The planner gets stuck',
        ['It finds the detour', 'It plans too slowly'],
        'The gain of the detour lies beyond its horizon.',
      ),
    ],
    [
      'Look again: model predictive control',
      `Carry out only the first action. Then observe, and plan from the new state. This loop is <b>model predictive control</b> (MPC). The world pushes the boat aside? The next plan already starts from the true position.
> Error per step 0.2, plan of 10 steps without looking: up to 2.0 away
> Look after each step: about 0.2 away`,
      checkQuestion(
        'How much of its plan does MPC carry out before it looks again?',
        'Only the first action',
        ['All of it', 'None'],
        'Then it plans again from the true state.',
      ),
    ],
    [
      'Where research stands',
      `V-JEPA 2 was pretrained on video without actions. Then an action-conditioned predictor was trained on less than 62 hours of robot data, and a robot arm could pick and place objects in new rooms by planning towards a goal image.
Open questions: long tasks with many stages, uncertainty (several futures are possible), and safety. For a PhD project these gaps are an opportunity.`,
      checkQuestion(
        'What did V-JEPA 2 use for robots?',
        'Video first, then a little robot data',
        ['Only robot data', 'Only text'],
        'Watching is cheap, robot data is expensive.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'What does model predictive control do after the first action?',
        'It observes the new state and plans again',
        ['It carries out the rest of the plan', 'It trains a new model', 'It stops'],
        'That is why it copes with a model that is slightly wrong.',
      ),
    () => {
      const ends = shuffle([
        [1, 1],
        [4, 0],
        [0, 6],
      ]).map(([x, y]) => [x + randInt(0, 1), y]);
      const costs = ends.map(([x, y]) => x + y);
      const names = ['Plan A', 'Plan B', 'Plan C'];
      const best = names[costs.indexOf(Math.min(...costs))];
      return textProblem(
        `The goal is (0, 0). Three plans end at A ${vectorText(ends[0])}, B ${vectorText(ends[1])}, C ${vectorText(ends[2])}. Cost = |x| + |y|. Which plan wins?`,
        best,
        names,
        `The costs are ${costs.join(', ')}. The smallest wins.`,
      );
    },
    () => {
      const horizon = randInt(3, 8);
      const candidates = pick([50, 100, 200]);
      const rounds = randInt(2, 5);
      const total = horizon * candidates * rounds;
      return numberProblem(
        `Horizon ${horizon}, ${candidates} candidates, ${rounds} rounds. How many imagined steps does one decision need?`,
        total,
        `${horizon}·${candidates}·${rounds} = ${total}.`,
        [horizon * candidates, candidates * rounds, horizon + candidates + rounds],
      );
    },
    () => {
      const drift = pick([0.1, 0.2, 0.3]);
      const steps = randInt(5, 9);
      return numberProblem(
        `The current pushes you ${drift} m per step, and the model does not know it. You follow a ${steps}-step plan without looking. How far off are you?`,
        drift * steps,
        `${steps}·${drift} = ${fmt(drift * steps)} m. With replanning after each step it stays near ${drift} m.`,
        [drift, steps, drift * (steps - 1)],
        2,
        ' m',
      );
    },
  ],
});
