/* Texts of the home page that do not belong to a single lesson. */

/* [symbol, meaning] */
const SYMBOLS = [
  ['x, y', 'numbers (small letters)'],
  ['<b>x</b>, <b>v</b>', 'vectors: lists of numbers'],
  ['A, X, W', 'matrices: tables of numbers'],
  ['f(x)', 'the output of function f for input x'],
  ['Σ', 'add up all the terms'],
  ['Π', 'multiply all the terms'],
  ['f′(x), dy/dx', 'derivative: how fast the output changes'],
  ['∂f/∂x', 'partial derivative: only x changes, the rest stays fixed'],
  ['∇f', 'gradient: all partial derivatives in one vector'],
  ['∫', 'integral: area under a curve'],
  ['ln x, log x', 'natural logarithm: which power of e gives x'],
  ['‖v‖', 'length (norm) of a vector'],
  ['u · v', 'dot product'],
  ['Aᵀ', 'transpose: rows become columns'],
  ['A⁻¹', 'inverse: undoes A'],
  ['P(A | B)', 'probability of A if B is true'],
  ['E[X]', 'expected value: long-run average'],
  ['μ, σ, σ²', 'mean, standard deviation, variance'],
  ['X ~ N(μ, σ²)', 'X follows a normal distribution'],
  ['ŷ, θ̂', 'a hat means "estimated from data"'],
  ['argmin f', 'the input where f is smallest'],
  ['∈, ℝⁿ', '"is in", all vectors of n real numbers'],
  ['≈, ∝, ∞', 'about equal, proportional to, infinity'],
];

/* Checklist "Beyond the game". The ids are part of the saved progress. */
const RESEARCH_PATH = [
  {
    id: 'math',
    text: 'Maths: after the first three modules here, work through the exercises in <a href="https://mml-book.github.io">Mathematics for Machine Learning</a>, a free book.',
  },
  {
    id: 'torch',
    text: 'PyTorch: rebuild the networks of the Backprop and Network lessons yourself, then a small CNN and a small Transformer. Start with the <a href="https://pytorch.org/tutorials/">official tutorials</a>.',
  },
  {
    id: 'data',
    text: 'Real clinical data: finish the ethics training that PhysioNet requires, then request access to <a href="https://physionet.org/content/mimiciv/">MIMIC-IV</a>.',
  },
  {
    id: 'img',
    text: 'Medical imaging: train a segmentation model with <a href="https://monai.io">MONAI</a> on a public dataset.',
  },
  {
    id: 'repro',
    text: 'Reproduce one paper end to end, publish the code, and write honestly about what did not match.',
  },
  {
    id: 'write',
    text: 'Write a two-page proposal: one clinical question, one dataset, one baseline, one way you could be wrong.',
  },
  {
    id: 'talk',
    text: 'Show it to a clinician and to a possible supervisor. Ask what they would never trust about it.',
  },
  {
    id: 'report',
    text: 'Read <a href="https://doi.org/10.1136/bmj-2023-078378">TRIPOD+AI</a>, the reporting guideline for clinical prediction models, and check your own project against it.',
  },
];
