defineLesson({
  id: 'regression',
  label: 'Fit',
  title: 'Fit the line',
  icon: '<path d="M5 28 34 7"/><circle cx="12" cy="17" r="2"/><circle cx="20" cy="24" r="2"/><circle cx="28" cy="16" r="2"/>',
  goal: 'Drag the line to the lowest error. Within 15% of the best possible passes, within 4% earns full stars.',
  idea: '<b>Linear regression</b> predicts ŷ = w·x + b. Each square has the vertical error as its side. The mean area is the <b>MSE</b>, a <b>loss function</b>. Training means finding the w and b that make it smallest. For this model the answer has a closed form. Squaring the errors matches the assumption of Gaussian noise, and it also makes outliers very influential.',
  medical:
    'Regression is still the standard baseline in clinical research. The slope is readable: the average change in risk score per unit of BMI. It describes an association in these patients, and it does not prove a cause.',
  formula: 'MSE = (1/n) Σ (yᵢ − w·xᵢ − b)²\nBest weights: w* = (XᵀX)⁻¹ Xᵀy',
  code: `import numpy as np
X = np.c_[bmi, np.ones(len(bmi))]
w, b = np.linalg.lstsq(X, score, rcond=None)[0]
mse = np.mean((X @ [w, b] - score) ** 2)`,
  reading: ['An Introduction to Statistical Learning (free book), chapter 3', 'https://www.statlearning.com'],
  exercise:
    'Derive w* by setting the gradient of the MSE to zero. Then add an L2 penalty and derive ridge regression.',
  quiz: {
    question:
      'One patient has an error of 4 and another has an error of 2. How do their penalties compare under MSE?',
    options: ['4 times larger', '2 times larger', 'The same'],
    why: '4² = 16 and 2² = 4. Large errors dominate, which is why one wrong lab value can tilt the whole line.',
  },
  sections: [
    [
      'Learning from examples',
      `In <b>supervised learning</b> you have examples with known answers. x is the input (the <b>features</b>), y is the answer (the <b>label</b> or target). The model learns a function ŷ = f(x). The hat means "predicted".
- y is a number: <b>regression</b>
- y is a class: <b>classification</b>`,
    ],
    [
      'The linear model',
      `= ŷ = w₁x₁ + w₂x₂ + ... + b = w · x + b
> Blood pressure = 0.5·age + 95. For age 60: 30 + 95 = 125
w tells how much ŷ changes when that feature grows by 1 and all others stay fixed.`,
    ],
    [
      'Measure the error',
      `The <b>residual</b> is y − ŷ, one for each patient. Square and average:
= MSE = (1/n)·Σ (yᵢ − ŷᵢ)²
> Residuals 2, −1, 3: MSE = (4 + 1 + 9)/3 ≈ 4.67
Squaring removes signs and punishes large errors strongly. RMSE = √MSE has the unit of y. MAE averages |y − ŷ| and is less sensitive to outliers.`,
    ],
    [
      'How good is it?',
      `= R² = 1 − Σ(yᵢ − ŷᵢ)² / Σ(yᵢ − ȳ)²
R² compares your model with always predicting the mean. 1 is perfect, 0 is no better than the mean, and it can be negative on new data.`,
    ],
    [
      'Fit it',
      `The best line has the lowest MSE. You can solve it exactly with the normal equations (see "Projection"), or walk down with gradient descent (next level).
> For one feature: w = Σ(xᵢ − x̄)(yᵢ − ȳ) / Σ(xᵢ − x̄)², b = ȳ − w·x̄`,
    ],
    [
      'Overfitting and regularisation',
      `A flexible model can pass through every training point and still fail on new patients. That is <b>overfitting</b>. A model that is too simple <b>underfits</b>. Penalise large weights to keep the model calm:
= Ridge (L2): MSE + λ·Σ wⱼ²     Lasso (L1): MSE + λ·Σ |wⱼ|
Lasso sets some weights exactly to 0 and so selects features. Choose λ on validation data, never on the test set.`,
    ],
  ],
  problems: [
    () => {
      const w = pick([0.5, 0.8, 1.2, 2]),
        b = pick([60, 80, 95]),
        x = randInt(2, 7) * 10;
      return numberProblem(
        `ŷ = ${w}·x + ${b}. What is the prediction for x = ${x}?`,
        w * x + b,
        `${w}·${x} + ${b} = ${fmt(w * x + b)}.`,
        [w * (x + b), w * x],
      );
    },
    () => {
      const r = [randNonZero(-4, 4), randNonZero(-4, 4), randNonZero(-4, 4)],
        s = r.reduce((a, b) => a + b * b, 0);
      return numberProblem(
        `The residuals are ${r.map((v) => fmt(v)).join(', ')}. What is the MSE?`,
        s / 3,
        `(${r.map((v) => v * v).join(' + ')})/3 = ${fmt(s / 3)}.`,
        [s, Math.abs(r.reduce((a, b) => a + b)) / 3, Math.sqrt(s / 3)],
      );
    },
    () => {
      const t = pick([100, 200, 50]),
        e = t * pick([0.1, 0.25, 0.4]);
      return numberProblem(
        `Σ(y − ŷ)² = ${e} and Σ(y − ȳ)² = ${t}. What is R²?`,
        1 - e / t,
        `1 − ${e}/${t} = ${fmt(1 - e / t)}.`,
        [e / t, t / e],
      );
    },
    () =>
      textProblem(
        'Training error is tiny, but validation error is large. What is this?',
        'Overfitting',
        ['Underfitting', 'A good model', 'Too much regularisation'],
        'The model memorised the training data. Use more data, a simpler model or more regularisation.',
      ),
  ],
  run(c) {
    const tw = randFloat(2.2, 3.4),
      tb = randFloat(-34, -18),
      D = [18, 20, 22, 24, 26, 28, 30, 32, 34].map((t) => [
        t + randFloat(-0.7, 0.7),
        clamp(tw * t + tb + gaussian() * 7, 3, 97),
      ]),
      n = D.length,
      mx = D.reduce((s, p) => s + p[0], 0) / n,
      my = D.reduce((s, p) => s + p[1], 0) / n,
      bw = D.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / D.reduce((s, p) => s + (p[0] - mx) ** 2, 0),
      bb = my - bw * mx;
    let l = 70,
      r = 30;
    const px = (t) => plotX((t - 15) / 22),
      py = (v) => plotY(v / 100),
      f = (t) => l + ((r - l) * (t - 15)) / 22,
      mse = (q) => D.reduce((s, p) => s + (q(p[0]) - p[1]) ** 2, 0) / n,
      B = mse((t) => bw * t + bb),
      p = createPlot(c, 'BMI (kg/m²)', 'Metabolic risk score');
    let done = 0;
    const st = c.stat('Error (MSE)'),
      eq = c.stat('Model'),
      dr = () => {
        const sq = D.map((q) => {
          const a = py(q[1]),
            b = py(f(q[0])),
            h = Math.abs(a - b),
            x = px(q[0]);
          return `<rect x="${x + h > 388 ? x - h : x}" y="${Math.min(a, b)}" width="${h}" height="${h}" fill="var(--pink-mid)" opacity=".33" stroke="var(--pink)"/>`;
        }).join('');
        p.draw(
          `<svg x="40" y="12" width="350" height="308" viewBox="40 12 350 308">${sq}</svg>` +
            [20, 25, 30, 35]
              .map(
                (t) => `<text x="${px(t)}" y="333" text-anchor="middle" style="font-size:13px">${t}</text>`,
              )
              .join('') +
            (done
              ? `<path d="M${px(15)} ${py(bw * 15 + bb)}L${px(37)} ${py(bw * 37 + bb)}" stroke="var(--blue)" stroke-width="3" stroke-dasharray="7 6"/>`
              : '') +
            `<path d="M${px(15)} ${py(l)}L${px(37)} ${py(r)}" stroke="var(--pink)" stroke-width="4"/>` +
            D.map((q) => dot(px(q[0]), py(q[1]), 6, 'var(--ink)')).join('') +
            dot(px(15) + 9, py(l + (r - l) * 0.026), 11, 'var(--pink)', '#fff', 4) +
            dot(px(37) - 9, py(r - (r - l) * 0.026), 11, 'var(--pink)', '#fff', 4),
        );
        const w = (r - l) / 22,
          b = l - 15 * w;
        st(formatNumber(mse(f)));
        eq(`ŷ = ${formatNumber(w)}x ${b < 0 ? '−' : '+'} ${formatNumber(Math.abs(b))}`);
      };
    const s1 = c.slider('Left end (BMI 15)', 0, 100, 1, l, (v) => {
        l = v;
        dr();
      }),
      s2 = c.slider('Right end (BMI 37)', 0, 100, 1, r, (v) => {
        r = v;
        dr();
      });
    let dg = 0;
    p.svg.style.touchAction = 'none';
    p.svg.onpointerdown = (e) => {
      dg = p.at(e)[0] < 0.5 ? 1 : 2;
      p.svg.setPointerCapture(e.pointerId);
      p.svg.onpointermove(e);
    };
    p.svg.onpointermove = (e) => {
      if (dg) {
        const v = Math.round(p.at(e)[1] * 100);
        (dg === 1 ? s1 : s2)(v);
      }
    };
    p.svg.onpointerup = p.svg.onpointercancel = () => (dg = 0);
    c.say(
      'Each dot is one patient. Drag the two ends of the line until the pink squares are as small as possible.',
    );
    c.btn(
      'Fit this line',
      () => {
        const k = mse(f) / B;
        if (k <= 1.15) {
          done = 1;
          dr();
          c.win(
            k <= 1.04 ? 2 : 1,
            `Your MSE is ${formatNumber(mse(f))}, the best possible is ${formatNumber(B)} (dashed blue line). For BMI 32 your model predicts a score of about ${Math.round(f(32))}.`,
            1400,
          );
        } else {
          playSound('bad');
          c.say(
            k > 4
              ? 'The line is far off. Do the dots rise or fall from left to right?'
              : 'Close. Find the largest square and move the line a little towards it.',
            'think',
          );
        }
      },
      1,
    );
    dr();
  },
});
