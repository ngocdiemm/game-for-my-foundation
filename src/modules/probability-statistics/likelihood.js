defineLesson({
  id: 'likelihood',
  label: 'Likelihood',
  title: 'What explains the data?',
  icon: '<path d="M4 28c10 0 10-20 16-20s6 20 16 20M20 8V3M20 28V14"/>',
  goal: 'Find the best parameter for a rate and for a normal curve. At most 1 wrong check earns full stars.',
  idea: '<b>Maximum likelihood</b> picks the parameters that make the observed data most probable. With logs, products become sums. Mean squared error and cross-entropy are both negative log-likelihoods, so this one idea explains most training losses.',
  medical:
    'Logistic regression, Cox models and language models are all fitted by maximising some form of likelihood.',
  formula: 'θ̂ = argmax_θ Σ ln p(xᵢ | θ)',
  code: `import numpy as np
from scipy.optimize import minimize
x = np.array([4.1, 5.0, 5.6, 6.3, 7.2])
nll = lambda t: np.sum((x - t[0])**2 / (2*t[1]**2) + np.log(t[1]))
minimize(nll, [4, 1], bounds=[(None, None), (0.1, None)]).x
# mean, and SD computed with n`,
  reading: READ_MML_PROBABILITY,
  exercise:
    'Show that maximising the likelihood of a Bernoulli model is the same as minimising binary cross-entropy.',
  quiz: {
    question: '2 of 2 patients recover. The MLE for the recovery rate is 100%. What is the problem?',
    options: [
      'Two patients are too few, and the MLE ignores prior knowledge',
      'The formula is wrong',
      'The MLE must be 50%',
    ],
    why: 'The MLE has no doubt built in. Add a confidence interval or a prior.',
  },
  sections: [
    [
      'Turn the question around',
      `Probability: the parameter is known, how likely are the data? <b>Likelihood</b>: the data are known, which parameter explains them best?
You treat 10 patients and 7 recover. What is the true recovery rate p?`,
    ],
    [
      'The likelihood function',
      `If the patients are independent, multiply their probabilities:
= L(p) = p⁷·(1 − p)³
> L(0.5) = 0.00098
> L(0.7) = 0.00222
> L(0.9) = 0.00048
p = 0.7 makes the observed data most probable. That is the <b>maximum likelihood estimate</b> (MLE). L(p) is not a probability of p, and its area need not be 1.`,
    ],
    [
      'Use the log',
      `Products of many small numbers become 0 on a computer. The logarithm turns them into sums and does not move the maximum:
= ℓ(p) = 7·ln p + 3·ln(1 − p)
> Set the derivative to zero: 7/p − 3/(1 − p) = 0
> 7·(1 − p) = 3p, so p = 7/10
In general the MLE of a rate is successes divided by trials. It matches your intuition, and now you know why.`,
    ],
    [
      'Normal data',
      `For values from N(μ, σ²) the log-likelihood is
= ℓ = −n·ln σ − Σ (xᵢ − μ)² / (2σ²) + constant
Maximising over μ means <b>minimising the squared errors</b>. The MLE of μ is the sample mean. So the MSE loss is maximum likelihood with normal noise.`,
    ],
    [
      'Loss functions are likelihoods',
      `- Regression with normal noise → <b>mean squared error</b>
- Yes/no labels → <b>binary cross-entropy</b>
- Several classes, or the next word → <b>cross-entropy</b>
Training a classifier or a language model is maximum likelihood estimation.
= loss = −(1/n)·Σ ln p(yᵢ | xᵢ)`,
    ],
    [
      'Add prior knowledge',
      `With 2 patients and 2 recoveries, the MLE says p = 1. That is overconfident. A Bayesian adds a <b>prior</b> and maximises likelihood times prior, called <b>MAP</b>. A normal prior centred at 0 on the weights gives exactly the L2 penalty (weight decay). Regularisation is a prior in disguise.`,
    ],
  ],
  problems: [
    () => {
      const n = pick([10, 20, 40, 50]),
        k = randInt(2, n - 2);
      return numberProblem(
        `${k} of ${n} patients respond. What is the maximum likelihood estimate of the response rate?`,
        k / n,
        `Successes divided by trials: ${k}/${n} = ${fmt(k / n, 3)}.`,
        [k / (n - k), 1 - k / n, 0.5],
        3,
      );
    },
    () => {
      const p = pick([0.5, 0.8, 0.9, 0.25]);
      return numberProblem(
        `The model gives the correct class a probability of ${p}. What is the cross-entropy loss −ln p for this example?`,
        -Math.log(p),
        `−ln(${p}) = ${fmt(-Math.log(p), 3)}. A confident right answer costs little.`,
        [1 - p, p, (1 - p) ** 2],
        3,
      );
    },
    () =>
      textProblem(
        'Your model assumes y = f(x) + normal noise with constant variance. Which loss is maximum likelihood?',
        'Mean squared error',
        ['Cross-entropy', 'Mean absolute error', 'Accuracy'],
        'The log of the normal density contains −(y − f(x))²/(2σ²).',
      ),
    () => {
      const x = [randInt(2, 9), randInt(2, 9), randInt(2, 9)];
      return numberProblem(
        `Data ${x.join(', ')} come from N(μ, 1). What is the maximum likelihood estimate of μ?`,
        mean(x),
        `It is the sample mean: ${x.reduce((a, b) => a + b)}/3 = ${fmt(mean(x))}.`,
        [[...x].sort((a, b) => a - b)[1] + 0.5, Math.max(...x) + 1],
      );
    },
  ],
  run(c) {
    let ph = 0,
      miss = 0,
      lk = 0,
      p = 0.3,
      m = 3,
      s = 2.5;
    const n = 12,
      k = pick([4, 5, 8, 9]),
      x = Array.from(
        {
          length: 8,
        },
        () => randFloat(4.4, 8),
      )
        .map((v) => Math.round(v * 10) / 10)
        .sort((a, b) => a - b),
      mx = mean(x),
      sx = Math.sqrt(mean(x.map((v) => (v - mx) ** 2)));
    const w = c.stage.appendChild(createEl('div')),
      s1 = c.stat('Task'),
      s2 = c.stat('Log-likelihood'),
      l1 = (q) => k * Math.log(q) + (n - k) * Math.log(1 - q),
      l2 = (a, b) => x.reduce((t, v) => t - Math.log(b) - 0.919 - (v - a) ** 2 / 2 / b / b, 0);
    const dr = () => {
      s1(ph + 1 + '/2');
      if (!ph) {
        s2(fmt(l1(p)));
        const X2 = (q) => 44 + q * 330,
          top = l1(k / n),
          Y2 = (q) => 250 - 170 * Math.exp(l1(q) - top);
        let d = '';
        for (let i = 1; i <= 99; i++) d += (i > 1 ? 'L' : 'M') + X2(i / 100) + ' ' + Y2(i / 100);
        w.innerHTML = `<p class="qt">${n} patients, ${k} recovered. Which recovery rate p explains this best?</p><svg viewBox="0 0 400 300">${Array.from(
          {
            length: n,
          },
          (_, i) =>
            `<circle cx="${40 + i * 29}" cy="26" r="11" fill="${i < k ? 'var(--aqua)' : 'var(--pink-pale)'}"/>`,
        ).join(
          '',
        )}<path d="M44 250H376" stroke="var(--ink)" stroke-width="2"/>${lk ? `<path d="${d}" fill="none" stroke="var(--blue)" stroke-width="4"/>` : ''}<path d="M${X2(p)} 60V250" stroke="var(--pink)" stroke-width="2" stroke-dasharray="5 5"/>${dot(X2(p), Y2(p), 8, 'var(--pink)', '#fff', 3)}<text x="210" y="286" text-anchor="middle">p</text>${[0, 0.5, 1].map((v) => `<text x="${X2(v)}" y="268" text-anchor="middle">${v}</text>`).join('')}</svg>`;
      } else {
        s2(fmt(l2(m, s)));
        w.innerHTML =
          '<p class="qt">Eight measurements. Fit a normal curve: set its mean μ and standard deviation σ.</p>';
        const X3 = (v) => 30 + v * 29,
          f = (v) => Math.exp(-((v - m) ** 2) / 2 / s / s) / s / 2.507;
        let d = '';
        for (let i = 0; i <= 120; i++) d += (i ? 'L' : 'M') + X3(i / 10) + ' ' + (250 - f(i / 10) * 280);
        w.insertAdjacentHTML(
          'beforeend',
          `<svg viewBox="0 0 400 290">${x.map((v) => `<path d="M${X3(v)} 250V${250 - f(v) * 280}" stroke="var(--pink)" stroke-width="3"/>`).join('')}<path d="${d}" fill="none" stroke="var(--blue)" stroke-width="4"/><path d="M30 250H380" stroke="var(--ink)" stroke-width="2"/>${x.map((v) => dot(X3(v), 250, 7, 'var(--ink)')).join('')}${[0, 3, 6, 9, 12].map((v) => `<text x="${X3(v)}" y="276" text-anchor="middle">${v}</text>`).join('')}</svg><p class="cap">Each pink line is the density of one data point. Likelihood multiplies all of them, so none may be tiny.</p>`,
        );
      }
    };
    c.slider(
      'p',
      0.01,
      0.99,
      0.01,
      p,
      (v) => {
        p = v;
        dr();
      },
      (v) => fmt(v),
    );
    c.btn(
      'This is the best fit',
      () => {
        if (lk && !ph) return;
        if (!ph) {
          if (Math.abs(p - k / n) > 0.025) {
            miss++;
            return c.no('Watch the log-likelihood. Move p while it still increases.', 'think');
          }
          lk = 1;
          dr();
          playSound('good');
          c.say(`Yes. The peak is at ${k}/${n} = ${fmt(k / n)}, the plain success rate.`);
          return c.after(1900, () => {
            ph = 1;
            c.clear();
            c.slider(
              'Mean μ',
              0,
              12,
              0.1,
              m,
              (v) => {
                m = v;
                dr();
              },
              (v) => fmt(v),
            );
            c.slider(
              'Standard deviation σ',
              0.3,
              5,
              0.1,
              s,
              (v) => {
                s = v;
                dr();
              },
              (v) => fmt(v),
            );
            dr();
            c.say('Two parameters now. Climb with μ first, then with σ.');
          });
        }
        if (l2(mx, sx) - l2(m, s) > 0.12) {
          miss++;
          return c.no(
            Math.abs(m - mx) > 0.3
              ? 'The centre is not right yet. Where is the middle of the data?'
              : s > sx
                ? 'The curve is too wide. It wastes probability where no data are.'
                : 'The curve is too narrow. The outer points get almost no density.',
            'think',
          );
        }
        c.win(miss <= 1 ? 2 : 1, `Best fit: μ = ${fmt(mx)} (the sample mean) and σ = ${fmt(sx)}.`);
      },
      1,
    );
    c.say('Slide p and watch the log-likelihood. Higher means that the data are less surprising.');
    dr();
  },
});
