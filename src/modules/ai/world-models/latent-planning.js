defineLesson({
  id: 'latent-planning',
  label: 'Planning',
  title: 'Imagine, act, look again',
  icon: '<path d="M6 28c4-12 8-14 13-10s9 0 13-10"/><path d="M27 7l6 0 0 6"/><circle cx="6" cy="28" r="2.5"/>',
  goal: 'Steer the boat around the wall to the house. The model does not know about the current. Arriving with at most 400 imagined steps per decision earns full stars.',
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
    ],
    [
      'Why in latent space?',
      `The goal can be a photo: "the cup stands here". Encode it, and compare vectors instead of pixels. A shadow on the table should not matter. If the encoder forgot something important, however, the planner cannot see it either.`,
    ],
    [
      'The cross-entropy method',
      `Random plans are mostly bad. So improve them in rounds:
- Draw K action sequences around a mean.
- Imagine all of them and keep the best few, the <b>elite</b>.
- Move the mean to the elite and draw again.
= imagined steps = horizon · candidates · rounds
> H = 5, K = 100, 4 rounds: 2,000 calls of the predictor`,
    ],
    [
      'Horizon',
      `- <b>Too short</b>: the planner is greedy. It runs straight at the goal and gets stuck behind a wall.
- <b>Too long</b>: more to compute, and small errors of the model add up.
> A wall needs a detour of 4 steps. With H = 2 the detour looks like a mistake.`,
    ],
    [
      'Look again: model predictive control',
      `Carry out only the first action. Then observe, and plan from the new state. This loop is <b>model predictive control</b> (MPC). The world pushes the boat aside? The next plan already starts from the true position.
> Error per step 0.2, plan of 10 steps without looking: up to 2.0 away
> Look after each step: about 0.2 away`,
    ],
    [
      'Where research stands',
      `V-JEPA 2 was pretrained on video without actions. Then an action-conditioned predictor was trained on less than 62 hours of robot data, and a robot arm could pick and place objects in new rooms by planning towards a goal image.
Open questions: long tasks with many stages, uncertainty (several futures are possible), and safety. For a PhD project these gaps are an opportunity.`,
    ],
  ],
  problems: [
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
    () =>
      textProblem(
        'What does model predictive control do after the first action?',
        'It observes the new state and plans again',
        ['It carries out the rest of the plan', 'It trains a new model', 'It stops'],
        'That is why it copes with a model that is slightly wrong.',
      ),
  ],

  run(c) {
    const START = [1.8, 6.2];
    const HOUSE = [8.4, 6.2];
    const WALL = { left: 4.6, right: 5.4, bottom: 4.2 };
    const CURRENT = -0.2; // pushes the boat down; the model ignores it
    const MAX_ACTION = 1.2;
    const ROUNDS = 4;
    const MAX_REAL_STEPS = 26;
    const BUDGET = 400;

    let horizon = 2;
    let candidates = 20;
    let replans = 'once';
    let isRunning = false;
    let highestCost = 0; // the player may move the sliders while the boat sails
    let boat = START;
    let trail = [START];
    let dream = [];

    const plot = createPlot(c, 'Latent dimension 1', 'Latent dimension 2');
    c.stage.append(
      createEl(
        'p',
        'cap',
        'Solid pink: where the boat really went. Dashed blue: where the model imagines it will go.',
      ),
    );
    const showCost = c.stat('Imagined steps per decision');
    const showSteps = c.stat('Real steps');
    const toX = (v) => plotX(v / 10);
    const toY = (v) => plotY(v / 10);

    const costPerDecision = () => horizon * candidates * ROUNDS;
    const distance = ([x, y]) => Math.hypot(x - HOUSE[0], y - HOUSE[1]);
    const isBlocked = ([x, y]) =>
      x < 0 || x > 10 || y < 0 || y > 10 || (x > WALL.left && x < WALL.right && y > WALL.bottom);
    const step = (from, action, current) => {
      const to = [from[0] + action[0], from[1] + action[1] + current];
      const middle = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
      return isBlocked(to) || isBlocked(middle) ? from : to;
    };
    const limit = (action) => {
      const size = Math.hypot(...action);
      return size > MAX_ACTION ? action.map((v) => (v * MAX_ACTION) / size) : action;
    };

    /** Cross-entropy method with the imagined dynamics (no current). */
    const makePlan = (from) => {
      let center = Array.from({ length: horizon }, () => [0, 0]);
      let spread = 1;
      let best = { cost: Infinity };
      for (let round = 0; round < ROUNDS; round++) {
        const plans = Array.from({ length: candidates }, () => {
          let drift = [0, 0];
          const actions = center.map((action, i) => {
            if (i % 3 === 0) drift = [gaussian() * spread, gaussian() * spread]; // smooth paths
            return limit(action.map((v, axis) => v + drift[axis] + gaussian() * spread * 0.3));
          });
          let state = from;
          let cost = 0;
          for (const action of actions) {
            state = step(state, action, 0);
            cost += 0.25 * distance(state);
          }
          return { actions, cost: cost + 2 * distance(state) };
        }).sort((a, b) => a.cost - b.cost);
        if (plans[0].cost < best.cost) best = plans[0];
        const elite = plans.slice(0, Math.max(2, Math.floor(candidates * 0.15)));
        center = center.map((_, i) => [0, 1].map((axis) => mean(elite.map((plan) => plan.actions[i][axis]))));
        spread *= 0.7;
      }
      return best.actions;
    };

    const imagine = (from, actions) => {
      const path = [from];
      for (const action of actions) path.push(step(path.at(-1), action, 0));
      return path;
    };

    const line = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${toX(x)} ${toY(y)}`).join('');
    const boatPicture = ([x, y]) =>
      `<g transform="translate(${toX(x)} ${toY(y)})"><path d="M-17 2h34l-7 13h-20Z" fill="var(--pink)"/><path d="M0 2v-24" stroke="var(--ink)" stroke-width="3"/><path d="M3-21 17-3H3Z" fill="var(--blue-mid)" stroke="#fff"/></g>`;
    const wall = `<rect x="${toX(WALL.left)}" y="${toY(10)}" width="${toX(WALL.right) - toX(WALL.left)}" height="${toY(WALL.bottom) - toY(10)}" rx="8" fill="#c9d9ec"/>`;
    const waves = [1, 2.6, 6.6, 8.6]
      .flatMap((x) =>
        [1.2, 3.2, 8.6].map(
          (y) =>
            `<path d="M${toX(x)} ${toY(y)}q8-8 16 0t16 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
        ),
      )
      .join('');

    const draw = () => {
      plot.draw(`<svg ${PLOT_CLIP}><rect x="40" y="12" width="350" height="308" fill="var(--blue-soft)"/>${waves}${wall}
        ${place(mushroomHouse(0), toX(HOUSE[0]) - 26, toY(HOUSE[1]) - 34, 52, 56)}
        <path d="${line(dream)}" fill="none" stroke="var(--blue)" stroke-width="4" stroke-dasharray="7 7" stroke-linecap="round"/>
        <path d="${line(trail)}" fill="none" stroke="var(--pink)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${boatPicture(boat)}</svg>`);
      showCost(costPerDecision().toLocaleString('en-US'));
      showSteps(trail.length - 1);
    };

    const fail = () => {
      if (replans === 'once') {
        return c.no(
          'The plan is over, and the boat is not at the house. The current pushed it away, and nobody looked. What if you plan again after every step?',
          'think',
        );
      }
      if (boat[0] < WALL.left) {
        return c.no(
          'Stuck at the wall. In a short dream, the way around looks worse than staying. Let the boat dream further ahead.',
          'think',
        );
      }
      c.no('Close, but too slow. Try more candidates or another horizon.', 'think');
    };

    const sail = () => {
      if (isRunning) return;
      isRunning = true;
      boat = START;
      trail = [START];
      highestCost = costPerDecision();
      const replansEachStep = replans === 'each';
      let actions = makePlan(boat);
      dream = imagine(boat, actions);
      draw();
      c.say(
        replansEachStep
          ? 'Imagine, take one step, look, imagine again.'
          : 'One plan, and then full speed with closed eyes.',
        'think',
      );
      c.every(230, () => {
        boat = step(boat, actions.shift(), CURRENT);
        trail.push(boat);
        const hasArrived = distance(boat) < 0.8;
        const isOver = trail.length > MAX_REAL_STEPS || (!replansEachStep && !actions.length);
        if (replansEachStep && !hasArrived && !isOver) {
          actions = makePlan(boat);
          dream = imagine(boat, actions);
        }
        draw();
        if (!hasArrived && !isOver) return;
        c.stop();
        isRunning = false;
        if (!hasArrived) return fail();
        const isCheap = highestCost <= BUDGET;
        c.win(
          isCheap ? 2 : 1,
          isCheap
            ? 'Arrived, with a small budget. Imagine, act, look again: that is planning with a world model.'
            : `Arrived. It took ${highestCost.toLocaleString('en-US')} imagined steps per decision. Can you do it with ${BUDGET}?`,
          1200,
        );
      });
    };

    const change = (apply) => (value) => {
      apply(value);
      highestCost = Math.max(highestCost, costPerDecision());
      draw();
    };
    c.slider(
      'Horizon: imagined steps',
      1,
      12,
      1,
      horizon,
      change((value) => (horizon = value)),
    );
    c.slider(
      'Candidates per round',
      10,
      200,
      10,
      candidates,
      change((value) => (candidates = value)),
    );
    c.seg(
      'Look at the real world',
      [
        ['once', 'Plan once'],
        ['each', 'Replan after each step'],
      ],
      replans,
      change((value) => (replans = value)),
    );
    c.btn('Set sail', sail, true);
    c.say(
      'The boat has a world model, but the model does not know the current. Set the planner and set sail.',
    );
    draw();
  },
});
