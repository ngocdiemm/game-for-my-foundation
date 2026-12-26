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
    why: 'An inverse must lead every output back to exactly one input. Here (5, 5) would have to go back to (1, 2) and to (3, 1) at the same time. That is impossible, and symmetry would not help.',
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
        'The inverse must bring every point back. What was multiplied by 4 comes back when you divide by 4, and the same goes for 5. Subtracting does not work: 2 becomes 8, and 8 − 4 = 4 is not 2.',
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
        'A sends (1, −1) to 0, but it also sends the zero vector to 0. Two inputs share one output, so no inverse can find the way back. A need not be the zero matrix, because other vectors may still give something else.',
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
        'C acts first, then B, then A. To undo everything, start with the last action: take back A, then B, then C. Read from right to left, that is C⁻¹·B⁻¹·A⁻¹. Keeping the old order would undo the wrong step first.',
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
        'The matrix ( 1 5 ; 0 1 ) adds 5 times the second number to the first. To undo this, subtract the same amount, so the 5 becomes −5. Check: (x, y) goes to (x + 5y, y), and x + 5y − 5y = x again.',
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
        'The condition number says how much relative errors can grow at most between the data and the answer. With 10⁸, an error of only 0.000001% in the data can become 100% in the answer. A solution exists, but you cannot trust it.',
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
        `The matrix multiplies the first number by ${a} and the second by ${b}. The inverse divides them again, so it has 1/${a} and 1/${b} in the same places. A minus sign would change the direction, not undo the stretch.`,
      );
    },
    () => {
      const a = randInt(2, 4),
        c = 1,
        b = randInt(1, 4),
        d = pick([1, 2, 3]);
      const D = a * d - b * c;
      const br = (v) => (v < 0 ? `(${fmt(v)})` : fmt(v));
      const eq = (v, d = 2) =>
        (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '= ' : '≈ ') + fmt(v, d);
      return D
        ? numberProblem(
            `A has the rows (${a}, ${b}) and (${c}, ${d}). What is the top left entry of A⁻¹?`,
            d / D,
            `The inverse swaps a and d, changes the signs of b and c, and divides all by the determinant. The determinant is ${a}·${d} − ${b}·${c} = ${fmt(D)}. So the top left entry is d divided by it: ${d}/${br(D)} ${eq(d / D)}.`,
            [a / D, -b / D, d],
          )
        : textProblem(
            `A has the rows (${a}, ${b}) and (${c}, ${d}). What is its inverse?`,
            'It has none',
            ['The transpose', 'A itself'],
            `The determinant is ${a}·${d} − ${b}·${c} = 0. The inverse would have to divide by this number, which is impossible. You can also see it in the rows: the first is ${a} times the second, so it brings nothing new.`,
          );
    },
    () => {
      const k = randInt(2, 5);
      return numberProblem(
        `For which value of t has the matrix with rows (2, ${k}) and (4, t) no inverse?`,
        2 * k,
        `There is no inverse when the determinant is 0. Here it is 2·t − ${k}·4, so 2t = ${4 * k} and t = ${2 * k}. Then the second row is exactly twice the first, so it brings nothing new.`,
        [k, 4 * k, 0],
      );
    },
    () => {
      const a = randInt(2, 6);
      const eq = (v, d = 2) =>
        (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '= ' : '≈ ') + fmt(v, d);
      return numberProblem(
        `det A = ${a}. What is det(A⁻¹)?`,
        1 / a,
        `A stretches areas by ${a}, and A⁻¹ must shrink them back. Together nothing changes: det A · det(A⁻¹) = det I = 1. So det(A⁻¹) = 1/${a} ${eq(1 / a)}. A minus sign would mean a flip, not an undo.`,
        [-a, a, 1],
      );
    },
  ],
});
