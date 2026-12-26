defineLesson({
  id: 'flow-matching',
  label: 'Flow matching',
  title: 'Straight roads from noise to data',
  icon: '<path d="M4 8h26M4 18h26M4 28h26"/><path d="m27 4 6 4-6 4M27 14l6 4-6 4M27 24l6 4-6 4"/>',
  idea: '<b>Flow matching</b> connects a noise point and a data point with a straight line and trains a network to predict the <b>velocity</b> along it. Sampling means following these arrows.',
  medical:
    'Flow models generate protein structures and small molecules for drug design, where the shape is a cloud of points in space.',
  formula: 'xₜ = (1 − t)·x₀ + t·x₁     loss = ‖v(xₜ, t) − (x₁ − x₀)‖²',
  code: `x0 = torch.randn_like(x1)              # noise
t = torch.rand(len(x1), 1)
xt = (1 - t) * x0 + t * x1
loss = ((net(xt, t) - (x1 - x0)) ** 2).mean()`,
  reading: ['Flow Matching for Generative Modeling (paper)', 'https://arxiv.org/abs/2210.02747'],
  exercise: 'Train flow matching on two moons in 2D and draw the paths of 50 points.',
  quiz: {
    question: 'Here x₀ is noise and x₁ is data. What must you check when reading a diffusion paper?',
    options: ['Which end of time is noise', 'The colour of the figures', 'Nothing, it is always the same'],
    why: 'Here time runs from noise, x₀, to data, x₁. Many diffusion papers do the opposite and call the clean image x₀. If you mix this up, the velocity points in the wrong direction and the formulas do not seem to fit.',
  },
  sections: [
    [
      'Move a cloud',
      `Imagine a cloud of noise points that flows, like smoke, until it has the shape of the data. At each place and time a velocity v(x, t) says where to go next:
= dx/dt = v(x, t)
If you know v, generating means following the stream from t = 0 to t = 1.`,
      checkQuestion(
        'What does the network output in flow matching?',
        'A velocity',
        ['A class', 'A probability'],
        'The network is asked: you are at this place at this time, where do you go next and how fast? The answer is an arrow, the velocity. Following the arrows step by step turns noise into data. No class is chosen on the way.',
      ),
    ],
    [
      'Straight lines',
      `Take a noise point x₀ and a data point x₁ and connect them:
= xₜ = (1 − t)·x₀ + t·x₁
> x₀ = 2, x₁ = 10, t = 0.25: 1.5 + 2.5 = 4
The velocity along this line is constant: x₁ − x₀ = 8.`,
      checkQuestion(
        'x₀ = 0, x₁ = 6, t = 0.5. Where are you and how fast?',
        'At 3 with velocity 6',
        ['At 3 with velocity 3', 'At 6 with velocity 0'],
        'At t = 0.5 you are halfway: 0.5·0 + 0.5·6 = 3. The velocity is the whole way in one unit of time: 6 − 0 = 6. A velocity of 3 would mix up the way already travelled with the speed.',
      ),
    ],
    [
      'The loss',
      `Draw x₀, x₁ and t at random, compute xₜ and ask the network for the velocity:
= loss = ‖ v(xₜ, t) − (x₁ − x₀) ‖²
A plain regression again. No simulation is needed during training, which makes it cheap.`,
      checkQuestion(
        'What is the target for x₀ = 3, x₁ = −1?',
        '−4',
        ['4', '2'],
        'The target points from noise to data, so it is end minus start: x₁ − x₀ = −1 − 3 = −4. The minus sign means that the number gets smaller. The answer 4 has the order swapped, and 2 adds the two numbers.',
      ),
    ],
    [
      'Where lines cross',
      `Many lines pass through the same place with different directions. With squared error the network learns their average, the conditional mean E[x₁ − x₀ | xₜ]. That average is exactly the stream that turns one cloud into the other. So the real paths are curved, although each training line is straight.`,
      checkQuestion(
        'Half of the lines at a point go with +2, half with −2. What does the network predict?',
        '0',
        ['2', '−2'],
        'The network can give only one arrow for one place. The squared error is smallest for the average: 0.5·2 + 0.5·(−2) = 0. Choosing 2 would be right for half of the lines but very wrong for the other half.',
      ),
    ],
    [
      'Sampling',
      `Take Euler steps:
= x ← x + Δt·v(x, t)
> x = 1, v = 4, Δt = 0.1: x = 1.4
The straighter the paths, the fewer steps you need. "Rectified flow" pairs each noise point with the image that the model makes from it and trains again: the paths become straighter.`,
      checkQuestion(
        'All paths were perfectly straight. How many Euler steps are enough?',
        '1',
        ['50', '1,000'],
        'An Euler step acts as if the velocity stays the same until the next step. On these straight lines that is exactly true, so one step from t = 0 to t = 1 arrives at the goal. Only curved paths need many small steps.',
      ),
    ],
    [
      'One family',
      `Diffusion with a Gaussian schedule and flow matching differ in the path and in what the network predicts: noise, clean image or velocity. Each can be converted into the others. Many recent image and video models use the flow version, because it is simple and needs few steps.`,
      checkQuestion(
        'xₜ = 4 at t = 0.5 with velocity 8 on a straight line. What is x₁?',
        '8',
        ['12', '4'],
        'Half of the time is left: 1 − 0.5 = 0.5. In this time you travel 0.5·8 = 4, so x₁ = 4 + 4 = 8. The answer 12 adds the full velocity, as if a whole unit of time were left.',
      ),
    ],
  ],
  problems: [
    () => {
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));

      const a = randInt(-4, 4),
        b = a + 4 * randNonZero(-2, 3),
        t = pick([0.25, 0.5, 0.75]);
      return numberProblem(
        `x₀ = ${fmt(a)}, x₁ = ${fmt(b)}, t = ${t}. What is xₜ?`,
        (1 - t) * a + t * b,
        `The point is a mix: ${1 - t} of the start and ${t} of the end. So ${1 - t}·${br(a)} + ${t}·${br(b)} = ${fmt((1 - t) * a)} + ${fmt(t * b)} = ${fmt((1 - t) * a + t * b)}. The difference x₁ − x₀ would be the velocity, not the place.`,
        [b - a, t === 0.5 ? a : t * a + (1 - t) * b, b],
      );
    },
    () => {
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));

      const a = randInt(-5, 5),
        b = a + randNonZero(-6, 6);
      return numberProblem(
        `x₀ = ${fmt(a)}, x₁ = ${fmt(b)}. What is the velocity target?`,
        b - a,
        `The velocity points from noise to data, so take end minus start: ${fmt(b)} − ${br(a)} = ${fmt(b - a)}. ${b > a ? 'It is positive, because the end lies higher than the start.' : 'It is negative, because the end lies lower than the start.'} Start minus end would point back to the noise.`,
        [a - b, a + b === b - a ? b + 9 : a + b],
      );
    },
    () => {
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));

      const x = randInt(0, 6),
        v = randNonZero(-5, 5),
        d = pick([0.1, 0.2, 0.5]);
      return numberProblem(
        `x = ${x}, v = ${fmt(v)}, Δt = ${d}. Where does the Euler step end?`,
        x + d * v,
        `In the short time Δt you travel only Δt·v = ${d}·${br(v)} = ${fmt(d * v)}. Add this to the old place: ${x} + ${fmt(d * v)} = ${fmt(x + d * v)}. Adding the full velocity would be a step of a whole unit of time.`,
        [x + v, x - d * v, d * v === x + d * v ? x + 8 : d * v],
      );
    },
    () => {
      const x = randInt(1, 5),
        v = 2 * randInt(1, 4);
      return numberProblem(
        `On a straight line: xₜ = ${x} at t = 0.5 with v = ${v}. What was the start x₀?`,
        x - v / 2,
        `From t = 0 to t = 0.5 half a unit of time has passed, so the point has moved 0.5·${v} = ${v / 2}. Go back by this amount: ${x} − ${v / 2} = ${fmt(x - v / 2)}. Adding it would lead forwards to the end x₁ instead.`,
        [x + v / 2, x - v],
      );
    },
  ],
});
