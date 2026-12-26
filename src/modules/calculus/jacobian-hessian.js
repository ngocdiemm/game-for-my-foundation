defineLesson({
  id: 'jacobian-hessian',
  label: 'Jacobian',
  title: 'Derivatives as matrices',
  icon: '<path d="M9 5H5v26h4M31 5h4v26h-4"/><circle cx="14" cy="12" r="1.500"/><circle cx="26" cy="12" r="1.500"/><circle cx="14" cy="24" r="1.500"/><circle cx="26" cy="24" r="1.500"/>',
  idea: 'The <b>Jacobian</b> is the derivative of a function with several outputs: the best linear map near a point. The <b>Hessian</b> collects second derivatives and describes curvature.',
  medical:
    'When two brain scans are aligned, the determinant of the Jacobian of the deformation shows where tissue has shrunk, for example in dementia.',
  formula: 'Jᵢⱼ = ∂fᵢ/∂xⱼ     Hᵢⱼ = ∂²f/∂xᵢ∂xⱼ',
  code: `import torch
f = lambda x: torch.stack([x[0]**2 * x[1], 5 * x[0]])
x = torch.tensor([2., 3.])
print(torch.autograd.functional.jacobian(f, x))`,
  reading: READ_MIT_MULTIVARIABLE,
  exercise: 'Compute gradient and Hessian of f = x² + xy + 2y² and classify its critical point.',
  quiz: {
    question: 'A layer maps 100 numbers to 50. What is the shape of its Jacobian?',
    options: ['50 × 100', '100 × 50', '100 × 100'],
    why: 'One row per output, one column per input.',
  },
  sections: [
    [
      'Many inputs, many outputs',
      `A function f from ℝⁿ to ℝᵐ has m outputs, and each has n partial derivatives. Write them in an m × n table, the Jacobian. Row i is the gradient of output i.
> f(x, y) = (x²y, 5x)
> J = ( 2xy x² ; 5 0 )
> At (2, 3): J = ( 12 4 ; 5 0 )`,
      checkQuestion(
        'f(x, y) = (x + y, x·y). What is the second row of J?',
        '(y, x)',
        ['(1, 1)', '(x, y)'],
        '∂(xy)/∂x = y and ∂(xy)/∂y = x.',
      ),
    ],
    [
      'The best linear copy',
      `= f(x + h) ≈ f(x) + J·h
Zoom in far enough and every smooth map looks like a matrix. For a linear map f(x) = A·x the Jacobian is A itself.`,
      checkQuestion('What is the Jacobian of f(x) = A·x + b?', 'A', ['b', 'A·x'], 'The constant b vanishes.'),
    ],
    [
      'Chain rule with matrices',
      `Rates multiply, and now the rates are matrices:
= J of g(f(x)) = J_g · J_f
Backprop multiplies from the left, starting with the loss, because the loss has one output. So it always handles vectors and never the full matrices.`,
      checkQuestion(
        'Why does backprop start at the loss?',
        'It then only multiplies vectors with matrices',
        ['The loss is the first layer', 'To save the labels'],
        'A row vector times matrix is much cheaper than matrix times matrix.',
      ),
    ],
    [
      'The determinant of J',
      `For n inputs and n outputs, |det J| tells how much a small volume grows.
> Polar coordinates: x = r·cos θ, y = r·sin θ
> det J = r, so a small patch has the area r·dr·dθ
Normalizing flows use it to keep the total probability at 1.`,
      checkQuestion(
        'det J = 0.8 in a brain region between two scans. What happened?',
        'The tissue shrank by 20%',
        ['It grew by 80%', 'It moved by 0.8 mm'],
        'Volumes are multiplied by the determinant.',
      ),
    ],
    [
      'The Hessian',
      `= H = ( ∂²f/∂x² ∂²f/∂x∂y ; ∂²f/∂y∂x ∂²f/∂y² )
> f = x² + 3xy + 2y³
> H = ( 2 3 ; 3 12y )
It is symmetric for smooth functions: the order of differentiation does not matter.`,
      checkQuestion('f = x²·y. What is ∂²f/∂x∂y?', '2x', ['2y', 'x²'], 'First ∂/∂y: x². Then ∂/∂x: 2x.'),
    ],
    [
      'Minimum, maximum or saddle',
      `At a point with gradient 0, look at the eigenvalues of H.
- All positive: minimum
- All negative: maximum
- Mixed signs: saddle
In two dimensions: det H < 0 means saddle. If det H > 0, the sign of ∂²f/∂x² decides.
The ratio of the largest to the smallest eigenvalue is the condition number. A large one makes gradient descent zigzag.`,
      checkQuestion(
        'H = ( 2 0 ; 0 −3 ) and the gradient is 0. What is it?',
        'A saddle',
        ['A minimum', 'A maximum'],
        'Up along x, down along y.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(2, 5),
        x = randInt(1, 4),
        y = randInt(1, 4);
      return textProblem(
        `f(x, y) = (${a}xy, x + y). What is the first row of J at (${x}, ${y})?`,
        `(${a * y}, ${a * x})`,
        [`(${a * x + (x === y ? 1 : 0)}, ${a * y})`, `(${a}, ${a})`, '(1, 1)'],
        `∂/∂x gives ${a}y, ∂/∂y gives ${a}x.`,
      );
    },
    () => {
      const a = randNonZero(-4, 4),
        b = randNonZero(-4, 4);
      return textProblem(
        `f = ${fmt(a)}x<sup>2</sup> + ${fmt(b)}y<sup>2</sup>. What is the origin?`,
        a > 0 && b > 0 ? 'A minimum' : a < 0 && b < 0 ? 'A maximum' : 'A saddle',
        ['A minimum', 'A maximum', 'A saddle'],
        `The Hessian has ${fmt(2 * a)} and ${fmt(2 * b)} on its diagonal.`,
      );
    },
    () => {
      const a = randInt(2, 6),
        b = randInt(1, 5);
      return numberProblem(
        `f = ${b}x<sup>2</sup> + ${a}xy + y<sup>2</sup>. What is det H?`,
        4 * b - a * a,
        `H has ${2 * b} and 2 on the diagonal and ${a} beside it: ${4 * b} − ${a * a}.`,
        [4 * b, 4 * b + a * a, 2 * b - a],
      );
    },
    () => {
      const m = pick([10, 20, 50]),
        n = pick([30, 64, 100]);
      return textProblem(
        `A function maps ${n} numbers to ${m}. What is the shape of the Jacobian?`,
        `${m} × ${n}`,
        [`${n} × ${m}`, `${n} × ${n}`, `${m} × ${m}`],
        'Outputs are rows, inputs are columns.',
      );
    },
  ],
});
