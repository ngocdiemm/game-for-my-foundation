defineLesson({
  id: 'diagonalisation',
  label: 'Diagonalise',
  title: 'Powers made easy',
  icon: '<path d="M6 6h28v24H6Z"/><circle cx="12" cy="11" r="2.500"/><circle cx="20" cy="18" r="2.500"/><circle cx="28" cy="25" r="2.500"/>',
  idea: 'With enough eigenvectors, <b>A = P·D·P⁻¹</b>. In the eigenvector basis a matrix only stretches, so high powers cost nothing and the long-term behaviour can be read from the eigenvalues.',
  medical:
    'Models with the states healthy, ill and recovered move by a matrix every week. Its eigenvalues tell where the population settles.',
  formula: 'A = P·D·P⁻¹     Aⁿ = P·Dⁿ·P⁻¹',
  code: `import numpy as np
A = np.array([[.9, .2], [.1, .8]])
w, P = np.linalg.eig(A)
print(w, P @ np.diag(w**50) @ np.linalg.inv(P))`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise: 'Diagonalise ( 2 1 ; 1 2 ) and use it to compute the 10th power.',
  quiz: {
    question: 'All eigenvalues have an absolute value below 1. What happens to Aⁿ·x?',
    options: ['It goes to 0 for every x', 'It explodes', 'It turns forever'],
    why: 'Split x into its eigenvector parts. Each step multiplies every part by its own λ, and a factor below 1 in size makes it smaller again and again. All parts shrink to 0, so their sum does too. It would explode only with some |λ| above 1.',
  },
  sections: [
    [
      'One equation for all eigenvectors',
      `Write the eigenvectors as columns of P and the eigenvalues on the diagonal of D. Then A·v = λ·v for all of them becomes
= A·P = P·D
If the eigenvectors are independent, P has an inverse and A = P·D·P⁻¹.`,
      checkQuestion(
        'What stands on the diagonal of D?',
        'The eigenvalues',
        ['The eigenvectors', 'The pivots'],
        'D holds the stretch factors, one for each eigenvector, in the same order as the columns of P. The eigenvectors themselves are the columns of P. Pivots come from elimination and are usually other numbers.',
      ),
    ],
    [
      'Powers',
      `The inner parts cancel:
> A² = P·D·P⁻¹·P·D·P⁻¹ = P·D²·P⁻¹
= Aⁿ = P·Dⁿ·P⁻¹
And Dⁿ only needs powers of single numbers.`,
      checkQuestion(
        'A has the eigenvalue 3. Which eigenvalue does A⁴ have?',
        '81',
        ['12', '3'],
        'For the eigenvector v, each step with A multiplies by 3. Four steps give 3·3·3·3 = 81, and the direction stays the same. The 12 comes from 3·4, which would mean adding instead of multiplying.',
      ),
    ],
    [
      'Long-term behaviour',
      `Split a start vector into eigenvectors. Every part grows with its own λ. After many steps the part with the largest |λ| wins.
> λ = 1 and λ = 0.7: after 20 steps 0.7²⁰ ≈ 0.0008
> Only the part with λ = 1 is left: the steady state`,
      checkQuestion(
        'The eigenvalues are 1 and 0.5. What remains after many steps?',
        'The part with λ = 1',
        ['The part with λ = 0.5', 'Nothing'],
        'The part with λ = 1 is multiplied by 1 each time, so it never changes. The other part is halved at every step: after 10 steps only about 0.001 of it is left. So the system settles into the first part.',
      ),
      barFigure({ label: 'Powers of 0.7', bars: [1, 2, 4, 8, 12].map((n) => ['n = ' + n, 0.7 ** n]) }),
    ],
    [
      'When it does not work',
      `An n × n matrix needs n independent eigenvectors. Different eigenvalues guarantee that. A repeated eigenvalue may or may not have enough.
> ( 1 1 ; 0 1 ) has λ = 1 twice, but only the direction (1, 0)
> It cannot be diagonalised`,
      checkQuestion(
        'A 3 × 3 matrix has the eigenvalues 1, 2 and 5. Can it be diagonalised?',
        'Yes, they are all different',
        ['No', 'Only if it is symmetric'],
        'Different eigenvalues always belong to independent eigenvectors. Here there are 3 of them, so P has 3 independent columns and an inverse. Symmetry would be enough too, but it is not needed. Only repeated eigenvalues can cause trouble.',
      ),
    ],
    [
      'Complex eigenvalues',
      `A rotation turns every real vector, so it has no real eigenvector. Its eigenvalues are complex numbers. For a rotation by 90° they are i and −i. Complex eigenvalues always mean: something is turning or oscillating. |λ| still tells whether it grows or fades.`,
      checkQuestion(
        'A system has eigenvalues with |λ| = 0.9 that are complex. What do you see?',
        'A fading oscillation',
        ['A growing oscillation', 'A straight line'],
        'Complex eigenvalues mean that the system turns, so its values swing up and down. The size |λ| = 0.9 multiplies the swing at each step, and a factor below 1 makes it smaller. A growing swing would need |λ| above 1.',
      ),
    ],
  ],
  problems: [
    () => {
      const l = randInt(2, 4),
        n = randInt(2, 4);
      return numberProblem(
        `A has the eigenvalue ${l}. Which eigenvalue does A<sup>${n}</sup> have?`,
        l ** n,
        `Each time A acts, its eigenvector is multiplied by ${l}. After ${n} times the factor is ${Array(n).fill(l).join('·')} = ${l ** n}, and the direction is still the same. This is a power: repeated multiplying, not repeated adding.`,
        [l * n, l + n, l],
      );
    },
    () => {
      const l = randInt(2, 8);
      const eq = (v, d = 2) =>
        (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '= ' : '≈ ') + fmt(v, d);
      return numberProblem(
        `A has the eigenvalue ${l}. Which eigenvalue does A⁻¹ have?`,
        1 / l,
        `A makes the eigenvector ${l} times longer, so A⁻¹ must make it ${l} times shorter to undo this. The factor is 1/${l} ${eq(1 / l)}. The factor −${l} would flip the vector and stretch it again, so nothing would be undone.`,
        [-l, l, 1 - l],
      );
    },
    () => {
      const a = randInt(1, 6),
        b = randInt(1, 6),
        k = randInt(2, 5);
      return textProblem(
        `A has the eigenvalues ${a} and ${b + 6}. What are the eigenvalues of A + ${k}·I?`,
        `${a + k} and ${b + 6 + k}`,
        [`${a * k} and ${(b + 6) * k}`, `${a} and ${b + 6}`, `${a + k} and ${b + 6}`],
        `For an eigenvector v: (A + ${k}·I)·v = λ·v + ${k}·v = (λ + ${k})·v. So every eigenvalue grows by ${k}: ${a} + ${k} = ${a + k} and ${b + 6} + ${k} = ${b + 6 + k}. The ${k} is added, not multiplied, and it is added to both.`,
      );
    },
    () => {
      const l = pick([0.5, 0.8, 0.9]),
        x = pick([100, 200]);
      return numberProblem(
        `x is an eigenvector with λ = ${l} and length ${x}. How long is A²·x?`,
        l * l * x,
        `A multiplies the length by ${l} each time it acts. First step: ${l}·${x} = ${fmt(l * x)}. Second step: ${l}·${fmt(l * x)} = ${fmt(l * l * x)}. So A² uses ${l}² = ${fmt(l * l)}, not 2·${l}.`,
        [2 * l * x, l * x, x],
      );
    },
  ],
});
