defineLesson({
  id: 'initialisation',
  label: 'Start weights',
  title: 'A good start for the weights',
  icon: '<path d="M4 30h32M8 30V8M8 24c8 0 8-14 14-14s6 14 14 14"/><circle cx="22" cy="10" r="2.500"/>',
  idea: 'Training starts from random weights. If they are all <b>equal</b>, neurons stay copies of each other. If they are too small, the signal <b>fades</b> from layer to layer. If they are too large, it <b>explodes</b>. The right spread depends on the number of inputs n: variance 1/n, or 2/n with ReLU.',
  medical:
    'Many diseases are rare. If the last bias starts at the true share of sick patients, the network does not waste its first steps learning that most people are healthy.',
  formula: 'Var(z) = n·Var(w)·Var(x)\nXavier: Var(w) = 2/(n_in + n_out)     He: Var(w) = 2/n_in',
  code: `import math
from torch import nn
hidden = nn.Linear(200, 100)
nn.init.kaiming_normal_(hidden.weight, nonlinearity="relu")   # He
nn.init.zeros_(hidden.bias)
last = nn.Linear(100, 1)
nn.init.constant_(last.bias, math.log(0.01 / 0.99))   # 1% positives`,
  reading: ['He et al. (2015), Delving Deep into Rectifiers (paper)', 'https://arxiv.org/abs/1502.01852'],
  exercise:
    'Send random data through 50 linear layers with 400 neurons each. Use weights with SD 0.01, 0.05 and 1, and print the SD of the output after every layer.',
  quiz: {
    question: 'Why do we choose smaller random weights for a neuron with more inputs?',
    options: [
      'The sum of many terms spreads more, so each term must be smaller',
      'More inputs always mean more overfitting',
      'Small weights make each multiplication faster',
    ],
    why: 'The variance of the sum grows with the number of inputs n. Weights with variance 1/n cancel this growth, so the output is about as spread out as the input. The speed of a multiplication does not depend on the size of the weight.',
  },
  sections: [
    [
      'Equal weights stay equal',
      `Imagine a layer in which every neuron starts with the same weights. All neurons see the same input, so they give the same output. In training they get the same gradient and take the same step. They stay copies forever, and 100 neurons do the work of one. This is the <b>symmetry</b> problem.
<b>Random</b> start weights break the symmetry: each neuron begins differently and can learn its own feature.`,
      checkQuestion(
        'All weights of a hidden layer start at 0.5. What happens during training?',
        'All its neurons learn the same feature',
        ['Each neuron finds its own feature', 'The layer learns twice as fast'],
        'Equal neurons give equal outputs and receive equal gradients. So every update changes them in the same way, and they never become different. Only a random start gives each neuron its own path.',
      ),
    ],
    [
      'A sum of many terms spreads out',
      `A neuron adds n products: z = w₁x₁ + w₂x₂ + ... How far does z spread around 0? <b>Variance</b> measures the spread, and the SD is its square root. For independent terms the variances add up. If weights and inputs have mean 0:
= Var(z) = n·Var(w)·Var(x)
> n = 100 inputs, Var(w) = 1, Var(x) = 1
> Var(z) = 100·1·1 = 100, so the SD grows from 1 to 10`,
      checkQuestion(
        'A neuron has 50 inputs. Var(w) = 0.1 and Var(x) = 1. What is Var(z)?',
        '5',
        ['0.1', '50'],
        'Each product w·x has variance 0.1·1 = 0.1. The neuron adds 50 such independent products, and their variances add up: 50·0.1 = 5. The answer 0.1 would be right for a single input only.',
      ),
    ],
    [
      'Keep the size: variance 1/n',
      `We want the output to be as spread out as the input: Var(z) = Var(x). In the formula Var(z) = n·Var(w)·Var(x) this needs n·Var(w) = 1, so
= Var(w) = 1/n     SD(w) = 1/√n
> n = 100 inputs: Var(w) = 1/100 = 0.01
> SD(w) = 1/√100 = 0.1
More inputs need smaller weights. The number of inputs n is often called <b>fan-in</b>.`,
      checkQuestion(
        'A linear layer has 400 inputs. Which SD of the weights keeps the signal stable?',
        '0.05',
        ['1', '0.0025'],
        'The variance should be 1/n = 1/400 = 0.0025. The SD is the square root of the variance: 1/√400 = 1/20 = 0.05. The value 0.0025 is the variance, not the SD.',
      ),
    ],
    [
      'Fading and exploding',
      `Each layer multiplies the size of the signal by some factor. In a deep network this factor is applied again and again.
> Factor 0.5 in 20 layers: about 0.000001, the signal <b>fades</b>
> Factor 1.5 in 20 layers: about 3,300, the signal <b>explodes</b>
Gradients travel back through the same layers and suffer in the same way. With faded gradients the first layers hardly learn. Exploding values soon become too large for the computer. Only a factor near 1 is safe.`,
      checkQuestion(
        'The SD of the outputs is 1 after layer 1, 0.1 after layer 2 and 0.01 after layer 3. What is wrong?',
        'The start weights are too small',
        ['The start weights are too large', 'Nothing, a small signal is ideal'],
        'Each layer makes the signal 10 times smaller, so it fades. After 10 layers almost nothing is left to learn from. Weights that are too large would show the opposite: numbers that grow from layer to layer.',
      ),
      graphFigure({
        label: 'Signal size over 10 layers with factor 0.8, 1 and 1.2 per layer',
        x: [0, 10],
        y: [0, 6.5],
        curves: [[(t) => 1.2 ** t], [() => 1, 'var(--ink-soft)', '6 6'], [(t) => 0.8 ** t, 'var(--blue)']],
      }),
    ],
    [
      'Xavier and He',
      `Two recipes are used in practice.
- <b>Xavier</b>: Var(w) = 2/(n_in + n_out). It balances the way forward (n_in inputs) and the way back (n_out outputs). Good for tanh.
- <b>He</b>: Var(w) = 2/n_in. ReLU turns all negative values into 0, which removes half of the signal. The factor 2 makes up for it.
> n_in = 300, n_out = 100, Xavier: 2/400 = 0.005
> n_in = 200 with ReLU, He: 2/200 = 0.01, so SD = 0.1`,
      checkQuestion(
        'Why does He initialisation use 2/n and not 1/n?',
        'ReLU removes half of the signal',
        ['The network has two classes', 'Every weight is used twice'],
        'ReLU sets negative values to 0, and about half of all values are negative at the start. The variance 1/n would therefore lose half of the signal in each layer. Doubling it to 2/n brings the size back.',
      ),
    ],
    [
      'Where the bias starts',
      `Biases usually start at 0, because the random weights already break the symmetry. One case deserves care: the last bias when a class is <b>rare</b>. Start it so that the first prediction equals the share p of positive cases:
= b = ln( p/(1 − p) )
> 1% of patients are sick: b = ln(0.01/0.99) = −4.6
> Sigmoid of −4.6 is 0.01
With b = 0 the network starts at 50% for everyone, and the first loss is needlessly large.`,
      checkQuestion(
        'Only 1 in 1,000 scans shows a tumour. Which start for the last bias is sensible?',
        'A clearly negative number',
        ['Zero, as in all other layers', 'A clearly positive number'],
        'The first prediction should be near 0.001. The sigmoid gives such a small number only for a clearly negative input, here ln(0.001/0.999) = −6.9. A bias of 0 would start at 50%, far too high.',
      ),
    ],
  ],
  problems: [
    () => {
      const n = pick([50, 100, 200]),
        w = pick([0.01, 0.02, 0.05]),
        x = pick([1, 2, 4]);
      return numberProblem(
        `A neuron has ${n} inputs, Var(w) = ${w} and Var(x) = ${x}. All means are 0. What is Var(z)?`,
        n * w * x,
        `The variance of a sum of independent terms adds up, so Var(z) = n·Var(w)·Var(x). Here that is ${n}·${w}·${x} = ${fmt(n * w * x)}. Without the factor ${n} you would get the variance of only one product.`,
        [w * x, n * x, Math.sqrt(n) * w * x],
      );
    },
    () => {
      const s = pick([10, 20, 25, 50]);
      return numberProblem(
        `A linear layer has ${s * s} inputs. Which SD of the weights keeps the signal stable?`,
        1 / s,
        `A stable signal needs the variance 1/n = 1/${s * s}. The SD is its square root: 1/√${s * s} = 1/${s} = ${fmt(1 / s, 4)}. A common slip is to stop at the variance and forget the root.`,
        [1 / s / s, 1, (1 / s) * 2],
        4,
      );
    },
    () => {
      const n = pick([50, 100, 200, 400]);
      return numberProblem(
        `A ReLU layer has ${n} inputs. Which variance does He initialisation give the weights?`,
        2 / n,
        `He initialisation uses Var(w) = 2/n, so 2/${n} = ${fmt(2 / n, 4)}. The 2 is there because ReLU sets about half of the values to 0. With 1/n the signal would shrink in each layer.`,
        [1 / n, Math.sqrt(2 / n), n / 2],
        4,
      );
    },
    () => {
      const k = pick([0.1, 0.5, 2, 3]),
        layers = pick([3, 4]),
        v = k ** layers;
      return numberProblem(
        `Each layer multiplies the size of the signal by ${k}. The input has size 1. What is the size after ${layers} layers?`,
        v,
        `The factor is applied once per layer, so multiply: ${Array(layers).fill(k).join('·')} = ${fmt(v, 4)}. The signal ${k < 1 ? 'fades' : 'explodes'} quickly in a deep network, because the factors multiply and do not just add up.`,
        [k * layers, k, 1 / v],
        4,
      );
    },
  ],
});
