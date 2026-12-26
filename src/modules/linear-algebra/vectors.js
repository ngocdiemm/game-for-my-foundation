defineLesson({
  id: 'vectors',
  label: 'Vectors',
  title: 'Reach the target',
  icon: '<path d="M6 28 30 8M30 8h-9M30 8v9M6 28h12"/>',
  idea: 'A <b>vector</b> is a list of numbers and also an arrow. Scaling and adding vectors gives <b>linear combinations</b>, and everything you can reach is the <b>span</b>. A model represents every patient, image or word as a vector.',
  medical:
    'A gene expression profile is a vector with about 20,000 numbers. Patients with similar disease activity lie close together.',
  formula: 'w = a·u + b·v     ‖v‖ = √(Σ vᵢ²)',
  code: `import numpy as np
u, v = np.array([2, 1]), np.array([-1, 2])
w = 3 * u - 1 * v
np.linalg.norm(w)          # length`,
  reading: READ_MIT_LINEAR_ALGEBRA,
  exercise:
    'Write 3 patients as vectors with 4 features. Compute all distances. Then change glucose from mmol/L to mg/dL and compute again. What happened?',
  quiz: {
    question: 'u = (1, 3) and v = (−2, −6). What is their span?',
    options: ['A line', 'The whole plane', 'A single point'],
    why: 'v = −2·u, so both arrows lie on the same line.',
  },
  sections: [
    [
      'A list of numbers',
      `A <b>vector</b> is an ordered list of numbers. A patient can be a vector: v = (age, blood pressure, glucose) = (54, 130, 6.1). The count of numbers is the <b>dimension</b>. This patient lives in ℝ³, the space of all vectors with 3 real numbers.
A small greyscale image with 28 × 28 pixels is a vector with 784 numbers. A word in a language model is a vector with hundreds or thousands of numbers.`,
      checkQuestion(
        'A vector holds the 12 lab values of one patient. In which space does it live?',
        'ℝ¹²',
        ['ℝ¹', 'ℝ¹⁴⁴'],
        'The dimension is the count of numbers in the list.',
      ),
    ],
    [
      'An arrow',
      `With 2 numbers you can draw it. v = (3, 2) is an arrow that goes 3 to the right and 2 up. Two arrows with the same length and direction are the same vector, wherever you draw them.`,
      checkQuestion(
        'You draw the arrow (3, 2) starting at the point (5, 5). Is it still the same vector?',
        'Yes, length and direction did not change',
        ['No, it now ends at (8, 7)', 'No, a vector must start at the origin'],
        'A vector is only length and direction. Where you draw it does not matter.',
      ),
    ],
    [
      'Add and scale',
      `Work on each position separately.
= (a, b) + (c, d) = (a + c, b + d)     k·(a, b) = (k·a, k·b)
> (1, 2) + (3, −1) = (4, 1)
> 2·(1, 2) = (2, 4), the same direction and twice as long
> −1·(1, 2) = (−1, −2), the opposite direction
To add arrows, put the tail of the second one on the tip of the first.`,
      checkQuestion(
        'What is (2, 5) + (1, −3)?',
        '(3, 2)',
        ['(3, 8)', '(2, −15)'],
        'Add each position on its own: 2 + 1 and 5 − 3.',
      ),
    ],
    [
      'Length',
      `Pythagoras gives the length, called the <b>norm</b>:
= ‖v‖ = √( v₁² + v₂² + ... + vₙ² )
> ‖(3, 4)‖ = √(9 + 16) = 5
Divide a vector by its length and you get a <b>unit vector</b> of length 1. The distance between two patients is ‖u − v‖. The L1 norm |v₁| + |v₂| + ... is a common alternative.`,
      checkQuestion('What is the length of (6, 8)?', '10', ['14', '100'], '√(36 + 64) = √100 = 10.'),
    ],
    [
      'Linear combinations',
      `Take some vectors, scale them, add them up:
= w = a·u + b·v
The set of everything you can reach is the <b>span</b>. In the plane, two arrows that do not lie on one line reach every point. Two arrows on the same line reach only that line.`,
      checkQuestion(
        'Which vector is a linear combination of (1, 0) and (0, 0)?',
        '(7, 0)',
        ['(0, 7)', '(1, 1)'],
        'The zero vector adds nothing, so only multiples of (1, 0) can be reached.',
      ),
    ],
    [
      'Basis',
      `A <b>basis</b> is a smallest set of vectors that reaches everything. The standard basis of the plane is e₁ = (1, 0) and e₂ = (0, 1), because (3, 2) = 3·e₁ + 2·e₂. Other bases describe the same point with other numbers. Finding a <b>better basis</b> for data is the idea behind PCA and learned embeddings.`,
      checkQuestion(
        'How many vectors does a basis of the plane have?',
        'Exactly 2',
        ['At least 1', 'As many as you like'],
        'One is too few to reach everything, and a third one is never needed.',
      ),
    ],
  ],
  problems: [
    () => {
      const t = pick([
          [3, 4, 5],
          [6, 8, 10],
          [5, 12, 13],
          [8, 6, 10],
        ]),
        s = [pick([-1, 1]), pick([-1, 1])];
      return numberProblem(
        `What is the length of ${vectorText([t[0] * s[0], t[1] * s[1]])}?`,
        t[2],
        `√(${t[0] ** 2} + ${t[1] ** 2}) = √${t[2] ** 2} = ${t[2]}. Signs vanish when you square.`,
        [t[0] + t[1], t[2] ** 2],
      );
    },
    () => {
      const u = [randInt(-5, 5), randInt(-5, 5)],
        v = [randInt(-5, 5), randInt(-5, 5)],
        k = randInt(2, 3);
      return textProblem(
        `u = ${vectorText(u)}, v = ${vectorText(v)}. What is u + ${k}v?`,
        vectorText([u[0] + k * v[0], u[1] + k * v[1]]),
        [
          vectorText([u[0] + v[0], u[1] + v[1]]),
          vectorText([k * (u[0] + v[0]), k * (u[1] + v[1])]),
          vectorText([u[0] - k * v[0], u[1] - k * v[1]]),
          vectorText([u[0] + k * v[0] + 1, u[1] + k * v[1]]),
        ],
        `Scale v first: ${vectorText([k * v[0], k * v[1]])}. Then add position by position.`,
      );
    },
    () => {
      const a = [randInt(0, 6), randInt(0, 6)],
        p = pick([
          [3, 4],
          [4, 3],
          [-3, 4],
        ]);
      return numberProblem(
        `How far apart are the points ${vectorText(a)} and ${vectorText([a[0] + p[0], a[1] + p[1]])}?`,
        5,
        `The difference is ${vectorText(p)}. Its length is √(9 + 16) = 5.`,
        [7, Math.abs(p[0] + p[1]), 25],
      );
    },
    () => {
      const k = randNonZero(-3, 3),
        u = [randNonZero(-3, 3), randNonZero(-3, 3)];
      const kk = k === 1 ? 2 : k;
      return textProblem(
        `Can ${vectorText(u)} and ${vectorText([u[0] * kk, u[1] * kk])} together reach every point of the plane?`,
        'No, they lie on one line',
        ['Yes, two vectors always can', 'Yes, because neither is zero', 'No, you always need three'],
        `The second is ${fmt(kk)} times the first, so it adds no new direction.`,
      );
    },
  ],
});
