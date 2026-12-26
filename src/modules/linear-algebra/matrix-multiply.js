defineLesson({
  id: 'matrix-multiply',
  label: 'Multiply',
  title: 'Rows meet columns',
  icon: '<path d="M4 8h14v6H4ZM24 4h6v24h-6ZM18 11h6"/>',
  idea: '<b>Matrix multiplication</b> chains two actions. Each entry is a dot product of a row and a column. Inner sizes must match. A forward pass through a network is a series of such products with bends in between.',
  medical:
    'A batch of 32 patients with 40 lab values is a 32 × 40 matrix. One multiplication scores all patients at once.',
  formula: '(AB)ᵢⱼ = Σₖ AᵢₖBₖⱼ     (m×n)(n×p) → (m×p)',
  code: `import torch
X = torch.randn(32, 40)      # patients x features
W = torch.randn(40, 16)      # features x neurons
H = torch.relu(X @ W)        # 32 x 16
print(H.shape)`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise:
    'Write matrix multiplication with three for-loops. Compare its speed with <code>A @ B</code> for 200 × 200 matrices.',
  quiz: {
    question: 'Two linear layers without activation: W₂·(W₁·x). What is this equal to?',
    options: ['One linear layer with the matrix W₂·W₁', 'A deeper and more powerful model', 'W₁·W₂·x'],
    why: 'Matrix products group freely, so both layers collapse into one matrix.',
  },
  sections: [
    [
      'One action after another',
      `If B moves space and then A moves space, the combined move is the matrix A·B. Read it from right to left: B acts first. This is why matrix multiplication exists.`,
      checkQuestion(
        'In A·B·x, which matrix acts on x first?',
        'B',
        ['A', 'Both at the same time'],
        'Read from right to left: B stands next to x.',
      ),
    ],
    [
      'The rule',
      `The entry in row i and column j of A·B is the dot product of <b>row i of A</b> and <b>column j of B</b>.
= (AB)ᵢⱼ = Σₖ Aᵢₖ · Bₖⱼ
> A = ( 1 2 ; 3 4 ), B = ( 5 6 ; 7 8 )
> Row 1 with column 1: 1·5 + 2·7 = 19
> Row 1 with column 2: 1·6 + 2·8 = 22
> Row 2 with column 1: 3·5 + 4·7 = 43
> Row 2 with column 2: 3·6 + 4·8 = 50`,
      checkQuestion(
        'Row 1 of A is (1, 2) and column 1 of B is (3, 4). What is the top left entry of A·B?',
        '11',
        ['10', '24'],
        '1·3 + 2·4 = 11.',
      ),
    ],
    [
      'Check the shapes first',
      `= (m × <b>n</b>) · (<b>n</b> × p) → (m × p)
The inner numbers must match and then disappear. The outer numbers give the shape of the result. Shape errors are the most common bug in deep learning code, so write the shapes next to every line.
> (32 × 784) · (784 × 100) → (32 × 100)
> 32 images enter the layer together, and 32 rows of 100 features come out. That is a <b>batch</b>`,
      checkQuestion(
        'Which product is possible?',
        '(2 × 3) · (3 × 5)',
        ['(2 × 3) · (2 × 3)', '(3 × 5) · (2 × 3)'],
        'The inner numbers must match.',
      ),
    ],
    [
      'What is different from normal numbers',
      `- The order matters: A·B is usually not B·A.
- A·(B·C) = (A·B)·C, so you may group as you like.
- (A·B)ᵀ = Bᵀ·Aᵀ, the order flips.
- A·I = I·A = A`,
      checkQuestion('What is (A·B)ᵀ?', 'Bᵀ·Aᵀ', ['Aᵀ·Bᵀ', 'A·B'], 'The transpose flips the order.'),
    ],
    [
      'Elementwise product',
      `The symbol ⊙ means multiplying matching positions of two matrices with the same shape. In NumPy and PyTorch, <code>A * B</code> is elementwise and <code>A @ B</code> is the matrix product. Mixing them up gives wrong results without an error message.`,
      checkQuestion(
        'In NumPy, which line computes the matrix product?',
        'A @ B',
        ['A * B', 'A + B'],
        'The star multiplies matching positions only.',
      ),
    ],
    [
      'Why GPUs?',
      `A product of two n × n matrices needs about n³ multiplications, and all of them are independent. A GPU does thousands at the same time. That is a big part of why deep learning became practical.`,
      checkQuestion(
        'You double n. How much more work is an n × n matrix product with the simple method?',
        'About 8 times',
        ['About 2 times', 'About 4 times'],
        'The work grows like n³, and 2³ = 8.',
      ),
    ],
  ],
  problems: [
    () => {
      const [a, b, d, e] = [randInt(2, 6), randInt(2, 6), randInt(2, 6), randInt(2, 6)];
      return textProblem(
        `A is ${a} × ${b} and B is ${b} × ${d}. What is the shape of A·B?`,
        `${a} × ${d}`,
        [`${b} × ${b}`, `${d} × ${a}`, `${a} × ${b}`, `${b} × ${d}`, 'It is not possible'],
        `The inner ${b} matches and disappears. The outer numbers remain: ${a} × ${d}.`,
      );
    },
    () => {
      const A = [
          [randInt(-2, 4), randInt(-2, 4)],
          [randInt(-2, 4), randInt(-2, 4)],
        ],
        B = [
          [randInt(-2, 4), randInt(-2, 4)],
          [randInt(-2, 4), randInt(-2, 4)],
        ],
        i = randInt(0, 1),
        j = randInt(0, 1),
        v = A[i][0] * B[0][j] + A[i][1] * B[1][j];
      return numberProblem(
        `${matrixHtml(A, (r) => r === i)} · ${matrixHtml(B, (r, k) => k === j)}<br>What is the entry in row ${i + 1}, column ${j + 1}?`,
        v,
        `Row ${i + 1} of A with column ${j + 1} of B: ${fmt(A[i][0])}·(${fmt(B[0][j])}) + ${fmt(A[i][1])}·(${fmt(B[1][j])}) = ${fmt(v)}.`,
        [A[i][j] * B[i][j], A[0][j] * B[i][0] + A[1][j] * B[i][1]],
      );
    },
    () => {
      const b = pick([16, 32, 64]),
        i = pick([128, 256, 784]),
        o = pick([10, 64, 100]);
      return textProblem(
        `X has shape ${b} × ${i} (a batch). You want ${o} outputs per example with X·W. Which shape must W have?`,
        `${i} × ${o}`,
        [`${o} × ${i}`, `${b} × ${o}`, `${i} × ${b}`],
        `(${b} × ${i})·(${i} × ${o}) → (${b} × ${o}).`,
      );
    },
    () =>
      textProblem(
        'In which case is A·B equal to B·A for every A?',
        'When B is the identity matrix',
        ['Always', 'When A and B have the same shape', 'When B is symmetric'],
        'The identity changes nothing on either side. In general the order matters.',
      ),
  ],
});
