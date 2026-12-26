defineLesson({
  id: 'lu',
  label: 'LU',
  title: 'Elimination as a recipe',
  icon: '<path d="M6 6h12v24H6Z"/><path d="M22 6h12v24H22Z"/><path d="M6 6l12 24M22 6l12 24"/>',
  idea: 'Elimination writes A as <b>L·U</b>: a lower triangular matrix times an upper triangular one. After this work is done once, each new right side is cheap to solve.',
  medical:
    'In radiotherapy planning the same large system is solved again and again for new target doses. A stored factorisation saves the time.',
  formula: 'A = L·U     solve L·y = b, then U·x = y',
  code: `import scipy.linalg as la, numpy as np
A = np.array([[2., 1.], [6., 8.]])
lu = la.lu_factor(A)
print(la.lu_solve(lu, [3., 14.]))   # reuse lu for every new b`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise: 'Factor ( 2 1 ; 6 8 ) into L·U and use it to solve for b = (3, 14).',
  quiz: {
    question: 'You must solve A·x = b for 1,000 different b. What do you do?',
    options: ['Factor A once and reuse L and U', 'Run full elimination 1,000 times', 'Add up all b first'],
    why: 'The expensive part depends only on A.',
  },
  sections: [
    [
      'Pivots',
      `Elimination works column by column. The first number that is not zero in the current row is the pivot. Use it to clear everything below.
> 2x + y = 3
> 6x + 8y = 14
> The pivot is 2. The multiplier is 6/2 = 3
> Row 2 minus 3 times row 1: 5y = 5`,
      checkQuestion(
        'The pivot is 4 and the number below it is 12. What is the multiplier?',
        '3',
        ['8', '48'],
        '12/4 = 3. Subtract 3 times the pivot row.',
      ),
    ],
    [
      'Two triangles',
      `U is what remains after elimination. L remembers the multipliers and has ones on its diagonal.
= ( 2 1 ; 6 8 ) = ( 1 0 ; 3 1 ) · ( 2 1 ; 0 5 )
Nothing is lost: U shows the result, L shows how you got there.`,
      checkQuestion(
        'What do the entries of L below the diagonal hold?',
        'The multipliers of elimination',
        ['The solution x', 'The determinant'],
        'In the example the multiplier 3 sits there.',
      ),
    ],
    [
      'Solve in two easy steps',
      `With A = L·U the system becomes two triangular ones.
> b = (3, 14)
> L·y = b, from top to bottom: y₁ = 3, y₂ = 14 − 3·3 = 5
> U·x = y, from bottom to top: 5x₂ = 5, so x₂ = 1
> 2x₁ + 1 = 3, so x₁ = 1`,
      checkQuestion(
        'In which order do you solve U·x = y?',
        'From the last line upwards',
        ['From the first line downwards', 'In any order'],
        'The last line of an upper triangle has only one unknown.',
      ),
    ],
    [
      'How much work?',
      `For n equations the factorisation needs about n³/3 multiplications. Each solve afterwards needs only about n².
> n = 1,000: about 333 million, then 1 million per right side
So the first solution is expensive and all later ones are cheap.`,
      checkQuestion(
        'n doubles. How much longer does the factorisation take?',
        'About 8 times',
        ['About 2 times', 'About 4 times'],
        'It grows like n³.',
      ),
    ],
    [
      'Swap rows when needed',
      `If the pivot is 0, swap with a lower row. Even a very small pivot is bad, because dividing by it blows up rounding errors. So software always takes the largest number in the column as pivot. The swaps are stored in a permutation matrix P.
= P·A = L·U`,
      checkQuestion(
        'Why do programs choose the largest pivot?',
        'To keep rounding errors small',
        ['To make U symmetric', 'To avoid negative numbers'],
        'Dividing by tiny numbers makes errors huge.',
      ),
    ],
    [
      'A free determinant',
      `The determinant of a triangular matrix is the product of its diagonal. L has only ones, so
= det A = product of the pivots     (times −1 for each row swap)
> Pivots 2 and 5: det = 10. Check: 2·8 − 1·6 = 10 ✓`,
      checkQuestion(
        'The pivots are 3, 2 and 4, with no swap. What is det A?',
        '24',
        ['9', '0'],
        '3·2·4 = 24.',
      ),
    ],
  ],
  problems: [
    () => {
      const p = randInt(2, 5),
        m = randInt(2, 5);
      return numberProblem(
        `The pivot is ${p} and the number below it is ${p * m}. What is the multiplier?`,
        m,
        `${p * m}/${p} = ${m}.`,
        [p * m - p, p * p * m],
      );
    },
    () => {
      const a = randInt(1, 4),
        b = randInt(1, 5),
        m = randInt(2, 4),
        u = randInt(1, 6);
      return numberProblem(
        `Rows (${a}, ${b}) and (${a * m}, ${b * m + u}). What is the second pivot?`,
        u,
        `The multiplier is ${m}. ${b * m + u} − ${m}·${b} = ${u}.`,
        [b * m + u, m, u + b],
      );
    },
    () => {
      const m = randInt(2, 4),
        y1 = randInt(1, 5),
        y2 = randInt(1, 6);
      return numberProblem(
        `L has the rows (1, 0) and (${m}, 1), and b = (${y1}, ${m * y1 + y2}). What is y₂ in L·y = b?`,
        y2,
        `y₁ = ${y1}. Then y₂ = ${m * y1 + y2} − ${m}·${y1} = ${y2}.`,
        [m * y1 + y2, y1, m * y1],
      );
    },
    () => {
      const p = [randInt(2, 4), randInt(2, 5), randInt(1, 3)],
        s = pick([0, 1]);
      const v = p[0] * p[1] * p[2] * (s ? -1 : 1);
      return numberProblem(
        `Pivots ${p.join(', ')} with ${s ? 'one row swap' : 'no row swap'}. What is the determinant?`,
        v,
        `Multiply the pivots${s ? ' and change the sign once' : ''}: ${fmt(v)}.`,
        [-v, p[0] + p[1] + p[2]],
      );
    },
  ],
});
