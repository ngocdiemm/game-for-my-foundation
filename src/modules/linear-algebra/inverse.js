defineLesson({
  id: 'inverse',
  label: 'Inverse',
  title: 'Undo a matrix',
  icon: '<path d="M8 18a12 11 0 1 1 4 8"/><path d="M12 31v-6h-6"/>',
  idea: 'The <b>inverse</b> undoes a matrix. It exists only for square matrices that lose no information. For a product the order flips: first off is the last thing you put on.',
  medical:
    'CT scanners measure sums of tissue density along rays. Rebuilding the image means inverting that measurement, and noise makes this delicate.',
  formula: 'A⁻¹·A = I     (A·B)⁻¹ = B⁻¹·A⁻¹',
  code: `import numpy as np
A = np.array([[2., 1.], [1., 1.]])
print(np.linalg.inv(A) @ A)      # the identity
print(np.linalg.cond(A))         # large = delicate`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise: 'Find the inverse of ( 1 2 ; 3 7 ) by hand and check it with a product.',
  quiz: {
    question: 'A matrix sends both (1, 2) and (3, 1) to (5, 5). Can it have an inverse?',
    options: ['No, two inputs share one output', 'Yes, always', 'Only if it is symmetric'],
    why: 'The inverse would not know which input to return.',
  },
  sections: [
    [
      'What an inverse does',
      `If A moves v to w, then A⁻¹ moves w back to v.
= A⁻¹·A = A·A⁻¹ = I
> A doubles everything, so A⁻¹ halves everything
> A turns by 30° to the left, so A⁻¹ turns by 30° to the right`,
      checkQuestion(
        'A stretches x by 4 and y by 5. What does its inverse do?',
        'It divides x by 4 and y by 5',
        ['It subtracts 4 and 5', 'It stretches by 5 and 4'],
        'Undo a multiplication with a division.',
      ),
    ],
    [
      'When there is none',
      `These statements all say the same about a square matrix:
- It has no inverse (it is singular).
- Its determinant is 0.
- Its columns are dependent.
- Some vector that is not zero is sent to zero.
One of them is enough to know the others.`,
      checkQuestion(
        'A·v = 0 for v = (1, −1). What do you know?',
        'A has no inverse',
        ['A is the zero matrix', 'A is orthogonal'],
        'Both v and the zero vector go to 0, so there is no way back.',
      ),
    ],
    [
      'Socks and shoes',
      `You put on socks, then shoes. To undo it, the shoes come off first.
= (A·B)⁻¹ = B⁻¹·A⁻¹
The same flip happens with the transpose. And the two can be swapped: (Aᵀ)⁻¹ = (A⁻¹)ᵀ.`,
      checkQuestion(
        'What is (A·B·C)⁻¹?',
        'C⁻¹·B⁻¹·A⁻¹',
        ['A⁻¹·B⁻¹·C⁻¹', '(C·B·A)'],
        'Undo the last step first.',
      ),
    ],
    [
      'Find it by elimination',
      `Write A and I side by side. Use row steps until the left side is I. The right side is then the inverse.
> Start: ( 1 2 1 0 ; 0 1 0 1 ), left half A, right half I
> Subtract 2 times row 2 from row 1
> Result: ( 1 0 1 −2 ; 0 1 0 1 ), so the inverse is ( 1 −2 ; 0 1 )
Check by multiplying: ( 1 2 ; 0 1 ) · ( 1 −2 ; 0 1 ) = ( 1 0 ; 0 1 ).`,
      checkQuestion(
        'What is the inverse of ( 1 5 ; 0 1 )?',
        '( 1 −5 ; 0 1 )',
        ['( 1 5 ; 0 1 )', '( 1 0 ; 5 1 )'],
        'Adding 5 times row 2 is undone by subtracting it.',
      ),
    ],
    [
      'Almost singular',
      `A matrix can have an inverse and still cause trouble. If its columns are nearly parallel, tiny errors in b become huge errors in x. The condition number measures this.
> x + y = 2 and x + 1.001y = 2 gives x = 2, y = 0
> Change the last 2 to 2.001 and you get x = 1, y = 1
A change of 0.001 moved the answer by 1.`,
      checkQuestion(
        'The condition number of a system is 10⁸. What does it mean?',
        'Small measurement errors may ruin the answer',
        ['The system has no solution', 'The answer is very exact'],
        'Errors can be multiplied by up to that number.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(2, 5),
        b = pick([4, 5, 8, 10]);
      return textProblem(
        `What is the inverse of the diagonal matrix with ${a} and ${b}?`,
        `Diagonal with 1/${a} and 1/${b}`,
        [`Diagonal with −${a} and −${b}`, `Diagonal with 1/${b} and 1/${a}`, 'It has none'],
        'Each axis is scaled back on its own.',
      );
    },
    () => {
      const a = randInt(2, 4),
        c = 1,
        b = randInt(1, 4),
        d = pick([1, 2, 3]);
      const D = a * d - b * c;
      return D
        ? numberProblem(
            `A has the rows (${a}, ${b}) and (${c}, ${d}). What is the top left entry of A⁻¹?`,
            d / D,
            `The determinant is ${a}·${d} − ${b}·${c} = ${fmt(D)}. The entry is d divided by it: ${d}/${fmt(D)} = ${fmt(d / D)}.`,
            [a / D, -b / D, d],
          )
        : textProblem(
            `A has the rows (${a}, ${b}) and (${c}, ${d}). What is its inverse?`,
            'It has none',
            ['The transpose', 'A itself'],
            `The determinant is ${a * d} − ${b * c} = 0.`,
          );
    },
    () => {
      const k = randInt(2, 5);
      return numberProblem(
        `For which value of t has the matrix with rows (2, ${k}) and (4, t) no inverse?`,
        2 * k,
        `The determinant 2t − ${4 * k} must be 0, so t = ${2 * k}.`,
        [k, 4 * k, 0],
      );
    },
    () => {
      const a = randInt(2, 6);
      return numberProblem(
        `det A = ${a}. What is det(A⁻¹)?`,
        1 / a,
        `The product of both must be det I = 1, so it is 1/${a}.`,
        [-a, a, 1],
      );
    },
  ],
});
