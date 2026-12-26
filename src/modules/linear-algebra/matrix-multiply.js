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
    why: 'Matrix products can be grouped freely: W₂·(W₁·x) = (W₂·W₁)·x. And W₂·W₁ is just one matrix, so both layers act like a single one. The order must stay as it is, and only an activation in between adds new power.',
  },
  sections: [
    [
      'One action after another',
      `If B moves space and then A moves space, the combined move is the matrix A·B. Read it from right to left: B acts first. This is why matrix multiplication exists.`,
      checkQuestion(
        'In A·B·x, which matrix acts on x first?',
        'B',
        ['A', 'Both at the same time'],
        'The vector x stands on the right, directly next to B. So B·x is computed first, and then A acts on that result. We read text from left to right, but matrices act from right to left.',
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
        'Multiply the first numbers, then the second numbers, and add: 1·3 + 2·4 = 3 + 8 = 11. The 10 comes from the wrong pairs 1·4 + 2·3, and 24 from multiplying all four numbers.',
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
        'A row of the first matrix must have as many numbers as a column of the second. In (2 × 3) · (3 × 5) the inner numbers are 3 and 3, so it works and gives 2 × 5. In the other products 3 meets 2, or 5 meets 2.',
      ),
    ],
    [
      'What is different from normal numbers',
      `- The order matters: A·B is usually not B·A.
- A·(B·C) = (A·B)·C, so you may group as you like.
- (A·B)ᵀ = Bᵀ·Aᵀ, the order flips.
- A·I = I·A = A`,
      checkQuestion(
        'What is (A·B)ᵀ?',
        'Bᵀ·Aᵀ',
        ['Aᵀ·Bᵀ', 'A·B'],
        'Shapes show why the order flips. Let A be 2 × 3 and B be 3 × 5, so (A·B)ᵀ is 5 × 2. Bᵀ·Aᵀ is (5 × 3) · (3 × 2), which gives 5 × 2 as needed. Aᵀ·Bᵀ would be (3 × 2) · (5 × 3), and that does not even fit.',
      ),
    ],
    [
      'Elementwise product',
      `The symbol ⊙ means multiplying matching positions of two matrices with the same shape. In NumPy and PyTorch, <code>A * B</code> is elementwise and <code>A @ B</code> is the matrix product. Mixing them up gives wrong results without an error message.`,
      checkQuestion(
        'In NumPy, which line computes the matrix product?',
        'A @ B',
        ['A * B', 'A + B'],
        'The @ sign combines rows with columns, as the matrix rule asks. The star only multiplies numbers at the same position, and + only adds them. For square matrices the star gives no error, so this mistake is easy to miss.',
      ),
    ],
    [
      'Why GPUs?',
      `A product of two n × n matrices needs about n³ multiplications, and all of them are independent. A GPU does thousands at the same time. That is a big part of why deep learning became practical.`,
      checkQuestion(
        'You double n. How much more work is an n × n matrix product with the simple method?',
        'About 8 times',
        ['About 2 times', 'About 4 times'],
        'The work grows like n³. With 2n you get (2n)³ = 2³·n³ = 8·n³, so 8 times as much. The result has only 4 times as many entries, but each entry also needs twice as many multiplications.',
      ),
    ],
  ],
  problems: [
    () => {
      const [a, b, d, e] = [randInt(2, 6), randInt(2, 6), randInt(2, 6), randInt(2, 6)];
      return textProblem(
        `A is ${a} × ${b} and B is ${b} × ${d}. What is the shape of A·B?`,
        `${a} × ${d}`,
        [
          `${b} × ${b}`,
          `${d} × ${a}`,
          `${a} × ${b}`,
          `${b} × ${d}`,
          'It is not possible',
          `${a + b} × ${b + d}`,
        ],
        `The inner numbers are both ${b}, so the product is possible, and they disappear. A gives the number of rows, ${a}, and B gives the number of columns, ${d}. So the result is ${a} × ${d}.`,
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
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return numberProblem(
        `${matrixHtml(A, (r) => r === i)} · ${matrixHtml(B, (r, k) => k === j)}<br>What is the entry in row ${i + 1}, column ${j + 1}?`,
        v,
        `Take row ${i + 1} of A and column ${j + 1} of B, multiply in pairs and add: ${fmt(A[i][0])}·${br(B[0][j])} + ${fmt(A[i][1])}·${br(B[1][j])} = ${fmt(A[i][0] * B[0][j])} + ${fmt(A[i][1] * B[1][j])} = ${fmt(v)}. All other numbers in A and B do not matter for this entry.`,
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
        `The inner numbers must match: X has ${i} columns, so W needs ${i} rows. Each output is one column of W, so W has ${o} columns. Check: (${b} × ${i})·(${i} × ${o}) → (${b} × ${o}), one row per example.`,
      );
    },
    () =>
      textProblem(
        'In which case is A·B equal to B·A for every A?',
        'When B is the identity matrix',
        ['Always', 'When A and B have the same shape', 'When B is symmetric'],
        'The identity changes nothing, so A·I and I·A are both simply A. For other matrices the order usually matters: stretching and then turning is not the same as turning and then stretching. An equal shape or symmetry does not change that.',
      ),
  ],
});
