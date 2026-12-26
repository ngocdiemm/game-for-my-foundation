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
    why: 'The formula does its job: 100% explains two recoveries best. But two patients can both recover by luck, and the MLE does not know that such a rate is unlikely in medicine. A confidence interval or a prior shows or adds this doubt.',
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
        'In a likelihood the data are already on the table and stay fixed. You try out different parameter values and ask how well each one explains these data. Asking how likely new data are is probability, the other direction.',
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
        'Each recovery has probability p, and the one failure has 1 − p. The patients are independent, so multiply all four: p·p·p·(1 − p). With p³ alone you would forget the patient who did not recover.',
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
        'For a yes/no result, the likelihood is highest at the observed share: 8/40 = 0.2. The value 0.8 is the share of patients who did not recover.',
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
        'The normal density contains −(x − μ)² in its exponent. After taking the log, only this square and constants remain. So the most likely μ is the one with the smallest squared errors. Cross-entropy comes from yes/no or class labels instead.',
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
        'A yes/no label is a Bernoulli variable: the model gives it probability p or 1 − p. The negative log of this probability is binary cross-entropy. MSE would fit numbers with normal noise.',
      ),
    ],
    [
      'Add prior knowledge',
      `With 2 patients and 2 recoveries, the MLE says p = 1. That is overconfident. A Bayesian adds a <b>prior</b> and maximises likelihood times prior, called <b>MAP</b>. A normal prior centred at 0 on the weights gives exactly the L2 penalty (weight decay). Regularisation is a prior in disguise.`,
      checkQuestion(
        'What does weight decay correspond to?',
        'A normal prior centred at 0',
        ['More data', 'A uniform prior'],
        'A normal prior centred at 0 says that small weights are more plausible than large ones. Its negative log is a constant times the squared weights, which is just the L2 penalty. A uniform prior would prefer no value and add no penalty.',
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
        `The likelihood is highest when the model rate equals the observed share: ${k}/${n} = ${fmt(k / n, 3)}. Dividing ${k} by the ${n - k} patients without a response would give the odds, not the rate.`,
        [k / (n - k), 1 - k / n, 0.5],
        3,
      );
    },
    () => {
      const x = [randInt(2, 9), randInt(2, 9), randInt(2, 9)];
      return numberProblem(
        `Data ${x.join(', ')} come from N(μ, 1). What is the maximum likelihood estimate of μ?`,
        mean(x),
        `For normal data, the most likely μ is the value with the smallest sum of squared distances, and that is the sample mean. Add and divide: (${x.join(' + ')})/3 = ${x.reduce((a, b) => a + b)}/3 = ${fmt(mean(x))}.`,
        [[...x].sort((a, b) => a - b)[1] + 0.5, Math.max(...x) + 1],
      );
    },
    () => {
      const p = pick([0.5, 0.8, 0.9, 0.25]);
      return numberProblem(
        `The model gives the correct class a probability of ${p}. What is the cross-entropy loss −ln p for this example?`,
        -Math.log(p),
        `Put the probability of the correct class into −ln: −ln(${p}) = ${fmt(-Math.log(p), 3)}. ${p > 0.7 ? 'The model was quite sure and right, so the loss is small.' : p === 0.5 ? 'The model was undecided, so the loss is moderate.' : 'The model gave the right class only a small chance, so the loss is large.'} A probability of 1 would cost 0.`,
        [1 - p, p, (1 - p) ** 2],
        3,
      );
    },
    () =>
      textProblem(
        'Your model assumes y = f(x) + normal noise with constant variance. Which loss is maximum likelihood?',
        'Mean squared error',
        ['Cross-entropy', 'Mean absolute error', 'Accuracy'],
        'The log of the normal density contains −(y − f(x))²/(2σ²). With constant σ, making the likelihood large means making the squared errors small. Mean absolute error would belong to Laplace noise, and cross-entropy to class labels.',
      ),
  ],
});
