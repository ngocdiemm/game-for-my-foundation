defineLesson({
  id: 'integral',
  label: 'Integral',
  title: 'Drug exposure',
  icon: '<path d="M6 4v25h28M10 29V20h5v9M15 29V12h5v17M20 29V10h5v19M25 29V18h5v11"/>',
  idea: 'An <b>integral</b> is a sum of very thin strips. Taking the height in the <b>middle</b> of each strip cancels most of the error, so few strips are enough. Computers integrate this way when no formula exists.',
  medical:
    'The area under the concentration curve (also called AUC in pharmacology) measures total exposure to a drug. Do not confuse it with the ROC AUC, although both are areas.',
  formula: '∫ₐᵇ f(x) dx = lim(n→∞) Σ f(xᵢ)·Δx = F(b) − F(a)',
  code: `import numpy as np
f = lambda t: 20 * t * np.exp(-0.5 * t)
n = 12
dt = 10 / n
mid = (np.arange(n) + 0.5) * dt
area = np.sum(f(mid) * dt)`,
  reading: READ_MIT_CALCULUS,
  exercise:
    'Estimate π with Monte Carlo: throw random points into a square and count those inside the circle. How does the error fall with n?',
  quiz: {
    question:
      'A probability density p(x) has ∫ p(x) dx = 1 over all x. What does the area between 120 and 140 mean?',
    options: ['The probability that X lies between 120 and 140', 'The mean of X', 'The value of p at 130'],
    why: 'For a continuous variable, probability is the area under the density between two values. So the area from 120 to 140 is the chance that X falls in this range. The height p(130) is not a probability, and the mean needs ∫ x·p(x) dx.',
  },
  sections: [
    [
      'Adding up tiny pieces',
      `A derivative takes a function apart into its slopes. An <b>integral</b> puts pieces back together. It measures the area between a curve and the x axis.
= ∫ₐᵇ f(x) dx
Read it as: from a to b, add up all the thin strips with height f(x) and width dx. Area below the axis counts as negative.`,
      checkQuestion(
        'f is below the x axis from 0 to 2. What is its integral there?',
        'Negative',
        ['Positive', 'Always 0'],
        'The integral adds up strips with height f(x) and width dx. Below the axis the height is a negative number, so every strip counts as negative. The result could be 0 only if parts above and below the axis cancelled each other.',
      ),
    ],
    [
      'Riemann sums',
      `Cut the range into n strips and replace each one by a rectangle. The width is Δx = (b − a)/n.
= area ≈ Σ f(xᵢ) · Δx
> f(x) = x² from 0 to 3 with 3 strips, using the middle of each strip
> Heights: 0.5² = 0.25, 1.5² = 2.25, 2.5² = 6.25. Width 1
> Sum = 8.75. The exact area is 9
More strips give a better answer. The limit of infinitely many strips is the integral.`,
      checkQuestion(
        'What makes a Riemann sum more accurate?',
        'More and thinner strips',
        ['Fewer strips', 'Wider strips'],
        'Each rectangle has a flat top, but the curve does not, so small gaps remain between them. In a thinner strip the curve changes less, and the gaps shrink. Fewer or wider strips make the gaps larger.',
      ),
    ],
    [
      'The fundamental theorem of calculus',
      `Integration undoes differentiation. Find a function F whose derivative is f, an <b>antiderivative</b>. Then
= ∫ₐᵇ f(x) dx = F(b) − F(a)
> f(x) = x², and F(x) = x³/3 because (x³/3)′ = x²
> ∫₀³ x² dx = 27/3 − 0 = 9`,
      checkQuestion(
        'F′ = f. What is the integral of f from 1 to 4?',
        'F(4) − F(1)',
        ['f(4) − f(1)', 'F(1) − F(4)'],
        'The fundamental theorem says: take the antiderivative at the end and subtract its value at the start, so F(4) − F(1). With f instead of F you get a change in height, not an area. The reversed order gives the wrong sign.',
      ),
    ],
    [
      'Antiderivatives to know',
      `= ∫ xⁿ dx = xⁿ⁺¹/(n + 1) + C     (n ≠ −1)
= ∫ 1/x dx = ln|x| + C
= ∫ eᵏˣ dx = eᵏˣ/k + C
C is any constant, because constants vanish when you differentiate. In F(b) − F(a) it cancels.`,
      checkQuestion(
        'What is an antiderivative of x³?',
        'x⁴/4',
        ['3x²', 'x⁴'],
        'Raise the power by one and divide by the new power: x⁴/4. Check by differentiating: 4x³/4 = x³. Without the division, x⁴ would give 4x³. The 3x² is the derivative, so it goes in the opposite direction.',
      ),
    ],
    [
      'Why you need it in AI',
      `- For a continuous variable, a <b>probability</b> is the area under its density curve. The whole area is 1.
- The <b>expected value</b> is E[X] = ∫ x·p(x) dx.
- The <b>AUC</b> of a classifier is the area under its ROC curve.
- In pharmacology, the area under the concentration curve measures how much drug the body was exposed to.`,
      checkQuestion(
        'What is the area under a complete probability density?',
        '1',
        ['0.5', 'It depends on the units'],
        'The whole area is the probability that X takes any value at all. That is certain, so it is 1. The height of a density depends on the units, but its total area does not.',
      ),
    ],
    [
      'When there is no formula',
      `Many integrals in machine learning have no exact answer. <b>Monte Carlo</b> estimates them with random samples:
= E[f(X)] ≈ (1/n)·Σ f(xᵢ),  with xᵢ drawn from p
The error shrinks like 1/√n. Four times more samples only halve the error. You will meet this again with VAEs and diffusion models.`,
      checkQuestion(
        'Monte Carlo uses 100 samples. How many for half the error?',
        '400',
        ['200', '1,000'],
        'The error shrinks like 1/√n. To halve it, √n must double, so n must become 2² = 4 times as large: 4·100 = 400. With 200 samples the error is only divided by √2 ≈ 1.4.',
      ),
    ],
  ],
  problems: [
    () => {
      const m = randInt(1, 5),
        a = randInt(0, 3),
        w = randInt(1, 5);
      return numberProblem(
        `f(x) = ${m} is constant. What is the area under it from ${a} to ${a + w}?`,
        m * w,
        `Under a constant function the area is a rectangle. Its width is the end minus the start, ${a + w} − ${a} = ${w}, and its height is ${m}. So the area is ${w}·${m} = ${m * w}. Adding width and height would not give an area.`,
        [m * (a + w), m + w],
      );
    },
    () => {
      const n = randInt(2, 5);
      return textProblem(
        `Which function has the derivative x<sup>${n}</sup>?`,
        `x<sup>${n + 1}</sup>/${n + 1}`,
        [`${n}x<sup>${n - 1}</sup>`, `x<sup>${n + 1}</sup>`, `x<sup>${n + 1}</sup>/${n}`],
        `Go backwards: raise the power by one, from ${n} to ${n + 1}, and divide by the new power. Check: the derivative of x<sup>${n + 1}</sup>/${n + 1} is ${n + 1}x<sup>${n}</sup>/${n + 1} = x<sup>${n}</sup>. Without the division you would get ${n + 1} times too much.`,
      );
    },
    () => {
      const n = randInt(1, 3),
        b = randInt(1, 3),
        k = (n + 1) * randInt(1, 2);
      const area = fmt((k / (n + 1)) * b ** (n + 1));
      return numberProblem(
        `∫ from 0 to ${b} of ${polyHtml([k, ...Array(n).fill(0)])} dx = ?`,
        (k / (n + 1)) * b ** (n + 1),
        `First find a function whose derivative is the given one: F(x) = ${polyHtml([k / (n + 1), ...Array(n + 1).fill(0)])}. Then subtract its values at the two ends: F(${b}) − F(0) = ${area} − 0 = ${area}. The given function itself is only the height at each x.`,
        [k * b ** n, k * b ** (n + 1), k * n * b],
      );
    },
    () => {
      const y = [randInt(1, 5), randInt(4, 9), randInt(3, 8), randInt(1, 4)],
        w = pick([1, 2]);
      return numberProblem(
        `A drug level is ${y.join(', ')} mg/L in the middle of 4 time intervals of ${w} h each. What is the area under the curve?`,
        w * y.reduce((a, b) => a + b),
        `Each interval is a rectangle, level times ${w} h. All have the same width, so add the levels and multiply once: (${y.join(' + ')})·${w} = ${y.reduce((a, b) => a + b)}·${w} = ${w * y.reduce((a, b) => a + b)} mg·h/L. The mean level alone would ignore how long the drug was there.`,
        [y.reduce((a, b) => a + b) / 4, 4 * w * Math.max(...y)],
      );
    },
  ],
});
