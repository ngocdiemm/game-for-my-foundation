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
    why: 'Multiplying u by −2 gives (−2, −6), which is exactly v. So both arrows lie on the same line, and mixing them never leaves that line. To fill the whole plane, the second arrow would need a different direction.',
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
        'The dimension counts how many numbers are in the list. One patient has 12 lab values, so the vector has 12 numbers and lives in ℝ¹². Multiplying 12·12 = 144 would count the cells of a square table, not the entries of a list.',
      ),
    ],
    [
      'An arrow',
      `With 2 numbers you can draw it. v = (3, 2) is an arrow that goes 3 to the right and 2 up. Two arrows with the same length and direction are the same vector, wherever you draw them.`,
      checkQuestion(
        'You draw the arrow (3, 2) starting at the point (5, 5). Is it still the same vector?',
        'Yes, length and direction did not change',
        ['No, it now ends at (8, 7)', 'No, a vector must start at the origin'],
        'An arrow stands for a move: 3 to the right and 2 up. Starting at (5, 5) the tip lands at (8, 7), but the move itself is the same. Only a change of length or direction would make a new vector.',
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
        'Each position is added on its own. First position: 2 + 1 = 3. Second position: 5 + (−3) = 2, so the sum is (3, 2). The result (3, 8) comes from losing the minus sign, and (2, −15) from multiplying.',
      ),
    ],
    [
      'Length',
      `Pythagoras gives the length, called the <b>norm</b>:
= ‖v‖ = √( v₁² + v₂² + ... + vₙ² )
> ‖(3, 4)‖ = √(9 + 16) = 5
Divide a vector by its length and you get a <b>unit vector</b> of length 1. The distance between two patients is ‖u − v‖. The L1 norm |v₁| + |v₂| + ... is a common alternative.`,
      checkQuestion(
        'What is the length of (6, 8)?',
        '10',
        ['14', '100'],
        'Square each number, add, then take the root: √(36 + 64) = √100 = 10. Adding 6 + 8 = 14 is the way along two sides of the triangle, but the arrow is the shortcut. Stopping at 100 forgets the root.',
      ),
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
        'A combination is a·(1, 0) + b·(0, 0) = (a, 0), because the zero vector adds nothing. So the second number is always 0. With a = 7 you get (7, 0), but (0, 7) and (1, 1) are out of reach.',
      ),
    ],
    [
      'Basis',
      `A <b>basis</b> is a smallest set of vectors that reaches everything. The standard basis of the plane is e₁ = (1, 0) and e₂ = (0, 1), because (3, 2) = 3·e₁ + 2·e₂. Other bases describe the same point with other numbers. Finding a <b>better basis</b> for data is the idea behind PCA and learned embeddings.`,
      checkQuestion(
        'How many vectors does a basis of the plane have?',
        'Exactly 2',
        ['At least 1', 'As many as you like'],
        'One vector reaches only a line, so one is too few. Two vectors with different directions reach every point. A third one could always be built from the first two, and a basis has no extra vectors.',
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
        `Square both numbers, add them, take the root: √(${t[0] ** 2} + ${t[1] ** 2}) = √${t[2] ** 2} = ${t[2]}. Signs do not matter, because squares are never negative. Adding the sizes ${t[0]} + ${t[1]} = ${t[0] + t[1]} is the way around the corner, not the direct way.`,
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
        `Scale v first, every entry times ${k}: ${k}v = ${vectorText([k * v[0], k * v[1]])}. Then add u position by position: ${fmt(u[0])} + ${fmt(k * v[0])} = ${fmt(u[0] + k * v[0])} and ${fmt(u[1])} + ${fmt(k * v[1])} = ${fmt(u[1] + k * v[1])}. The factor ${k} belongs only to v, so u is not multiplied.`,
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
        `Subtract the points to get the step between them: ${vectorText(p)}. Its length follows from Pythagoras: √(${p[0] ** 2} + ${p[1] ** 2}) = √25 = 5. Stopping at 25 forgets the root, and adding the two steps without squares does not give the direct distance.`,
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
        `Multiply the first vector by ${fmt(kk)} and you get the second one. So the second arrow lies on the same line and adds no new direction. Two vectors reach the whole plane only if neither is a multiple of the other.`,
      );
    },
  ],
});
