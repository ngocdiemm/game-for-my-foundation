defineLesson({
  id: 'diffusion-sde',
  label: 'Diffusion SDE',
  title: 'When steps become a flow',
  icon: '<path d="M4 20l4-6 3 8 4-12 4 14 3-9 4 6 3-8 3 7 4-4"/><path d="M4 31h32M32 28l4 3-4 3"/>',
  idea: 'Make the noise steps smaller and smaller and the diffusion model becomes a motion in <b>continuous time</b>. A <b>stochastic differential equation</b> (SDE) describes it with two parts: a smooth push, the <b>drift</b>, and random shaking, the <b>diffusion</b>. The motion can be run backwards if you know the score. There is also a version without any randomness, the <b>probability flow ODE</b>.',
  medical:
    'The same equations describe other things that drift and shake, such as a glucose level between two meals or a molecule moving through tissue. In image reconstruction they let you choose a fast or an accurate solver without new training.',
  formula:
    'dx = −½β(t)·x dt + √β(t) dW     (forward)\ndx = [ −½β(t)·x − β(t)·∇ₓ log pₜ(x) ] dt + √β(t) dW̄     (reverse)\ndx = [ −½β(t)·x − ½β(t)·∇ₓ log pₜ(x) ] dt     (ODE)',
  code: `def reverse_step(x, t, dt):              # dt > 0, but time runs from 1 to 0
    b = beta(t)
    drift = -0.5 * b * x - b * score(x, t)
    z = torch.randn_like(x)
    return x - drift * dt + (b * dt) ** 0.5 * z`,
  reading: [
    'Song et al. (2021), Score-Based Generative Modeling through Stochastic Differential Equations',
    'https://arxiv.org/abs/2011.13456',
  ],
  exercise:
    'Simulate 1,000 Brownian paths with dt = 0.01 up to time 4. Check that the variance at time t is close to t. Then add the drift −x and watch the variance settle near 0.5.',
  quiz: {
    question:
      'You start the reverse SDE and the probability flow ODE from the same noise image. What is true if the score is exact?',
    options: [
      'The two images differ, but many samples of both follow the same distribution',
      'Both give exactly the same image',
      'Only the SDE produces images that look like the data',
    ],
    why: 'The SDE adds random shaking on the way, so its single path goes elsewhere. Yet at each time the whole crowd of samples is spread in the same way for both. Equal crowds do not mean equal single paths.',
  },
  sections: [
    [
      'From stairs to a ramp',
      `So far noise was added in separate steps. Now let time t run smoothly from 0 to 1 and cut it into many tiny pieces of length dt. Each piece adds noise with the small variance
= β(t)·dt
β(t) is the <b>noise rate</b>: how fast noise comes in at time t. More steps mean smaller pieces, and the total stays the same. The stairs become a ramp.
> β(t) = 5, dt = 0.001: variance 0.005 in this piece`,
      checkQuestion(
        'β(t) = 10 and dt = 0.001. How much noise variance does this tiny step add?',
        '0.01',
        ['10', '0.1'],
        'Rate times length of time gives the amount: 10·0.001 = 0.01. The value 10 is only the rate, like a speed. The value 0.1 is the square root, so it is the spread and not the variance.',
      ),
    ],
    [
      'Brownian motion',
      `Follow a grain of dust in water. It gets random kicks all the time. Add up kicks that are independent, each from N(0, dt). The sum W(t) is called <b>Brownian motion</b>. Variances of independent kicks add up, so
= variance of W(t) = t,   spread = √t
> after time 4: variance 4, spread 2
On average the grain goes nowhere, but the uncertainty grows with time.`,
      checkQuestion(
        'What is the spread (standard deviation) of W after time 9?',
        '3',
        ['9', '81'],
        'The variance of Brownian motion equals the time that has passed, here 9. The spread is its square root: √9 = 3. The kicks partly cancel each other, so the spread grows more slowly than time.',
      ),
      graphFigure({
        label: 'The spread of Brownian motion grows like the square root of time',
        x: [0, 9],
        y: [-4, 4],
        curves: [[(t) => Math.sqrt(t)], [(t) => -Math.sqrt(t)], [() => 0, 'var(--blue-mid)', '6 5']],
        points: [[4, 2, 'spread 2']],
      }),
    ],
    [
      'Drift and diffusion',
      `A leaf on a windy lake: the current carries it, and gusts shake it. A <b>stochastic differential equation</b> writes down both:
= dx = f(x, t) dt + g(t) dW
- <b>Drift</b> f: the direction and speed of the smooth push
- <b>Diffusion</b> g: how strong the shaking is
- dW: a tiny Brownian kick with variance dt
With g = 0 only an ordinary differential equation (ODE) remains, and the path is fixed by its start.`,
      checkQuestion(
        'Two leaves start at the same place but end up apart. Which part is responsible?',
        'The diffusion term g(t) dW',
        ['The drift term f(x, t) dt', 'The start position'],
        'The kicks dW are random and new for each leaf, so their paths separate. The drift gives the same push at the same place and time. Without the random term both leaves would travel together.',
      ),
    ],
    [
      'One step on a computer',
      `A computer cannot take infinitely small steps. The <b>Euler-Maruyama</b> method takes short ones and draws a fresh z from N(0, 1) each time:
= x ← x + f·dt + g·√dt·z
A kick has variance dt, so its size is √dt, not dt.
> x = 2, f = −1, g = 1, dt = 0.04, z = 1
> x ← 2 − 0.04 + 0.2 = 2.16
In short steps the noise is usually much larger than the drift.`,
      checkQuestion(
        'Why is z multiplied by √dt and not by dt?',
        'The variance of a kick is dt, and the spread is its square root',
        ['It makes the steps smaller and safer', 'It removes the randomness'],
        'z has spread 1. Multiplying by √dt gives a spread of √dt and so a variance of dt, just as Brownian motion needs. With dt alone the noise would fade away when the steps get tiny.',
      ),
    ],
    [
      'The forward process as an SDE',
      `The usual diffusion model becomes
= dx = −½β(t)·x dt + √β(t) dW
The drift pulls every value towards 0, so the image fades. The other term adds noise. The two are balanced: data with variance 1 keep variance 1.
The ½ comes from a root in the old step: √(1 − β) is about 1 − ½β for small β.
> β = 0.02: √0.98 = 0.98995, and 1 − 0.01 = 0.99`,
      checkQuestion(
        'What does the drift −½β(t)·x do to the image?',
        'It shrinks all values towards 0',
        ['It adds random noise', 'It makes the image sharper'],
        'The minus sign pushes positive values down and negative values up, so everything moves to 0 and the image fades. The randomness comes only from the second term, √β(t) dW.',
      ),
    ],
    [
      'Two ways back',
      `Run time from 1 to 0. Besides f and g you need only the score ∇ₓ log pₜ(x), written s here:
= dx = ( f − g²·s ) dt + g dW̄     (reverse SDE)
= dx = ( f − ½g²·s ) dt     (probability flow ODE)
dt is now negative, and dW̄ is Brownian motion backwards in time. The ODE has half the score term and no noise. Single paths differ, but at each time t both have the <b>same distribution</b>. So both end in samples of the data.`,
      checkQuestion(
        'What do the reverse SDE and the probability flow ODE have in common?',
        'The distribution of the samples at each time',
        ['The path of each single sample', 'The fresh noise in every step'],
        'Think of two crowds that fill a square with the same density, while each person walks differently. The ODE uses no fresh noise at all. Its weaker score term makes up exactly for that.',
      ),
    ],
  ],
  problems: [
    () => {
      const root = randInt(2, 6);
      const t = root ** 2;
      return numberProblem(
        `Brownian motion starts at 0. What is its spread (standard deviation) after time ${t}?`,
        root,
        `The variance grows at the same rate as time, so after time ${t} it is ${t}. The spread is the square root of the variance: √${t} = ${root}. Answering ${t} would give the variance instead.`,
        [t, t / 2, t ** 2],
      );
    },
    () => {
      const x = randInt(1, 5);
      const f = randNonZero(-3, 3);
      const g = randInt(1, 2);
      const [dt, root] = pick([
        [0.01, 0.1],
        [0.04, 0.2],
      ]);
      const z = pick([-1, 1]);
      const next = x + f * dt + g * root * z;
      return numberProblem(
        `Euler-Maruyama step: x = ${x}, f = ${fmt(f)}, g = ${g}, dt = ${dt}, z = ${fmt(z)}. What is the new x?`,
        next,
        `The drift adds f·dt = ${fmt(f * dt)}. The noise adds g·√dt·z = ${g}·${root}·${z < 0 ? '(−1)' : 1} = ${fmt(g * root * z)}. Together: ${x} + ${fmt(f * dt)} + ${fmt(g * root * z)} = ${fmt(next)}. The noise needs √dt, because dt is its variance.`,
        [x + f * dt + g * dt * z, x + f * dt, x + f + g * root * z],
      );
    },
    () => {
      const x = randNonZero(-4, 4);
      const [beta, root] = pick([
        [1, 0.1],
        [4, 0.2],
        [9, 0.3],
      ]);
      const z = pick([-1, 1]);
      const pull = -0.5 * beta * x * 0.01;
      const next = x + pull + root * z;
      return numberProblem(
        `Forward SDE dx = −½β·x dt + √β dW with x = ${fmt(x)}, β = ${beta}, dt = 0.01, z = ${fmt(z)}. What is x after one step?`,
        next,
        `Drift: −½·${beta}·${x < 0 ? `(${fmt(x)})` : x}·0.01 = ${fmt(pull, 3)}, a small pull towards 0. Noise: √β·√dt·z = ${Math.sqrt(beta)}·0.1·${z < 0 ? '(−1)' : 1} = ${fmt(root * z)}. Sum: ${fmt(x)} + ${fmt(pull, 3)} + ${fmt(root * z)} = ${fmt(next, 3)}.`,
        [x - pull + root * z, x + pull + beta * 0.01 * z, x + root * z],
        3,
      );
    },
    () => {
      const beta = pick([2, 4]);
      const x = randNonZero(-3, 3);
      const s = randNonZero(-3, 3);
      const show = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      const f = (-beta * x) / 2;
      const flow = f - (beta * s) / 2;
      return numberProblem(
        `Probability flow ODE: dx/dt = −½β·x − ½β·s. With β = ${beta}, x = ${fmt(x)} and score s = ${fmt(s)}, what is dx/dt?`,
        flow,
        `First term: −½·${beta}·${show(x)} = ${fmt(f)}. Second term: −½·${beta}·${show(s)} = ${fmt((-beta * s) / 2)}. Added up they give ${fmt(flow)}. The reverse SDE would use the full β·s, but the ODE takes only half of it.`,
        [f - beta * s, f + (beta * s) / 2, f],
      );
    },
  ],
});
