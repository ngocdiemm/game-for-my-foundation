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
    why: 'The Jacobian has one row for each output and one column for each input. There are 50 outputs and 100 inputs, so it is 50 × 100. The weight matrix of such a layer has the same shape. Turning it around would mix up outputs and inputs.',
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
        'The second row belongs to the second output, x·y. Its derivative with respect to x is y, and with respect to y it is x. In this order the row is (y, x). The row (1, 1) belongs to the first output, x + y.',
      ),
    ],
    [
      'The best linear copy',
      `= f(x + h) ≈ f(x) + J·h
Zoom in far enough and every smooth map looks like a matrix. For a linear map f(x) = A·x the Jacobian is A itself.`,
      checkQuestion(
        'What is the Jacobian of f(x) = A·x + b?',
        'A',
        ['b', 'A·x'],
        'The Jacobian shows how the output reacts to a small change of x. A step h changes A·x by A·h, so the answer is A. The vector b is the same for every x, so it has no influence on the change.',
      ),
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
        'The loss is one number, so its derivative is a single row. Row times matrix gives a row again, and that is cheap. From the other end you would have to multiply whole matrices. The loss is the last step, not the first layer.',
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
        'The determinant is the factor for small volumes. The new volume is 0.8 times the old one, so 80% is left and 20% is gone. A value above 1 would mean growth. It is a factor, not a distance in mm.',
      ),
    ],
    [
      'The Hessian',
      `= H = ( ∂²f/∂x² ∂²f/∂x∂y ; ∂²f/∂y∂x ∂²f/∂y² )
> f = x² + 3xy + 2y³
> H = ( 2 3 ; 3 12y )
It is symmetric for smooth functions: the order of differentiation does not matter.`,
      checkQuestion(
        'f = x²·y. What is ∂²f/∂x∂y?',
        '2x',
        ['2y', 'x²'],
        'Differentiate twice, one after the other. With respect to y first: x²·y gives x². Then with respect to x: x² gives 2x. The other order gives the same: first 2x·y, then 2x. Stopping at x² leaves out the second step.',
      ),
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
        'The eigenvalues are the diagonal numbers 2 and −3. Along x the surface bends upwards, along y it bends downwards. Mixed signs mean a saddle. A minimum needs both numbers to be positive, a maximum both negative.',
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
        `The first row belongs to the first output, ${a}xy. Its derivative with respect to x is ${a}y = ${a}·${y} = ${a * y}. With respect to y it is ${a}x = ${a}·${x} = ${a * x}. The columns come in the order x, then y.`,
      );
    },
    () => {
      const a = randNonZero(-4, 4),
        b = randNonZero(-4, 4);
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return textProblem(
        `f = ${fmt(a)}x<sup>2</sup> + ${fmt(b)}y<sup>2</sup>. What is the origin?`,
        a > 0 && b > 0 ? 'A minimum' : a < 0 && b < 0 ? 'A maximum' : 'A saddle',
        ['A minimum', 'A maximum', 'A saddle'],
        `The second derivatives are 2·${br(a)} = ${fmt(2 * a)} along x and 2·${br(b)} = ${fmt(2 * b)} along y. ${a > 0 && b > 0 ? 'Both are positive, so the surface goes up in every direction, and the origin is the lowest point.' : a < 0 && b < 0 ? 'Both are negative, so the surface goes down in every direction, and the origin is the highest point.' : 'The signs differ, so the surface goes up one way and down the other. That is a saddle.'}`,
      );
    },
    () => {
      const a = randInt(2, 6),
        b = randInt(1, 5);
      return numberProblem(
        `f = ${b}x<sup>2</sup> + ${a}xy + y<sup>2</sup>. What is det H?`,
        4 * b - a * a,
        `The second derivatives are ${2 * b} for x and 2 for y. The mixed one is ${a}, and it stands twice beside the diagonal. So det H = ${2 * b}·2 − ${a}·${a} = ${4 * b} − ${a * a} = ${fmt(4 * b - a * a)}. Do not forget to subtract the mixed part.`,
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
        `Each output has its own row, and each row has one entry per input. With ${m} outputs and ${n} inputs the shape is ${m} × ${n}. This fits the product J·h, where h is a small change with ${n} numbers.`,
      );
    },
  ],
});
