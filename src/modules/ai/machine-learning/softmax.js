defineLesson({
  id: 'softmax',
  label: 'Softmax',
  title: 'More than two answers',
  icon: '<path d="M4 30h32"/><rect x="7" y="8" width="6" height="22" rx="2"/><rect x="17" y="19" width="6" height="11" rx="2"/><rect x="27" y="25" width="6" height="5" rx="2"/>',
  idea: 'With many classes the model gives each class a score, a <b>logit</b>. <b>Softmax</b> turns the scores into probabilities that add up to 1. The loss is −ln of the probability of the true class, and its gradient is again p − y. Language models choose the next word in the same way.',
  medical:
    'A skin model gives one probability each for mole, melanoma and scar. If several findings can be true at once, as on a chest X-ray, softmax is the wrong choice.',
  formula: 'pₖ = e^(zₖ) / Σⱼ e^(zⱼ)     L = −Σ yₖ·ln pₖ     ∂L/∂zₖ = pₖ − yₖ',
  code: `import numpy as np
def softmax(z):
    e = np.exp(z - z.max())      # same result, but no overflow
    return e / e.sum()
p = softmax(np.array([2., 1., 0.]))   # 0.67 0.24 0.09
loss = -np.log(p[1])             # true class: number 1
grad = p - np.eye(3)[1]          # gradient for the logits`,
  reading: ['Dive into Deep Learning (free book), softmax regression', 'https://d2l.ai'],
  exercise: 'Derive ∂L/∂zₖ = pₖ − yₖ. Treat the true class and the other classes separately.',
  quiz: {
    question:
      'A model knows the classes mole, melanoma and scar. You show it a photo of a dog, and it says "mole, 98%". Why?',
    options: [
      'Its probabilities must add up to 1 over the three classes',
      'The dog has a mole in the photo',
      'Softmax gives high values only for true answers',
    ],
    why: 'Softmax shares out 100% among the classes it knows, and "none of them" is not on the list. A high value only means that this score is larger than the others. It does not prove that the input makes sense.',
  },
  sections: [
    [
      'One score per class',
      `Logistic regression answers yes or no. With K classes, use one line per class. Class k has its own weights and gets a raw score, the <b>logit</b>:
= zₖ = wₖ · x + bₖ
> Cough, no fever: cold 2, flu 1, pneumonia 0
A logit can be any number, also negative. The class with the largest logit is the prediction. But 2, 1 and 0 are not probabilities yet.`,
      checkQuestion(
        'What is a logit?',
        'A raw score that can be any number',
        ['A probability between 0 and 1', 'The name of the true class'],
        'Each class gets its score from a line, weights times inputs plus a bias. A line has no limits, so logits can be negative or larger than 1. They become probabilities only in the next step.',
      ),
    ],
    [
      'The softmax formula',
      `Two steps: make every score positive with e^z, then divide by the sum.
= pₖ = e^(zₖ) / Σⱼ e^(zⱼ)
> z = (2, 1, 0): e^z gives 7.39, 2.72 and 1
> The sum is 11.11
> p = (0.67, 0.24, 0.09)
All values are positive and add up to 1. The order stays the same, but the exponential favours the largest score. "Soft" means that the others still get a share.`,
      checkQuestion(
        'After the exponential step three classes have the values 6, 3 and 1. What is the probability of the first?',
        '0.6',
        ['0.67', '6'],
        'Divide by the sum of all values: 6/(6 + 3 + 1) = 6/10 = 0.6. The value 0.67 is 6/9 and forgets the third class. Without dividing you get 6, which cannot be a probability.',
      ),
      barFigure({
        label: 'Softmax probabilities for the logits 2, 1 and 0',
        bars: [
          ['cold', 0.665],
          ['flu', 0.245],
          ['pneumonia', 0.09],
        ],
      }),
    ],
    [
      'Only differences matter',
      `Add the same number c to every logit. Each e^z is multiplied by e^c, above and below the line, and it cancels.
> (2, 1, 0) and (102, 101, 100) give the same p
For two classes only their difference decides:
= p₁/p₂ = e^(z₁ − z₂)
Programs use this: they subtract the largest logit first, because e^1000 is too large for a computer. Multiplying the logits is different. It does change p.`,
      checkQuestion(
        'Model A gives the logits (5, 3), model B gives (2, 0). Which one is more certain about class 1?',
        'Both are equally certain',
        ['Model A, its logits are larger', 'Model B, its second logit is 0'],
        'Softmax looks only at differences, and both have the same: 5 − 3 = 2 and 2 − 0 = 2. If you subtract 3 from both logits of model A, you get exactly model B. The size of a logit alone says nothing.',
      ),
    ],
    [
      'The loss',
      `Write the true class as a <b>one-hot</b> vector: 1 for the truth, 0 for the rest. The cross-entropy between y and p is
= L = −Σ yₖ·ln pₖ = −ln p(true class)
All other terms are multiplied by 0.
> y = (0, 1, 0), p = (0.67, 0.24, 0.09)
> L = −ln 0.24 = 1.43
A model that knows nothing gives each class 1/K, so its loss is ln K. For 10 classes this is 2.30. It is a handy test at the start of training.`,
      checkQuestion(
        'p = (0.2, 0.7, 0.1), and the third class is true. What is the loss?',
        '2.30',
        ['0.36', '0.10'],
        'Only the probability of the true class counts, and that is 0.1. So the loss is −ln 0.1 = 2.30. The value 0.36 is −ln 0.7, which belongs to the class the model preferred, not to the true one.',
      ),
    ],
    [
      'The gradient',
      `As in logistic regression, almost everything cancels:
= ∂L/∂zₖ = pₖ − yₖ
> p = (0.67, 0.24, 0.09), y = (0, 1, 0)
> Gradient: (0.67, −0.76, 0.09)
A descent step goes against it. The logit of the true class rises, all others fall, and the most wrong one falls most. The parts always add up to 0, because p and y both add up to 1.`,
      checkQuestion(
        'p = (0.5, 0.3, 0.2), and the first class is true. What is the gradient for the logits?',
        '(−0.5, 0.3, 0.2)',
        ['(0.5, 0.3, 0.2)', '(0.5, −0.3, −0.2)'],
        'Subtract y = (1, 0, 0) from p. Only the first part changes: 0.5 − 1 = −0.5. It is negative, so descent raises the logit of the true class. With all signs swapped, training would go the wrong way.',
      ),
    ],
    [
      'Two classes, or many labels',
      `With two classes softmax is the sigmoid of the difference:
= p₁ = e^(z₁)/(e^(z₁) + e^(z₂)) = σ(z₁ − z₂)
So logistic regression is softmax with K = 2.
Softmax assumes that <b>exactly one</b> class is true. In a <b>multi-label</b> task several can be true, such as pneumonia and a broken rib. Then use one sigmoid per label. These probabilities need not add up to 1.`,
      checkQuestion(
        'An X-ray can show pneumonia and a fracture at the same time. Which output fits?',
        'One sigmoid for each finding',
        ['One softmax over all findings', 'Only the largest logit'],
        'The findings do not exclude each other, so each one needs its own yes/no probability. With softmax they would share 100%, and a clear fracture would push the pneumonia down although both are there.',
      ),
    ],
  ],
  problems: [
    () => {
      const z = [randInt(0, 3), randInt(0, 3), randInt(0, 3)],
        e = z.map(Math.exp),
        sum = e[0] + e[1] + e[2];
      return numberProblem(
        `The logits are ${vectorText(z)}. What is the softmax probability of the first class?`,
        e[0] / sum,
        `First take e to the power of each logit: ${e.map((v) => fmt(v)).join(', ')}. Their sum is ${fmt(sum)}. Then divide the first value by the sum: ${fmt(e[0])}/${fmt(sum)} = ${fmt(e[0] / sum)}. Dividing the raw logits would skip the exponential.`,
        [z[0] / (z[0] + z[1] + z[2]), e[1] / sum, e[0] / (e[0] + e[1])],
      );
    },
    () => {
      const b = randInt(-3, 5),
        d = pick([-2, -1, 1, 2, 3]);
      return numberProblem(
        `Two classes have the logits ${fmt(b + d)} and ${fmt(b)}. What is the probability of the first class?`,
        sigmoid(d),
        `Only the difference counts: the first logit is ${Math.abs(d)} ${d > 0 ? 'higher' : 'lower'} than the second. With two classes softmax is the sigmoid of this difference, σ(${fmt(d)}) = ${fmt(sigmoid(d))}. The common part of both logits cancels.`,
        [sigmoid(-d), sigmoid(b + d), 0.5],
      );
    },
    () => {
      const p = shuffle(
          pick([
            [0.6, 0.3, 0.1],
            [0.5, 0.4, 0.1],
            [0.7, 0.2, 0.1],
          ]),
        ),
        t = randInt(0, 2),
        k = randInt(0, 2),
        y = k === t ? 1 : 0;
      return numberProblem(
        `p = ${vectorText(p)}, and class ${t + 1} is true. What is ∂L/∂z for class ${k + 1}?`,
        p[k] - y,
        `The gradient is p − y for each class. Class ${k + 1} is ${y ? '' : 'not '}the true class, so its y is ${y}: ${p[k]} − ${y} = ${fmt(p[k] - y)}. ${y ? 'It is negative, so descent raises this logit.' : 'It is positive, so descent lowers this logit.'}`,
        [y - p[k], y ? p[k] : p[k] - 1, p[t] - 1],
      );
    },
    () => {
      const k = pick([3, 4, 5, 8, 10, 20, 100, 1000]);
      return numberProblem(
        `A new model with ${k} classes knows nothing and gives every class the same probability. What is its cross-entropy loss?`,
        Math.log(k),
        `Each class gets 1/${k}, and so does the true one. The loss is −ln(1/${k}) = ln ${k} = ${fmt(Math.log(k))}. A much larger value at the start of training often points to an error in the code.`,
        [1 / k, Math.log2(k), 1],
      );
    },
  ],
});
