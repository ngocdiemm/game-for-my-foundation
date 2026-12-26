defineLesson({
  id: 'double-integrals',
  label: 'Double integrals',
  title: 'Volumes under a landscape',
  icon: '<path d="M5 24 16 30 35 22 24 16Z"/><path d="M5 24V14M16 30V12M35 22V8M24 16V6"/><path d="M5 14 16 12 35 8 24 6Z"/>',
  idea: 'A <b>double integral</b> adds up thin columns under a surface. Compute it one variable at a time, and change coordinates if the region is round.',
  medical: 'The volume of an organ in a CT scan is a sum over all voxels: a triple integral in practice.',
  formula: '∬ f dA = ∫ ( ∫ f(x, y) dx ) dy',
  code: `from scipy.integrate import dblquad
v, err = dblquad(lambda y, x: x * y, 0, 2, 0, 3)
print(v)     # 9.0`,
  reading: READ_MIT_MULTIVARIABLE,
  exercise: 'Integrate x·y over the triangle with corners (0, 0), (1, 0) and (1, 1).',
  quiz: {
    question: 'Two variables have a joint density p(x, y). How do you get the density of x alone?',
    options: ['Integrate over y', 'Set y = 0', 'Divide by p(y)'],
    why: 'To know x alone, you must count every possible value of y. So add up the joint density over all y, which means integrating. Setting y = 0 looks at one slice only. Dividing by p(y) gives the density of x for a known y.',
  },
  sections: [
    [
      'Columns instead of strips',
      `Cut the region in the plane into small squares of area dA. Above each stands a column of height f(x, y). Add all columns and let the squares shrink. That is the volume under the surface.`,
      checkQuestion(
        'f = 3 everywhere above a region of area 5. What is the double integral?',
        '15',
        ['8', '3'],
        'The body has the same height 3 everywhere, so its volume is height times ground area: 3·5 = 15. Adding 3 + 5 = 8 does not give a volume. The 3 alone is only the height.',
      ),
    ],
    [
      'One variable at a time',
      `First hold y fixed and integrate over x. Then integrate the result over y.
> ∬ x·y dA for x from 0 to 2 and y from 0 to 3
> Inner: ∫ x·y dx = y·(4/2) = 2y
> Outer: ∫ 2y dy from 0 to 3 = 9`,
      checkQuestion(
        'What does y count as in the inner integral over x?',
        'A constant',
        ['A second x', 'Zero'],
        'In the inner integral only x moves. y stands still, so it behaves like a plain number and can be moved in front of the integral. It is not zero: its values come into play in the outer integral.',
      ),
    ],
    [
      'The order may be swapped',
      `On a rectangle the order does not matter (Fubini). If f is a product g(x)·h(y), the integral splits:
= ∬ g(x)·h(y) dA = ∫ g dx · ∫ h dy
> Above: ∫ x dx = 2, ∫ y dy = 4.5, product 9 ✓
In probability this is independence.`,
      checkQuestion(
        '∫ g dx = 4 and ∫ h dy = 0.5 on a rectangle. What is ∬ g·h dA?',
        '2',
        ['4.5', '8'],
        'On a rectangle a product splits into two separate integrals, and their results are multiplied: 4·0.5 = 2. Adding them gives 4.5, which is a common mistake. The 8 comes from dividing by 0.5.',
      ),
    ],
    [
      'Regions that are not rectangles',
      `The inner limits may depend on the outer variable.
> Triangle below y = x for x from 0 to 1
> ∬ 1 dA = ∫ ( ∫₀ˣ 1 dy ) dx = ∫ x dx = ½
Integrating 1 gives the area of the region. Always draw the region first.`,
      checkQuestion(
        'What does ∬ 1 dA measure?',
        'The area of the region',
        ['Always 1', 'The height'],
        'Over each small square dA stands a column of height 1. Its volume is 1·dA, the same number as its ground area. Adding them all gives the area of the region. The result is 1 only if the region has the area 1.',
      ),
    ],
    [
      'Polar coordinates',
      `Round regions are easier with radius and angle. A small patch far from the centre is wider, so
= dA = r·dr·dθ
> Area of a disc: ∫ from 0 to 2π, ∫ r dr from 0 to R = 2π·R²/2 = π·R²
The famous result ∫ e^(−x²) dx = √π is found this way.`,
      checkQuestion(
        'Which factor must not be forgotten in polar coordinates?',
        'r',
        ['θ', 'π'],
        'A small patch at distance r from the centre has the sides dr and r·dθ. So its area is r·dr·dθ: the further out, the wider the patch. Without the r, patches near the centre would count too much.',
      ),
    ],
    [
      'Averages and expectations',
      `= average of f = ( ∬ f dA ) / area
= E[f(X, Y)] = ∬ f(x, y)·p(x, y) dA
In many dimensions such integrals can no longer be computed on a grid: 10 points per axis in 100 dimensions are 10¹⁰⁰ points. Random sampling (Monte Carlo) does not suffer from this in the same way.`,
      checkQuestion(
        'Why not use a grid in 100 dimensions?',
        'The number of points explodes',
        ['Integrals do not exist there', 'A grid is too exact'],
        'Each axis multiplies the number of points. With 10 points per axis, 2 axes need 100 points and 100 axes need 10¹⁰⁰. No computer can handle that. The integrals do exist, and being too exact is not the problem.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(1, 4),
        b = randInt(1, 4),
        c = randInt(2, 6);
      return numberProblem(
        `Integrate f = ${c} over the rectangle 0 ≤ x ≤ ${a}, 0 ≤ y ≤ ${b}.`,
        a * b * c,
        `The height is ${c} everywhere, so the body is a box. The ground area is ${a}·${b} = ${a * b}. Times the height: ${a * b}·${c} = ${a * b * c}. The ground area alone is not enough, because this integral measures a volume.`,
        [a * b, a + b + c, c],
      );
    },
    () => {
      const a = randInt(1, 4),
        b = randInt(1, 4);
      return numberProblem(
        `Integrate x·y over 0 ≤ x ≤ ${a}, 0 ≤ y ≤ ${b}.`,
        (a * a * b * b) / 4,
        `x·y is a product on a rectangle, so split it. The part with x gives ${a}²/2 = ${fmt((a * a) / 2)}, the part with y gives ${b}²/2 = ${fmt((b * b) / 2)}. Multiply: ${fmt((a * a) / 2)}·${fmt((b * b) / 2)} = ${fmt((a * a * b * b) / 4)}. Each part brings its own division by 2.`,
        [(a * a * b * b) / 2, a * b, a * a * b * b],
      );
    },
    () => {
      const a = randInt(1, 6);
      return numberProblem(
        `What is the area of the triangle below y = x from x = 0 to ${a}, as ∬ 1 dA?`,
        (a * a) / 2,
        `At each x the triangle has the height x, so the inner integral gives x. Then ∫ x dx from 0 to ${a} is ${a}²/2 = ${fmt((a * a) / 2)}. That is half of the square with side ${a}, because the line y = x cuts the square into two equal parts.`,
        [a * a, a],
      );
    },
    () => {
      const R = randInt(1, 5),
        h = randInt(2, 5);
      return textProblem(
        `Integrate f = ${h} over a disc of radius ${R}.`,
        `${h * R * R}π`,
        [`${2 * h * R + (R === 2 ? 1 : 0)}π`, `${h * R * R}`, `${h * R * R * 2}π`],
        `The height is ${h} everywhere, so multiply it by the ground area. A disc of radius ${R} has the area π·${R}² = ${R * R === 1 ? '' : R * R}π. Times ${h} gives ${h * R * R}π. The formula 2π·R is the length of the edge, not the area.`,
      );
    },
  ],
});
