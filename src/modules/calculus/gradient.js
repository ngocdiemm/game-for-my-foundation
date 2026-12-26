defineLesson({
  id: 'gradient',
  label: 'Gradient',
  title: 'Which way is down?',
  icon: '<ellipse cx="20" cy="17" rx="15" ry="11"/><ellipse cx="20" cy="17" rx="8" ry="5.500"/><path d="M31 6 23 14M23 9v5h5"/>',
  goal: 'Point the arrow in the direction of steepest descent, within 12 degrees, 4 times. At most 1 mistake earns full stars.',
  idea: 'The <b>gradient</b> collects all partial derivatives. It points uphill and crosses contour lines at a right angle. Gradient descent walks the other way. In a narrow valley, steepest descent does not point at the minimum, which is why training zigzags and why momentum and Adam help.',
  medical:
    'To see which inputs move a risk score most for one patient, look at the partial derivatives at that patient.',
  formula: '∇f = (∂f/∂x₁, ..., ∂f/∂xₙ)     w ← w − η·∇L(w)',
  code: `import torch
w = torch.tensor([2.0, 1.0], requires_grad=True)
loss = w[0]**2 + 4 * w[1]**2
loss.backward()
with torch.no_grad():
    w -= 0.1 * w.grad       # one gradient descent step`,
  reading: READ_MML_CALCULUS,
  exercise:
    'Run gradient descent on x² + 10y² from (5, 1) with learning rates 0.05, 0.09 and 0.11. Plot the paths.',
  quiz: {
    question: 'The gradient of the loss is 0 in all directions. What do you know?',
    options: [
      'It is a flat point: a minimum, a maximum or a saddle',
      'It is the global minimum',
      'The learning rate is 0',
    ],
    why: 'A zero gradient only says "flat here". You need the curvature to know more.',
  },
  sections: [
    [
      'More than one input',
      `A loss depends on many weights, not one. Take a function of two inputs, f(x, y). Its graph is a landscape: x and y are the position on the map, f is the height.`,
    ],
    [
      'Contour lines',
      `A hiking map joins points of equal height by <b>contour lines</b>. Lines close together mean steep ground. Far apart means flat. We will draw losses this way.`,
    ],
    [
      'Partial derivatives',
      `Change only x and keep y fixed, as if y were a plain number. The slope you get is the <b>partial derivative</b> ∂f/∂x.
> f(x, y) = x² + 3xy + y²
> ∂f/∂x = 2x + 3y (y is treated as a constant)
> ∂f/∂y = 3x + 2y (x is treated as a constant)`,
    ],
    [
      'The gradient',
      `Put all partial derivatives into one vector:
= ∇f = ( ∂f/∂x , ∂f/∂y )
> At (1, 2): ∇f = (2·1 + 3·2, 3·1 + 2·2) = (8, 7)
Three facts to remember:
- ∇f points in the direction of steepest <b>increase</b>.
- −∇f points in the direction of steepest <b>decrease</b>.
- ∇f is always at a right angle to the contour line.`,
    ],
    [
      'Gradient descent',
      `Stand somewhere, compute the gradient, take a small step against it, repeat:
= w ← w − η · ∇L(w)
η (eta) is the learning rate.
> w = (2, 1), ∇L = (4, −2), η = 0.1
> New w = (2 − 0.4, 1 + 0.2) = (1.6, 1.2)
A model with a million weights does the same thing with a gradient of a million numbers.`,
    ],
    [
      'Saddle points, Jacobian, Hessian',
      `- A <b>saddle</b> is flat, but rises in one direction and falls in another. In high dimensions saddles are more common than bad local minima.
- The <b>Jacobian</b> is the table of all partial derivatives when a function has several outputs.
- The <b>Hessian</b> is the table of all second derivatives. It describes the curvature in every direction.
You need only the names for now. Backprop multiplies Jacobians for you.`,
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 4),
        b = randNonZero(-4, 4),
        c = randInt(1, 4),
        x = randInt(-2, 3),
        y = randInt(-2, 3);
      return numberProblem(
        `f(x, y) = ${a === 1 ? '' : a}x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}xy + ${c === 1 ? '' : c}y². What is ∂f/∂x at (${fmt(x)}, ${fmt(y)})?`,
        2 * a * x + b * y,
        `Treat y as a constant: ∂f/∂x = ${2 * a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}y = ${fmt(2 * a * x + b * y)}.`,
        [2 * c * y + b * x, 2 * a * x, a * x * x + b * x * y + c * y * y],
      );
    },
    () => {
      const w = randInt(-3, 5),
        g = randNonZero(-6, 6),
        e = pick([0.1, 0.5, 0.01]);
      return numberProblem(
        `Gradient descent: w = ${fmt(w)}, dL/dw = ${fmt(g)}, learning rate ${e}. What is the new w?`,
        w - e * g,
        `w − η·gradient = ${fmt(w)} − ${e}·(${fmt(g)}) = ${fmt(w - e * g)}.`,
        [w + e * g, w - g, -e * g],
      );
    },
    () => {
      const g = [randNonZero(-5, 5), randNonZero(-5, 5)],
        f = (v) => `(${fmt(v[0])}, ${fmt(v[1])})`;
      return textProblem(
        `∇f = ${f(g)} at some point. In which direction does f fall fastest?`,
        f([-g[0], -g[1]]),
        [f(g), f([-g[0], g[1]]), f([g[0], -g[1]])],
        'The gradient points uphill. Flip both signs to go downhill.',
      );
    },
    () => {
      const a = randInt(2, 5),
        n = randInt(2, 3);
      return textProblem(
        `f(x, y) = x<sup>${n}</sup>·y + ${a}y. What is ∂f/∂y?`,
        `x<sup>${n}</sup> + ${a}`,
        [`${n}x${n > 2 ? '²' : ''}·y`, `x<sup>${n}</sup>`, `${n}x${n > 2 ? '²' : ''} + ${a}`],
        `x is a constant here, so x${n === 2 ? '²' : '³'}·y gives x${n === 2 ? '²' : '³'}, and ${a}y gives ${a}.`,
      );
    },
  ],
  run(c) {
    let k = 0,
      miss = 0,
      lk = 0,
      an = 90,
      q;
    const p = createPlane(c, 5, 'Each ring joins points of equal loss. The minimum is the centre.'),
      s1 = c.stat('Round'),
      s2 = c.stat('∂L/∂x'),
      s3 = c.stat('∂L/∂y');
    const mk = () => {
      const a = [1, 1, 1, 0.5][k],
        b = [1, 3, 2, 2][k],
        m = [0, 0, pick([0, 0.6]), pick([-0.6, 0.6])][k];
      let x, y;
      do {
        x = randFloat(-3.6, 3.6);
        y = randFloat(-3, 3);
      } while (Math.hypot(x, y) < 2.4 || Math.abs(x) < 0.8 || Math.abs(y) < 0.8);
      return {
        a,
        b,
        m,
        x: Math.round(x * 2) / 2,
        y: Math.round(y * 2) / 2,
        g: [2 * a * x + m * y, 2 * b * y + m * x],
      };
    };
    const nw = () => {
      q = mk();
      q.g = [2 * q.a * q.x + q.m * q.y, 2 * q.b * q.y + q.m * q.x];
      an = 90;
      set(90);
      dr();
    };
    const dr = (sol) => {
      const L0 = (x, y) => q.a * x * x + q.m * x * y + q.b * y * y,
        at = L0(q.x, q.y);
      const ring = (v) => {
        let d = '';
        for (let i = 0; i <= 72; i++) {
          const t = (i * Math.PI) / 36,
            u = Math.sqrt(v / L0(Math.cos(t), Math.sin(t)));
          d += (i ? 'L' : 'M') + p.sx(u * Math.cos(t)) + ' ' + p.sy(u * Math.sin(t));
        }
        return d + 'Z';
      };
      p.draw(
        [3, 2.2, 1.55, 1, 0.55, 0.2]
          .map(
            (s, i) =>
              `<path d="${ring(at * s)}" fill="${['var(--blue-pale)', 'var(--blue-soft)', 'var(--blue-mid)', 'var(--pink-soft)', 'var(--pink-mid)', 'var(--pink-mid)'][i]}" stroke="#fff" stroke-width="2"/>`,
          )
          .join('') +
          (sol
            ? p.arrow(
                q.x - (1.7 * q.g[0]) / Math.hypot(...q.g),
                q.y - (1.7 * q.g[1]) / Math.hypot(...q.g),
                'var(--blue)',
                '',
                q.x,
                q.y,
                5,
              )
            : '') +
          p.arrow(
            q.x + 1.5 * Math.cos((an * Math.PI) / 180),
            q.y + 1.5 * Math.sin((an * Math.PI) / 180),
            'var(--ink)',
            '',
            q.x,
            q.y,
          ) +
          dot(p.sx(q.x), p.sy(q.y), 7, 'var(--pink)', '#fff', 3),
      );
      s1(k + 1 + '/4');
      s2(fmt(q.g[0]));
      s3(fmt(q.g[1]));
    };
    const set = c.slider(
      'Direction',
      0,
      359,
      1,
      an,
      (v) => {
        an = v;
        if (q) dr();
      },
      (v) => v + '°',
    );
    c.btn(
      'Go this way',
      () => {
        if (lk) return;
        const t = ((Math.atan2(-q.g[1], -q.g[0]) * 180) / Math.PI + 360) % 360,
          e = Math.abs(((an - t + 540) % 360) - 180);
        if (e > 12) {
          miss++;
          return c.no(
            e > 168
              ? 'That is steepest ascent. The gradient points uphill, so turn around.'
              : `You are ${Math.round(e)}° off. The downhill direction is (${fmt(-q.g[0])}, ${fmt(-q.g[1])}), at a right angle to the ring.`,
            'think',
          );
        }
        dr(1);
        if (k === 3)
          return c.win(
            miss <= 1 ? 2 : 1,
            'You can read a gradient. A model does this with millions of directions at once.',
          );
        lk = 1;
        playSound('good');
        c.say(
          k
            ? 'Right. Notice that the arrow does not point exactly at the centre.'
            : 'Right. On round contours it points at the centre.',
        );
        c.after(1400, () => {
          k++;
          lk = 0;
          nw();
        });
      },
      1,
    );
    c.say(
      'You stand on a loss landscape. The two numbers are the partial derivatives where you are. Which way is steepest down? 0° is right, 90° is up.',
    );
    nw();
  },
});
