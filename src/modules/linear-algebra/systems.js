defineLesson({
  id: 'systems',
  label: 'Systems',
  title: 'Solve by elimination',
  icon: '<path d="M5 28 33 7M7 6l24 22"/><circle cx="19.500" cy="17" r="3"/>',
  idea: '<b>Elimination</b> removes one unknown at a time until the answer can be read off. The same procedure solves systems with thousands of unknowns. A system can have one, none or infinitely many solutions.',
  medical:
    'Dose planning, image reconstruction in CT and mixed models in genetics all end in large linear systems.',
  formula: 'A·x = b  →  x = A⁻¹·b, if det A ≠ 0',
  code: `import numpy as np
A = np.array([[2., 1.], [1., -1.]])
b = np.array([7., 2.])
np.linalg.solve(A, b)        # [3. 1.]`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise:
    'Solve a system with 3 equations by hand and check it with NumPy. Then make it unsolvable by changing one number.',
  quiz: {
    question:
      'You have 100 weights but only 20 training examples. How many weight settings fit a linear model perfectly?',
    options: ['Usually infinitely many', 'Exactly one', 'None'],
    why: 'Each example is one equation, so there are 20 equations for 100 unknowns. After all of them are met, at least 80 directions are still free, and moving along them costs no error. Regularisation or the training method then decides which solution you get.',
  },
  sections: [
    [
      'Several equations at once',
      `> 2x + y = 7
> x − y = 2
One pair (x, y) must satisfy both. Each equation is a line, and the solution is the point where the lines cross. With matrices the whole system is one line of text:
= A·x = b`,
      checkQuestion(
        'What does the solution of two linear equations in x and y look like in a drawing?',
        'The point where two lines cross',
        ['The area between two lines', 'The steeper of the two lines'],
        'Each equation draws one line, and every point on it solves that equation. To solve both, a point must lie on both lines at once. That is where they cross, not an area beside them.',
      ),
    ],
    [
      'Elimination',
      `Subtract a multiple of one equation from another so that one unknown disappears. This is <b>Gaussian elimination</b>.
> Start: 2x + y = 7 and x − y = 2
> Take equation 2 minus ½ of equation 1: −1.5y = −1.5, so y = 1
> Put it back: 2x + 1 = 7, so x = 3
> Check in equation 2: 3 − 1 = 2 ✓
You may multiply an equation by a number, swap two equations, or add a multiple of one to another. The solution stays the same.`,
      checkQuestion(
        'Which step may change the solution?',
        'Multiplying one equation by 0',
        ['Swapping two equations', 'Adding one equation to another'],
        'Multiplying by 0 turns an equation into 0 = 0, which is true for every x and y. Its information is gone, so false solutions can appear. Swapping or adding equations can be undone, so nothing is lost there.',
      ),
    ],
    [
      'How many solutions?',
      `- <b>One</b>: the lines cross.
- <b>None</b>: the lines are parallel.
- <b>Infinitely many</b>: both equations describe the same line.
More unknowns than equations usually means infinitely many solutions. A neural network with more weights than data points is in this situation.`,
      checkQuestion(
        'x + y = 2 and x + y = 5. How many solutions?',
        'None',
        ['One', 'Infinitely many'],
        'Both equations have the same left side, but the same sum cannot be 2 and 5 at once. As lines, they have the same slope and different heights, so they are parallel and never meet. Equal right sides would give infinitely many solutions.',
      ),
    ],
    [
      'The inverse',
      `A⁻¹ is the matrix that undoes A, so A⁻¹·A = I. Then x = A⁻¹·b. For a 2 × 2 matrix:
= ( a b ; c d )⁻¹ = 1/(ad − bc) · ( d −b ; −c a )
> A = ( 2 1 ; 1 1 ): ad − bc = 1, so A⁻¹ = ( 1 −1 ; −1 2 )
If ad − bc = 0, there is no inverse. The matrix has squashed the plane flat, and nobody can undo that.`,
      checkQuestion(
        'When does a 2 × 2 matrix have no inverse?',
        'When ad − bc = 0',
        ['When one entry is 0', 'When all entries are positive'],
        'The formula for the inverse divides by ad − bc, and nobody can divide by 0. In the picture, the matrix squashes the plane flat, so many points land on the same spot. A single 0 entry is harmless: ( 1 0 ; 0 1 ) has an inverse.',
      ),
    ],
    [
      'Practice in code',
      `Do not compute the inverse to solve a system. <code>np.linalg.solve(A, b)</code> uses elimination. It is faster and has smaller rounding errors.`,
      checkQuestion(
        'Why use np.linalg.solve instead of the inverse?',
        'It is faster and rounds less',
        ['The inverse is always wrong', 'It works without a matrix'],
        'Solving uses elimination directly, which needs fewer steps than building the whole inverse first. Fewer steps also mean fewer rounding errors. The inverse is correct in theory, just slower and less exact on a computer.',
      ),
    ],
    [
      'When data disagree',
      `Real data have more equations than unknowns, and measurements contain noise. Then no exact solution exists. We look for the x with the smallest error instead. That is <b>least squares</b>, the topic of the projection lesson.`,
      checkQuestion(
        'You have 500 noisy measurements and 3 unknowns. What do you look for?',
        'The x with the smallest error',
        ['The exact solution', 'A system with fewer unknowns'],
        'Every measurement is one equation, and noise makes them contradict each other a little. So no x fits all 500 exactly. The best choice is the x whose predictions miss the data least. Dropping unknowns would not remove the noise.',
      ),
    ],
  ],
  problems: [
    () => {
      const x = randInt(-4, 5),
        y = randInt(-4, 5),
        a = randInt(1, 3),
        b = randInt(1, 3);
      const gap = x - y;
      return textProblem(
        `Solve: ${polyHtml([a, 0])} + ${b === 1 ? '' : b}y = ${fmt(a * x + b * y)} and x − y = ${fmt(x - y)}`,
        `x = ${fmt(x)}, y = ${fmt(y)}`,
        [
          `x = ${fmt(y)}, y = ${fmt(x)}`,
          `x = ${fmt(x + 1)}, y = ${fmt(y + 1)}`,
          `x = ${fmt(-x)}, y = ${fmt(y)}`,
          `x = ${fmt(x + 2)}, y = ${fmt(y - 1)}`,
        ],
        `The second equation gives x = y${gap ? ` ${gap < 0 ? '−' : '+'} ${Math.abs(gap)}` : ''}. Put this in place of x in the first and collect the y: ${a + b}y = ${fmt((a + b) * y)}. Divide by ${a + b}: y = ${fmt(y)}. Then ${gap ? `x = ${fmt(y)} + ${fmt(gap)} = ${fmt(x)}` : `x = ${fmt(x)} as well`}.`,
      );
    },
    () => {
      const q = pick([
        [[1, 2], [2, 4], 4, 8, 'Infinitely many'],
        [[1, 2], [2, 4], 4, 9, 'None'],
        [[1, 2], [3, 1], 4, 5, 'Exactly one'],
      ]);
      return textProblem(
        `How many solutions? ${polyHtml([q[0][0], 0])} + ${q[0][1]}y = ${q[2]} and ${polyHtml([q[1][0], 0])} + ${q[1][1] === 1 ? '' : q[1][1]}y = ${q[3]}`,
        q[4],
        ['Infinitely many', 'None', 'Exactly one'],
        `${q[4] === 'Exactly one' ? 'No number turns the left side of equation 1 into that of equation 2. So the lines have different slopes and cross in exactly one point, here at x = 1.2 and y = 1.4.' : `The left side of equation 2 is exactly twice that of equation 1. ${q[4] === 'None' ? 'Twice the right side would be 2·4 = 8, but it says 9. So the lines are parallel and never meet.' : 'The right side is twice as large too, because 2·4 = 8. So both describe the same line, and every point on it is a solution.'}`}`,
      );
    },
    () => {
      const a = randInt(1, 4),
        d = randInt(1, 4),
        b = randInt(0, 3),
        e = randInt(0, 3),
        D = a * d - b * e;
      return textProblem(
        `Does ${matrixHtml([
          [a, b],
          [e, d],
        ])} have an inverse?`,
        D ? 'Yes' : 'No',
        [D ? 'No' : 'Yes', 'Only if it is symmetric'],
        `ad − bc = ${a}·${d} − ${b}·${e} = ${fmt(D)}. ${D ? 'The inverse divides by this number, and that works for everything except 0. Symmetry is not needed.' : 'The inverse would have to divide by this number, and dividing by 0 is impossible. The matrix squashes the plane flat.'}`,
      );
    },
  ],
});
