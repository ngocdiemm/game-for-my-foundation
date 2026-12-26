defineLesson({
  id: 'differential-equations',
  label: 'ODEs',
  title: 'Laws of change',
  icon: '<path d="M4 30c10-1 10-22 32-22"/><path d="M8 14l6 3M16 24l7-5M26 14l7-2"/>',
  idea: 'A <b>differential equation</b> gives the speed of change instead of the value. Solving it means finding the curve that obeys this rule from a given start.',
  medical:
    'Drug elimination, tumour growth and epidemics are all written as differential equations. The SIR model has three of them.',
  formula: 'y′ = k·y   ⇒   y = y₀·e^(k·t)',
  code: `from scipy.integrate import solve_ivp
f = lambda t, y: 0.8 * y * (1 - y / 100)     # logistic growth
s = solve_ivp(f, (0, 20), [2.0])
print(s.y[0, -1])                            # close to 100`,
  reading: [
    'MIT 18.03, Differential Equations (free course)',
    'https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/',
  ],
  exercise: 'Solve y′ = −0.2y with y(0) = 50 by formula and with 5 Euler steps of size 1.',
  quiz: {
    question: 'What does a diffusion model solve when it samples without fresh noise?',
    options: ['A differential equation', 'A linear system', 'A sorting problem'],
    why: 'Without fresh noise the path from noise to image is smooth and fixed. At each point the network gives the direction of the next step, which is a rule for the slope. Such a rule is a differential equation, here called the probability flow ODE.',
  },
  sections: [
    [
      'A rule for the slope',
      `y′ = −0.1·y says: at every moment the drug level falls by 10% of itself per hour. The unknown is a whole function. You also need a start, y(0) = 20. Then there is exactly one solution.`,
      checkQuestion(
        'What is the solution of a differential equation?',
        'A function',
        ['A number', 'A slope'],
        'The equation is a rule for the slope at every moment. What fits such a rule is a whole curve y(t), so a function. A single number only tells the value at one moment, and the slope is what the rule itself gives you.',
      ),
    ],
    [
      'Exponential growth and decay',
      `= y′ = k·y   gives   y = y₀·e^(k·t)
> y′ = −0.1·y, y(0) = 20: y = 20·e^(−0.1t)
> After 10 hours: 20·e^(−1) ≈ 7.4
You can check any solution by putting it into the equation.`,
      checkQuestion(
        'y′ = 3y and y(0) = 2. What is y?',
        '2·e^(3t)',
        ['3·e^(2t)', '2 + 3t'],
        'y′ = k·y has the solution y₀·e^(k·t). The start value 2 stands in front, the rate 3 goes into the exponent. Check: the derivative of 2·e^(3t) is 3 times itself, and at t = 0 it is 2. The line 2 + 3t has the same slope all the time.',
      ),
    ],
    [
      'Separate the variables',
      `Bring all y to one side and all t to the other, then integrate both.
> dy/dt = t·y
> dy/y = t dt
> ln y = t²/2 + C
> y = A·e^(t²/2)`,
      checkQuestion(
        'dy/dt = y². How do you separate it?',
        'dy/y² = dt',
        ['dy = y² + dt', 'y² dy = dt'],
        'All y must go to one side and all t to the other. Divide by y² and multiply by dt: dy/y² = dt. Now each side can be integrated alone. The form y² dy = dt multiplies by y² where you must divide.',
      ),
    ],
    [
      'Growth with a limit',
      `No tumour and no epidemic grows forever. Logistic growth slows down near a capacity K:
= y′ = r·y·(1 − y/K)
Far below K it is exponential. At y = K/2 it is fastest. At K it stops. The solution is an S curve, the same shape as the sigmoid.`,
      checkQuestion(
        'Logistic growth with K = 1,000. When is it fastest?',
        'At y = 500',
        ['At y = 1,000', 'At the start'],
        'The growth is r·y·(1 − y/K). At the start y is small, so there is little that can grow. Near 1,000 the bracket is almost 0. The product is largest in the middle, at K/2 = 500.',
      ),
      graphFigure({
        label: 'Logistic growth towards 100',
        x: [0, 12],
        y: [0, 110],
        curves: [[() => 100, 'var(--blue-mid)', '8 7'], [(t) => 100 / (1 + 49 * Math.exp(-0.8 * t))]],
      }),
    ],
    [
      'Euler steps',
      `Most equations have no formula. So take small steps along the slope:
= y_next = y + h·f(t, y)
> y′ = −0.5·y, y = 8, h = 0.5
> y_next = 8 + 0.5·(−4) = 6
Smaller steps are more exact. Better methods (Runge-Kutta) look at several slopes per step. Gradient descent is Euler's method for w′ = −∇L.`,
      checkQuestion(
        'y = 10, y′ = 2, step h = 0.1. What is the next y?',
        '10.2',
        ['12', '10.02'],
        'One step adds step size times slope: 0.1·2 = 0.2. So the next value is 10 + 0.2 = 10.2. Adding the full slope gives 12, but that would be a step of size 1.',
      ),
    ],
    [
      'Steady states',
      `Where y′ = 0, nothing changes any more.
> Infusion: y′ = 5 − 0.25·y
> Steady state: 5 = 0.25·y, so y = 20
If small disturbances die out, the state is stable. Here it is: above 20 the level falls, below 20 it rises.`,
      checkQuestion(
        'y′ = 6 − 2y. What is the steady state?',
        '3',
        ['6', '12'],
        'Steady means that nothing changes, so y′ = 0. Then 6 − 2y = 0, so 2y = 6 and y = 3. Check: 6 − 2·3 = 0. The 6 is the inflow, not the level, and 12 multiplies where you must divide.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(2, 9),
        k = pick([2, 3, -2, -3]);
      return textProblem(
        `y′ = ${fmt(k)}y, y(0) = ${a}. What is y(t)?`,
        `${a}·e<sup>${fmt(k)}t</sup>`,
        [`${fmt(k)}·e<sup>${a}t</sup>`, `${a} + ${fmt(k)}t`, `e<sup>${fmt(k)}t</sup> + ${a}`],
        `The rule says that the slope is always ${fmt(k)} times the value. The solution is the start value times e<sup>kt</sup>, so ${a} stands in front and ${fmt(k)} goes into the exponent. ${k < 0 ? 'Because it is negative, y shrinks towards 0.' : 'Because it is positive, y grows faster and faster.'}`,
      );
    },
    () => {
      const y = randInt(2, 10),
        k = pick([-0.5, -0.2, 0.5, 0.1]),
        h = pick([0.1, 0.5, 1]);
      return numberProblem(
        `y′ = ${fmt(k)}y, y = ${y}, step h = ${h}. What is one Euler step?`,
        y + h * k * y,
        `First find the slope at this point: ${fmt(k)}·${y} = ${fmt(k * y)}. Then take one step: y + h·slope = ${y} + ${h}·(${fmt(k * y)}) = ${fmt(y + h * k * y, 3)}. The slope is multiplied by the step size before you add it.`,
        [y + k * y + (h === 1 ? 1 : 0), y + h * k, y - h * k * y],
        3,
      );
    },
    () => {
      const k = pick([0.1, 0.2, 0.25, 0.5]),
        s = randInt(2, 9);
      return numberProblem(
        `Infusion of ${fmt(s * k * 4)} mg/h, elimination ${k}·y. What is the steady state?`,
        s * 4,
        `Steady means that as much comes in as goes out: ${fmt(s * k * 4)} = ${k}·y. Divide by ${k}: y = ${fmt(s * k * 4)}/${k} = ${s * 4} mg. Above this level more is removed than comes in, below it less, so the level settles there.`,
        [s * k * 4, s * k * 4 * k, s],
        2,
        ' mg',
      );
    },
    () => {
      const K = pick([200, 500, 800]),
        r = pick([0.1, 0.2, 0.4]);
      return numberProblem(
        `y′ = ${r}·y·(1 − y/${K}). What is y′ at y = ${K / 2}?`,
        (r * K) / 4,
        `At y = ${K / 2} the bracket is 1 − ${K / 2}/${K} = ½. So y′ = ${r}·${K / 2}·½ = ${fmt((r * K) / 4)}. This is the fastest growth of all: with a smaller y there is less to grow, and with a larger y the limit slows it down.`,
        [(r * K) / 2, 0, r * K],
      );
    },
  ],
});
