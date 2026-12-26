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
    why: 'Factoring is the expensive part, and it uses only A, not b. Do it once, and every new b needs just two quick triangular solves. Full elimination each time would repeat the same work 1,000 times.',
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
        'The multiplier says how many pivot rows you must subtract to get a 0 below the pivot. Here 12 − m·4 = 0, so m = 12/4 = 3. Subtracting the pivot row only once would leave 12 − 4 = 8, not 0.',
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
        'L writes down how many times each pivot row was subtracted. In the example, row 1 was subtracted 3 times from row 2, so a 3 stands in L. The solution x comes later, and it also depends on b.',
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
        'In an upper triangle the last line has only one unknown, so you can solve it at once. Put that value into the line above, and this line has only one unknown left too. The first line still contains all unknowns, so you cannot start there.',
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
        'The work is about n³/3. Replace n by 2n: (2n)³ = 8·n³, so it takes about 8 times as long. A factor of 4 is right for the later solves, which need only about n² steps.',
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
        'In elimination you divide by the pivot. Dividing by a tiny number gives huge multipliers, and small rounding errors grow with them. With the largest pivot, no multiplier is bigger than 1 in size. Whether the pivot is negative does not matter.',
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
        'The determinant is the product of the pivots: 3·2·4 = 24. The ones on the diagonal of L change nothing, and without a swap the sign stays. Adding the pivots to 9 would not measure any stretch.',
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
        `You want the number below the pivot to become 0. So ask how many times ${p} fits into ${p * m}: ${p * m}/${p} = ${m}. Subtracting the pivot row only once would leave ${p * m} − ${p} = ${p * m - p}, not 0.`,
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
        `The multiplier is ${a * m}/${a} = ${m}. Subtract ${m} times row 1 from row 2. The first number becomes 0, the second becomes ${b * m + u} − ${m}·${b} = ${u}. This new number is the pivot, not the old ${b * m + u}.`,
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
        `The first line contains only y₁, so y₁ = ${y1}. The second line says ${m}·y₁ + y₂ = ${m * y1 + y2}. Take away the part of y₁: y₂ = ${m * y1 + y2} − ${m}·${y1} = ${y2}.`,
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
        `The determinant is built by multiplying the pivots: ${p.join('·')} = ${Math.abs(v)}. ${s ? `Every row swap changes the sign, and there was one, so the result is ${fmt(v)}.` : 'There was no row swap, so the sign stays as it is.'} The sum of the pivots plays no role.`,
        [-v, p[0] + p[1] + p[2]],
      );
    },
  ],
});
