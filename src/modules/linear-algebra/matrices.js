defineLesson({
  id: 'matrices',
  label: 'Matrices',
  title: 'Move the plane',
  icon: '<path d="M10 5H6v24h4M30 5h4v24h-4M14 12h3M23 12h3M14 22h3M23 22h3"/>',
  idea: 'A <b>matrix</b> is an action on space. Its columns show where the basis vectors land, and everything else follows. A neural network layer is a matrix followed by a simple bend.',
  medical:
    'Aligning two brain scans of the same patient uses a matrix that rotates, scales and shears one image onto the other.',
  formula: 'A·x = x₁·(column 1) + x₂·(column 2)',
  code: `import numpy as np
A = np.array([[0, -1],
              [1,  0]])      # turn 90 degrees left
A @ np.array([3, 1])         # [-1, 3]`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise:
    'Write the matrix that rotates by angle θ. Check that rotating by 30° three times equals rotating by 90° once.',
  quiz: {
    question: 'The columns of A are (2, 0) and (0, 3). Where does (1, 1) go?',
    options: ['(2, 3)', '(3, 2)', '(5, 5)'],
    why: 'The first number of (1, 1) says how much of column 1 to take, the second how much of column 2. So the result is 1·(2, 0) + 1·(0, 3) = (2, 3). Swapping the entries to (3, 2) would mix up the two columns.',
  },
  sections: [
    [
      'A table of numbers',
      `A <b>matrix</b> is a table with rows and columns. A 2 × 3 matrix has 2 rows and 3 columns, always rows first. The entry Aᵢⱼ sits in row i and column j. A dataset is a matrix too: one row per patient, one column per feature.`,
      checkQuestion(
        'A dataset has 200 patients and 8 features. What is the shape of the data matrix?',
        '200 × 8',
        ['8 × 200', '1600 × 1'],
        'The number of rows always comes first. Each patient fills one row and each feature one column, so the shape is 200 × 8. Writing 8 × 200 would describe a table with 8 patients and 200 features.',
      ),
    ],
    [
      'Matrix times vector',
      `Take the dot product of every row with the vector.
= ( a  b ; c  d ) · (x, y) = (a·x + b·y, c·x + d·y)
> Rows (2, 1) and (0, 3), vector (4, 5)
> First: 2·4 + 1·5 = 13. Second: 0·4 + 3·5 = 15
> The result is (13, 15)
An m × n matrix takes a vector with n numbers and returns one with m numbers.`,
      checkQuestion(
        'A 3 × 5 matrix multiplies a vector. How many numbers must the vector have?',
        '5',
        ['3', '15'],
        '3 × 5 means 3 rows with 5 numbers each. A row is multiplied entry by entry with the vector, so the vector needs exactly 5 numbers. The 3 tells how many numbers come out.',
      ),
    ],
    [
      'The second view: mixing columns',
      `The same result is a combination of the columns: x times the first column plus y times the second column. So the columns tell you <b>where the basis vectors land</b>. The first column is where (1, 0) goes, the second is where (0, 1) goes.`,
      checkQuestion(
        'Where does a matrix send (0, 1)?',
        'To its second column',
        ['To its second row', 'To the origin'],
        'The result is x times column 1 plus y times column 2. For (0, 1) this is 0 times the first plus 1 times the second, so only the second column is left. Rows show what goes into a result, not where a point lands.',
      ),
    ],
    [
      'A matrix moves space',
      `Think of a matrix as an action on the whole plane. Straight lines stay straight, and the origin stays fixed.
- ( 2 0 ; 0 2 ) doubles every length
- ( −1 0 ; 0 1 ) mirrors left and right
- ( 0 −1 ; 1 0 ) turns by 90° to the left
- ( 1 1 ; 0 1 ) shears, like pushing a stack of cards
- ( 1 0 ; 0 1 ) is the <b>identity</b> I. It changes nothing.`,
      checkQuestion(
        'What does ( 3 0 ; 0 3 ) do to the plane?',
        'It makes every arrow 3 times longer',
        ['It turns every arrow by 3°', 'It moves every point 3 to the right'],
        'The columns are (3, 0) and (0, 3), so (x, y) goes to (3x, 3y). Every arrow keeps its direction and becomes 3 times as long. A move to the right is impossible, because a matrix always leaves the origin where it is.',
      ),
    ],
    [
      'Transpose',
      `Aᵀ swaps rows and columns. A 2 × 3 matrix becomes 3 × 2. A matrix with A = Aᵀ is <b>symmetric</b>. Covariance matrices are symmetric.`,
      checkQuestion(
        'A is a 4 × 7 matrix. What is the shape of Aᵀ?',
        '7 × 4',
        ['4 × 7', '7 × 7'],
        'Transposing turns each row into a column. The 4 rows become 4 columns and the 7 columns become 7 rows, so Aᵀ is 7 × 4. The shape stays the same only for square matrices.',
      ),
    ],
    [
      'A neural network layer',
      `= h = activation( W·x + b )
W is a matrix with one row for each neuron. A layer from 784 inputs to 100 neurons has a W with 100 rows and 784 columns, so 78,400 weights, plus 100 biases. The matrix turns and stretches the data, the activation bends it.`,
      checkQuestion(
        'A layer maps 10 inputs to 5 neurons. How many weights are in W, without biases?',
        '50',
        ['15', '55'],
        'Each of the 5 neurons has its own row with one weight for each of the 10 inputs. That makes 5·10 = 50 weights. Adding 10 + 5 misses that every input is linked to every neuron, and 55 also counts the 5 biases.',
      ),
    ],
  ],
  problems: [
    () => {
      const m = randInt(2, 5),
        n = randInt(2, 5);
      return textProblem(
        `A is a ${m} × ${n} matrix. How many numbers must x have so that A·x works, and how many come out?`,
        `${n} in, ${m} out`,
        [
          `${m} in, ${n} out`,
          `${m} in, ${m} out`,
          `${n} in, ${n} out`,
          `${m * n} in, 1 out`,
          `${m * n} in, ${m * n} out`,
        ],
        `Each row of A has ${n} numbers, one per column, and every number needs a partner in x. So x has ${n} numbers. Each of the ${m} rows then gives one result, so ${m} numbers come out.`,
      );
    },
    () => {
      const A = [
          [randInt(-3, 4), randInt(-3, 4)],
          [randInt(-3, 4), randInt(-3, 4)],
        ],
        x = [randInt(-3, 4), randInt(-3, 4)],
        r = A.map((a) => a[0] * x[0] + a[1] * x[1]),
        t = [A[0][0] * x[0] + A[1][0] * x[1], A[0][1] * x[0] + A[1][1] * x[1]];
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      return textProblem(
        `${matrixHtml(A)} times ${vectorText(x)} = ?`,
        vectorText(r),
        [
          vectorText(t),
          vectorText([A[0][0] * x[0], A[1][1] * x[1]]),
          vectorText([r[1], r[0]]),
          vectorText([r[0] + 1, r[1]]),
          vectorText([r[0], r[1] - 1]),
        ],
        `Row 1 with the vector: ${fmt(A[0][0])}·${br(x[0])} + ${fmt(A[0][1])}·${br(x[1])} = ${fmt(r[0])}. Row 2: ${fmt(A[1][0])}·${br(x[0])} + ${fmt(A[1][1])}·${br(x[1])} = ${fmt(r[1])}. Each row gives one entry of the result. Going down the columns instead of along the rows is a common mistake.`,
      );
    },
    () => {
      const q = pick([
        [
          [
            [0, -1],
            [1, 0],
          ],
          'Turns by 90° to the left',
        ],
        [
          [
            [-1, 0],
            [0, 1],
          ],
          'Mirrors left and right',
        ],
        [
          [
            [3, 0],
            [0, 3],
          ],
          'Makes everything 3 times longer',
        ],
        [
          [
            [1, 0],
            [0, 0],
          ],
          'Flattens everything onto the x axis',
        ],
      ]);
      const seen = {
        'Turns by 90° to the left': 'Both arrows made a quarter turn to the left and kept their length.',
        'Mirrors left and right': 'The x direction is reversed and the y direction stays, like in a mirror.',
        'Makes everything 3 times longer': 'Both keep their direction and become 3 times as long.',
        'Flattens everything onto the x axis': 'The height is lost, so every point drops onto the x axis.',
      };
      return textProblem(
        `What does ${matrixHtml(q[0])} do to the plane?`,
        q[1],
        [
          'Turns by 90° to the left',
          'Mirrors left and right',
          'Makes everything 3 times longer',
          'Flattens everything onto the x axis',
        ],
        `The first column shows where (1, 0) lands: at ${vectorText([q[0][0][0], q[0][1][0]])}. The second column shows where (0, 1) lands: at ${vectorText([q[0][0][1], q[0][1][1]])}. ${seen[q[1]]}`,
      );
    },
    () => {
      const i = randInt(3, 20) * 10,
        o = randInt(2, 9) * 10;
      return numberProblem(
        `A layer maps ${i} inputs to ${o} neurons, with biases. How many parameters does it have?`,
        i * o + o,
        `Every neuron has one weight per input: ${i}·${o} = ${i * o} weights. Each neuron also has one bias, so add ${o}: ${i * o} + ${o} = ${i * o + o}. The biases belong to the ${o} neurons, not to the ${i} inputs.`,
        [i * o, i + o, i * o + i],
      );
    },
  ],
});
