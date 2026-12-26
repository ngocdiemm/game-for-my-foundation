defineLesson({
  id: 'integral',
  label: 'Integral',
  title: 'Drug exposure',
  icon: '<path d="M6 4v25h28M10 29V20h5v9M15 29V12h5v17M20 29V10h5v19M25 29V18h5v11"/>',
  goal: 'Estimate 2 areas under a curve with an error of 1% or less. Using at most 12 strips each time earns full stars.',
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
    why: 'For continuous variables, probability is area, not height.',
  },
  sections: [
    [
      'Adding up tiny pieces',
      `A derivative takes a function apart into its slopes. An <b>integral</b> puts pieces back together. It measures the area between a curve and the x axis.
= ∫ₐᵇ f(x) dx
Read it as: from a to b, add up all the thin strips with height f(x) and width dx. Area below the axis counts as negative.`,
    ],
    [
      'Riemann sums',
      `Cut the range into n strips and replace each one by a rectangle. The width is Δx = (b − a)/n.
= area ≈ Σ f(xᵢ) · Δx
> f(x) = x² from 0 to 3 with 3 strips, using the middle of each strip
> Heights: 0.5² = 0.25, 1.5² = 2.25, 2.5² = 6.25. Width 1
> Sum = 8.75. The exact area is 9
More strips give a better answer. The limit of infinitely many strips is the integral.`,
    ],
    [
      'The fundamental theorem of calculus',
      `Integration undoes differentiation. Find a function F whose derivative is f, an <b>antiderivative</b>. Then
= ∫ₐᵇ f(x) dx = F(b) − F(a)
> f(x) = x², and F(x) = x³/3 because (x³/3)′ = x²
> ∫₀³ x² dx = 27/3 − 0 = 9`,
    ],
    [
      'Antiderivatives to know',
      `= ∫ xⁿ dx = xⁿ⁺¹/(n + 1) + C     (n ≠ −1)
= ∫ 1/x dx = ln|x| + C
= ∫ eᵏˣ dx = eᵏˣ/k + C
C is any constant, because constants vanish when you differentiate. In F(b) − F(a) it cancels.`,
    ],
    [
      'Why you need it in AI',
      `- For a continuous variable, a <b>probability</b> is the area under its density curve. The whole area is 1.
- The <b>expected value</b> is E[X] = ∫ x·p(x) dx.
- The <b>AUC</b> of a classifier is the area under its ROC curve.
- In pharmacology, the area under the concentration curve measures how much drug the body was exposed to.`,
    ],
    [
      'When there is no formula',
      `Many integrals in machine learning have no exact answer. <b>Monte Carlo</b> estimates them with random samples:
= E[f(X)] ≈ (1/n)·Σ f(xᵢ),  with xᵢ drawn from p
The error shrinks like 1/√n. Four times more samples only halve the error. You will meet this again with VAEs and diffusion models.`,
    ],
  ],
  problems: [
    () => {
      const n = randInt(1, 3),
        b = randInt(1, 3),
        k = (n + 1) * randInt(1, 2);
      return numberProblem(
        `∫ from 0 to ${b} of ${polyHtml([k, ...Array(n).fill(0)])} dx = ?`,
        (k / (n + 1)) * b ** (n + 1),
        `Antiderivative: ${polyHtml([k / (n + 1), ...Array(n + 1).fill(0)])}. At ${b}: ${fmt((k / (n + 1)) * b ** (n + 1))}. At 0: 0.`,
        [k * b ** n, k * b ** (n + 1), k * n * b],
      );
    },
    () => {
      const m = randInt(1, 5),
        a = randInt(0, 3),
        w = randInt(1, 5);
      return numberProblem(
        `f(x) = ${m} is constant. What is the area under it from ${a} to ${a + w}?`,
        m * w,
        `A rectangle: width ${w} times height ${m} = ${m * w}.`,
        [m * (a + w), m + w],
      );
    },
    () => {
      const n = randInt(2, 5);
      return textProblem(
        `Which function has the derivative x<sup>${n}</sup>?`,
        `x<sup>${n + 1}</sup>/${n + 1}`,
        [`${n}x<sup>${n - 1}</sup>`, `x<sup>${n + 1}</sup>`, `x<sup>${n + 1}</sup>/${n}`],
        `Raise the power by one and divide by the new power ${n + 1}. Differentiate to check.`,
      );
    },
    () => {
      const y = [randInt(1, 5), randInt(4, 9), randInt(3, 8), randInt(1, 4)],
        w = pick([1, 2]);
      return numberProblem(
        `A drug level is ${y.join(', ')} mg/L in the middle of 4 time intervals of ${w} h each. What is the area under the curve?`,
        w * y.reduce((a, b) => a + b),
        `Add the heights and multiply by the width: ${y.reduce((a, b) => a + b)}·${w} = ${w * y.reduce((a, b) => a + b)} mg·h/L.`,
        [y.reduce((a, b) => a + b) / 4, 4 * w * Math.max(...y)],
      );
    },
  ],
  run(c) {
    const Q = [
      [
        (t) => 20 * t * Math.exp(-0.5 * t),
        [0, 10],
        [0, 16],
        80 * (1 - 6 * Math.exp(-5)),
        'One tablet: the level rises, then falls.',
      ],
      [
        (t) => 70 * Math.exp(-0.35 * t),
        [0, 10],
        [0, 75],
        200 * (1 - Math.exp(-3.5)),
        'An injection: the level starts high.',
      ],
    ];
    let k = 0,
      n = 3,
      md = 'left',
      bad = 0,
      lk = 0,
      A;
    const s1 = c.stat('Curve'),
      s2 = c.stat('Your area'),
      s3 = c.stat('Error');
    const S = () => {
      const [f, [a, b]] = Q[k],
        w = (b - a) / n;
      let s = 0;
      for (let i = 0; i < n; i++)
        s +=
          w *
          f(
            a +
              (i +
                {
                  left: 0,
                  mid: 0.5,
                  right: 1,
                }[md]) *
                w,
          );
      return s;
    };
    const nw = () => {
      c.stage.innerHTML = '';
      c.stage.append(createEl('p', 'qt', Q[k][4]));
      A = createAxes(c, Q[k][1], Q[k][2], 'Hours', 'Level (mg/L)');
      dr();
    };
    const dr = () => {
      const [f, [a, b], , T] = Q[k],
        w = (b - a) / n;
      let h = '';
      for (let i = 0; i < n; i++) {
        const v = f(
            a +
              (i +
                {
                  left: 0,
                  mid: 0.5,
                  right: 1,
                }[md]) *
                w,
          ),
          x = a + i * w;
        h += `<rect x="${A.sx(x)}" y="${A.sy(v)}" width="${A.sx(x + w) - A.sx(x)}" height="${A.sy(0) - A.sy(v)}" fill="var(--blue-mid)" stroke="var(--blue)" opacity=".8"/>`;
      }
      A.draw(h + A.curve(f, 'var(--pink)'));
      const s = S();
      s1(k + 1 + '/2');
      s2(fmt(s, 1));
      s3(fmt((Math.abs(s - T) / T) * 100, 1) + '%');
    };
    c.slider('Number of strips n', 1, 60, 1, n, (v) => {
      n = v;
      dr();
    });
    c.seg(
      'Height taken at the',
      [
        ['left', 'Left edge'],
        ['mid', 'Middle'],
        ['right', 'Right edge'],
      ],
      md,
      (v) => {
        md = v;
        dr();
      },
    );
    c.btn(
      'Use this estimate',
      () => {
        if (lk) return;
        const T = Q[k][3];
        if (Math.abs(S() - T) / T > 0.01)
          return c.no(
            'The error is still above 1%. Use more strips, or think about which height is fairest.',
            'think',
          );
        if (n > 12) bad = 1;
        if (k)
          return c.win(
            bad ? 1 : 2,
            bad
              ? 'Accurate, but with many strips. Try the middle height with fewer.'
              : 'Accurate with few strips. The middle rule is worth remembering.',
          );
        lk = 1;
        playSound('good');
        c.say('Within 1%. Now a different curve.');
        c.after(1100, () => {
          k = 1;
          lk = 0;
          nw();
        });
      },
      1,
    );
    c.say('How much drug was the body exposed to? Cover the area under the curve with strips.');
    nw();
  },
});
