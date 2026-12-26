defineLesson({
  id: 'world-model',
  label: 'World model',
  title: 'Close your eyes and plan',
  icon: '<circle cx="20" cy="18" r="12"/><path d="M8 18h24M20 6c-8 7-8 17 0 24M20 6c8 7 8 17 0 24"/>',
  goal: 'Find out what the four mystery buttons do. Then write a whole plan without looking and reach the house. The first plan must work for full stars.',
  idea: 'A <b>world model</b> predicts what happens next: from the state now and an action, it gives the next state. You just built one in your head by trying buttons. Once you have it, you can test plans in <b>imagination</b>, which is cheaper and safer than trying them for real. Errors add up over a long plan, so the model must be good exactly where the plan goes.',
  medical:
    'A model that predicts how a patient responds to each treatment would let doctors compare options before acting. The data come from past decisions, where sicker patients got stronger drugs, so confounding can make a wrong model look right.',
  formula: 'sₜ₊₁ = f( sₜ , aₜ )\nplan:  a* = argmin over a₁…a_H of  cost( s_H )',
  code: `# learn the dynamics, then dream
pred = model(state, action)
loss = ((pred - next_state) ** 2).mean()

def imagine(state, actions):
    for a in actions:                 # no real step is taken
        state = model(state, a)
    return state`,
  reading: ['Ha and Schmidhuber (2018), World Models', 'https://arxiv.org/abs/1803.10122'],
  exercise:
    'Record 1,000 random steps of the CartPole environment in Gymnasium. Train a small network to predict the next state. Roll it out for 1, 10 and 50 steps and plot how the error grows.',
  quiz: {
    question: 'A world model predicts one step almost perfectly, but its 50-step plans fail. Why?',
    options: [
      'Small errors feed into the next prediction and add up',
      'It has too many training examples',
      'One-step accuracy is always measured wrongly',
    ],
    why: 'Each prediction starts from the previous prediction. Test a world model at the horizon you plan with, and replan often.',
  },
  sections: [
    [
      'A model in your head',
      `Before you cross a street, you imagine where the car will be in two seconds. You do not need to be hit to learn that it is dangerous. An inner model that predicts the consequences of actions is called a <b>world model</b>.`,
    ],
    [
      'State, action, next state',
      `= sₜ₊₁ = f(sₜ, aₜ)
- <b>State</b> s: what matters now, such as position and speed
- <b>Action</b> a: what you do
- <b>f</b>: the dynamics, learned from examples of (state, action, next state)
> position 3, speed 2, action "brake by 1"
> next: position 5, speed 1`,
    ],
    [
      'Where it differs from other models',
      `- A <b>classifier</b> says what is in the picture.
- A <b>language model</b> predicts the next token.
- A <b>world model</b> predicts the next state of the world, given an action. That makes it useful for decisions: "what if I do this instead?"`,
    ],
    [
      'Dreaming',
      `Feed the prediction back in as the new state, again and again. This is a <b>rollout</b>. Compare many action sequences this way and keep the best. In the paper by Ha and Schmidhuber an agent trained inside its own dream and then played the real game. The Dreamer agents extended this idea to many tasks.`,
    ],
    [
      'Errors add up',
      `If each step multiplies the error by a factor k, then after H steps
= errorₕ = k^H · error₀
> k = 1.2, H = 10: the error grows by 1.2¹⁰ ≈ 6
> k = 1.2, H = 20: by about 38
Remedies: plan only a short way, then look again. Or predict in a simpler space, which is the idea of the next lesson.`,
    ],
    [
      'What should the state be?',
      `A camera image has millions of numbers, and most do not matter: leaves, shadows, sensor noise. So an <b>encoder</b> turns the image into a small vector z, and the model predicts z instead:
= zₜ = encoder(imageₜ),   ẑₜ₊₁ = predictor(zₜ, aₜ)
You can train this by redrawing the image from z (generative world models) or by comparing vectors only (JEPA).`,
    ],
  ],
  problems: [
    () => {
      const position = randInt(0, 9);
      const speed = randInt(1, 4);
      const push = randNonZero(-2, 3);
      return numberProblem(
        `Model: position ← position + speed, then speed ← speed + action. Start: position ${position}, speed ${speed}. Take action ${fmt(push)}, then action 0. What is the position after both steps?`,
        position + speed + speed + push,
        `Step 1: position ${position + speed}, speed ${fmt(speed + push)}. Step 2: ${position + speed} + (${fmt(speed + push)}) = ${position + 2 * speed + push}.`,
        [position + 2 * speed, position + speed + push, position + 2 * speed + 2 * push],
      );
    },
    () => {
      const factor = pick([1.1, 1.5, 2]);
      const steps = randInt(3, 5);
      return numberProblem(
        `The error grows by a factor ${factor} per step. By what factor has it grown after ${steps} steps?`,
        factor ** steps,
        `${factor}<sup>${steps}</sup> = ${fmt(factor ** steps)}.`,
        [factor * steps, 1 + (factor - 1) * steps, factor ** (steps - 1)],
      );
    },
    () => {
      const actions = randInt(2, 4);
      const horizon = randInt(3, 5);
      return numberProblem(
        `There are ${actions} possible actions. How many different plans of ${horizon} steps exist?`,
        actions ** horizon,
        `${actions} choices at each of ${horizon} steps: ${actions}<sup>${horizon}</sup> = ${actions ** horizon}. That is why planners try only a clever selection.`,
        [actions * horizon, horizon ** actions, actions ** (horizon - 1)],
      );
    },
    () =>
      textProblem(
        'Which input does a world model for planning need that an image classifier does not?',
        'The action',
        ['The label', 'The file name', 'The learning rate'],
        'To compare plans, the model must know what you intend to do.',
      ),
  ],

  run(c) {
    /* S start, G goal, R rock, I ice, . grass */
    const MAP = ['..I..G', '.R..R.', '.RI...', '...R.I', '.I..R.', 'S.....'];
    const SIZE = MAP.length;
    const LETTERS = ['A', 'B', 'C', 'D'];
    const DIRECTIONS = shuffle([
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ]);
    const TEST_MOVES = 12;
    const PLAN_LENGTH = 12;
    const START = { x: 0, y: SIZE - 1 };

    const tileAt = ({ x, y }) => MAP[y]?.[x];
    const isFree = (cell) => Boolean(tileAt(cell)) && tileAt(cell) !== 'R';
    /** The true rules: one cell per press, and ice keeps you sliding. */
    const move = (from, letter) => {
      const [dx, dy] = DIRECTIONS[LETTERS.indexOf(letter)];
      let cell = from;
      do {
        const next = { x: cell.x + dx, y: cell.y + dy };
        if (!isFree(next)) break;
        cell = next;
      } while (tileAt(cell) === 'I');
      return cell;
    };

    let position = START;
    let testsLeft = TEST_MOVES;
    let plan = [];
    let failedPlans = 0;
    let phase = 'explore'; // explore, plan, run

    const board = c.stage.appendChild(createEl('div', 'grid'));
    board.style.gridTemplateColumns = `repeat(${SIZE}, minmax(0, 1fr))`;
    const planBox = c.stage.appendChild(createEl('div', 'chips'));
    planBox.style.marginTop = '12px';
    const showTests = c.stat('Test moves left');
    const showPlan = c.stat('Plan length');
    const showFails = c.stat('Failed plans');

    const rock =
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 33c0-14 7-24 16-24s14 11 14 24Z" fill="#c9d9ec"/><path d="M13 20q5-7 10-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
    const ice =
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 27 25 11M17 31 31 17" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>';
    const pictures = { R: rock, I: ice, G: mushroomHouse(0) };

    const draw = () => {
      let html = '';
      MAP.forEach((row, y) =>
        [...row].forEach((tile, x) => {
          const isHere = x === position.x && y === position.y;
          const picture = isHere
            ? villager('dreamer', phase === 'plan' ? 'asleep' : 'happy')
            : pictures[tile] || '';
          html += `<div class="tile${tile === 'I' ? ' ice' : ''}${isHere ? ' seen' : ''}">${picture}</div>`;
        }),
      );
      board.innerHTML = html;
      planBox.innerHTML = plan.length
        ? `<b>Plan:</b>${plan.map((letter) => `<span>${letter}</span>`).join('')}`
        : `<span class="cap" style="background:none;margin:0">${phase === 'explore' ? 'Pale blue tiles are ice.' : 'Your plan is empty.'}</span>`;
      showTests(testsLeft);
      showPlan(`${plan.length}/${PLAN_LENGTH}`);
      showFails(failedPlans);
    };

    const startPlanning = () => {
      phase = 'plan';
      position = START;
      plan = [];
      mainButton.textContent = 'Run the plan';
      undoButton.hidden = false;
      draw();
    };

    const press = (letter) => {
      if (phase === 'run') return;
      playSound('tap');
      if (phase === 'plan') {
        if (plan.length < PLAN_LENGTH) plan.push(letter);
        return draw();
      }
      const before = position;
      position = move(position, letter);
      testsLeft--;
      draw();
      const hasMoved = before.x !== position.x || before.y !== position.y;
      const wasSliding =
        tileAt(position) === 'I' || Math.abs(before.x - position.x + before.y - position.y) > 1;
      if (!hasMoved)
        c.say(`${letter} did nothing here. Something is in the way. That is information, too.`, 'think');
      else if (wasSliding)
        c.say(`${letter} moved you, and the ice carried you further. Remember that for your plan.`);
      else c.say(`Write it down: ${letter} moves you like that.`);
      if (!testsLeft) {
        startPlanning();
        c.say('No test moves left. Now plan with your inner model.', 'think');
      }
    };

    const runPlan = () => {
      if (!plan.length) return c.say('Press the letters to write your plan first.', 'think');
      phase = 'run';
      let step = 0;
      draw();
      c.say('Here we go. Does the world do what you imagined?', 'think');
      c.every(420, () => {
        position = move(position, plan[step++]);
        draw();
        if (tileAt(position) === 'G') {
          c.stop();
          return c.win(
            failedPlans ? 1 : 2,
            'You reached the house with your eyes closed. Your world model was right where it mattered.',
            1200,
          );
        }
        if (step < plan.length) return;
        c.stop();
        failedPlans++;
        c.no(
          'The plan ended somewhere else. Your model is wrong at one point: a button, a rock or the ice. Mochi is back at the start, so correct the plan.',
        );
        c.after(1500, startPlanning);
      });
    };

    for (const letter of LETTERS) c.btn(letter, () => press(letter));
    const mainButton = c.btn(
      'Close my eyes and plan',
      () => {
        if (phase === 'plan') return runPlan();
        if (phase !== 'explore') return;
        startPlanning();
        c.say('You are back at the start. Write all moves first. Nothing happens until you run the plan.');
      },
      true,
    );
    const undoButton = c.btn('Undo', () => {
      if (phase !== 'plan') return;
      plan.pop();
      draw();
    });
    undoButton.hidden = true;
    c.say(
      'Four buttons, and nobody knows what they do. Try them, and look at the ice as well. You have 12 test moves.',
    );
    draw();
  },
});
