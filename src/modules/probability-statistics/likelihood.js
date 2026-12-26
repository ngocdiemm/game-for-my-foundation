defineLesson({
  id: 'likelihood',
  label: 'Likelihood',
  title: 'What explains the data?',
  icon: '<path d="M4 28c10 0 10-20 16-20s6 20 16 20M20 8V3M20 28V14"/>',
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
      checkQuestion(
        'Likelihood asks which question?',
        'Which parameter explains the data best?',
        ['How likely is the next patient?', 'Is the parameter random?'],
        'The data are fixed, the parameter varies.',
      ),
    ],
    [
      'The likelihood function',
      `If the patients are independent, multiply their probabilities:
= L(p) = p⁷·(1 − p)³
> L(0.5) = 0.00098
> L(0.7) = 0.00222
> L(0.9) = 0.00048
p = 0.7 makes the observed data most probable. That is the <b>maximum likelihood estimate</b> (MLE). L(p) is not a probability of p, and its area need not be 1.`,
      checkQuestion(
        '3 of 4 patients recover. What is L(p)?',
        'p³·(1 − p)',
        ['p³', '3p + (1 − p)'],
        'Multiply the probabilities of the four patients.',
      ),
    ],
    [
      'Use the log',
      `Products of many small numbers become 0 on a computer. The logarithm turns them into sums and does not move the maximum:
= ℓ(p) = 7·ln p + 3·ln(1 − p)
> Set the derivative to zero: 7/p − 3/(1 − p) = 0
> 7·(1 − p) = 3p, so p = 7/10
In general the MLE of a rate is successes divided by trials. It matches your intuition, and now you know why.`,
      checkQuestion(
        '8 of 40 patients recover. What is the MLE of the rate?',
        '0.2',
        ['0.8', '0.5'],
        'Successes divided by trials.',
      ),
    ],
    [
      'Normal data',
      `For values from N(μ, σ²) the log-likelihood is
= ℓ = −n·ln σ − Σ (xᵢ − μ)² / (2σ²) + constant
Maximising over μ means <b>minimising the squared errors</b>. The MLE of μ is the sample mean. So the MSE loss is maximum likelihood with normal noise.`,
      checkQuestion(
        'Normal noise and maximum likelihood give which loss?',
        'Squared error',
        ['Cross-entropy', 'Accuracy'],
        'The square comes from the exponent of the bell curve.',
      ),
    ],
    [
      'Loss functions are likelihoods',
      `- Regression with normal noise → <b>mean squared error</b>
- Yes/no labels → <b>binary cross-entropy</b>
- Several classes, or the next word → <b>cross-entropy</b>
Training a classifier or a language model is maximum likelihood estimation.
= loss = −(1/n)·Σ ln p(yᵢ | xᵢ)`,
      checkQuestion(
        'Which loss belongs to yes/no labels?',
        'Binary cross-entropy',
        ['MSE', 'KL to a normal'],
        'It is the negative log-likelihood of a Bernoulli variable.',
      ),
    ],
    [
      'Add prior knowledge',
      `With 2 patients and 2 recoveries, the MLE says p = 1. That is overconfident. A Bayesian adds a <b>prior</b> and maximises likelihood times prior, called <b>MAP</b>. A normal prior centred at 0 on the weights gives exactly the L2 penalty (weight decay). Regularisation is a prior in disguise.`,
      checkQuestion(
        'What does weight decay correspond to?',
        'A normal prior centred at 0',
        ['More data', 'A uniform prior'],
        'Small weights are believed to be more plausible.',
      ),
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
      const x = [randInt(2, 9), randInt(2, 9), randInt(2, 9)];
      return numberProblem(
        `Data ${x.join(', ')} come from N(μ, 1). What is the maximum likelihood estimate of μ?`,
        mean(x),
        `It is the sample mean: ${x.reduce((a, b) => a + b)}/3 = ${fmt(mean(x))}.`,
        [[...x].sort((a, b) => a - b)[1] + 0.5, Math.max(...x) + 1],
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
  ],
});
