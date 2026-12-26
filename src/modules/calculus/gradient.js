defineLesson({
  id: 'gradient',
  label: 'Gradient',
  title: 'Which way is down?',
  icon: '<ellipse cx="20" cy="17" rx="15" ry="11"/><ellipse cx="20" cy="17" rx="8" ry="5.500"/><path d="M31 6 23 14M23 9v5h5"/>',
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
      checkQuestion(
        'f(x, y) is a loss. What is the height in the landscape?',
        'The value of f',
        ['x', 'The gradient'],
        'x and y are the place on the map.',
      ),
    ],
    [
      'Contour lines',
      `A hiking map joins points of equal height by <b>contour lines</b>. Lines close together mean steep ground. Far apart means flat. We will draw losses this way.`,
      checkQuestion(
        'The contour lines lie very close together. What does it mean?',
        'The ground is steep',
        ['The ground is flat', 'You are at the minimum'],
        'The height changes a lot over a short distance.',
      ),
    ],
    [
      'Partial derivatives',
      `Change only x and keep y fixed, as if y were a plain number. The slope you get is the <b>partial derivative</b> ∂f/∂x.
> f(x, y) = x² + 3xy + y²
> ∂f/∂x = 2x + 3y (y is treated as a constant)
> ∂f/∂y = 3x + 2y (x is treated as a constant)`,
      checkQuestion('f = x²y. What is ∂f/∂x?', '2xy', ['x²', '2x'], 'y is treated as a constant factor.'),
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
      checkQuestion(
        '∇f = (3, −1). In which direction does f fall fastest?',
        '(−3, 1)',
        ['(3, −1)', '(1, 3)'],
        'Go exactly against the gradient.',
      ),
    ],
    [
      'Gradient descent',
      `Stand somewhere, compute the gradient, take a small step against it, repeat:
= w ← w − η · ∇L(w)
η (eta) is the learning rate.
> w = (2, 1), ∇L = (4, −2), η = 0.1
> New w = (2 − 0.4, 1 + 0.2) = (1.6, 1.2)
A model with a million weights does the same thing with a gradient of a million numbers.`,
      checkQuestion('w = 5, gradient 10, η = 0.1. What is the new w?', '4', ['6', '−5'], '5 − 0.1·10 = 4.'),
    ],
    [
      'Saddle points, Jacobian, Hessian',
      `- A <b>saddle</b> is flat, but rises in one direction and falls in another. In high dimensions saddles are more common than bad local minima.
- The <b>Jacobian</b> is the table of all partial derivatives when a function has several outputs.
- The <b>Hessian</b> is the table of all second derivatives. It describes the curvature in every direction.
You need only the names for now. Backprop multiplies Jacobians for you.`,
      checkQuestion(
        'What is a saddle?',
        'A flat point that rises one way and falls another',
        ['The lowest point', 'A point without a gradient'],
        'The gradient is zero, but it is neither top nor bottom.',
      ),
    ],
  ],
  problems: [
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
  ],
});
