defineLesson({
  id: 'resnet',
  label: 'ResNet',
  title: 'Learn only the change',
  icon: '<path d="M20 3v6M20 27v6M10 9h20v7H10ZM10 20h20v7H10ZM20 16v4"/><path d="M20 6H5v24h12M14 27l3 3-3 3"/>',
  idea: 'Very deep networks were once worse than shallow ones, even on their own training data. The <b>residual connection</b> solved this: a block computes only a change F(x) and adds it to its input. The input has a free path forward, and the gradient has a free path back.',
  medical:
    'A ResNet trained on everyday photos is a common starting point for X-ray, skin and retina images. Always compare a new idea with this simple baseline.',
  formula: 'y = x + F(x)     dy/dx = 1 + F′(x)',
  code: `from torch import nn
class Block(nn.Module):
    def __init__(self, c):
        super().__init__()
        self.f = nn.Sequential(nn.Conv2d(c, c, 3, padding=1), nn.BatchNorm2d(c),
            nn.ReLU(), nn.Conv2d(c, c, 3, padding=1), nn.BatchNorm2d(c))
    def forward(self, x):
        return nn.functional.relu(x + self.f(x))`,
  reading: [
    'He et al. (2015), Deep Residual Learning for Image Recognition (paper)',
    'https://arxiv.org/abs/1512.03385',
  ],
  exercise:
    'Train a plain CNN and a residual CNN with 8 and with 40 layers on small images. Compare the training loss, not only the test accuracy.',
  quiz: {
    question: 'Why can a residual network be made very deep without getting worse?',
    options: [
      'A block that is not needed can simply add 0',
      'Its deeper layers have no weights',
      'It switches half of its layers off at test time',
    ],
    why: 'If F(x) is 0, the block passes x on unchanged. So an extra block can easily do no harm, and it can learn a useful small change. All blocks have weights and all are used at test time.',
  },
  sections: [
    [
      'Deeper got worse',
      `More layers should help: the network can learn more complex features. But around 2015 researchers saw the opposite. A plain CNN with 56 layers had a higher error than one with 20 layers, even on the <b>training</b> data. This is called <b>degradation</b>.
It is not overfitting, because an overfitted network is very good on its training data. The deep network could in theory copy the shallow one and do nothing in the extra layers. Training just did not find that solution.`,
      checkQuestion(
        'A 56-layer network has a higher training error than a 20-layer network. What is the problem?',
        'The deep network is hard to train',
        ['The deep network overfits', 'The deep network has too few weights'],
        'Overfitting would mean a low training error and a high test error. Here even the training error is high. The deep network has enough weights, but training does not find good values for them.',
      ),
    ],
    [
      'Add the input back',
      `Doing nothing is surprisingly hard to learn for a layer with random weights. So make it the default. A <b>residual block</b> has two paths: a few layers compute F(x), and a <b>shortcut</b> carries x along unchanged. At the end both are added:
= y = x + F(x)
> x = 5 and F(x) = 0.2: y = 5.2
> F(x) = 0: y = 5, the block does nothing
The layers learn only the change, which is called the <b>residual</b>.`,
      checkQuestion(
        'A residual block should pass x = 8 on unchanged. What must F(x) be?',
        '0',
        ['8', '1'],
        'The output is x + F(x). For y = 8 we need 8 + F(x) = 8, so F(x) = 0. With F(x) = 8 the output would be 16. A plain layer would have to learn to rebuild the 8 itself.',
      ),
      flowFigure({
        label: 'A residual block: the input is added to the result of the layers',
        steps: [
          'input x',
          'convolution, norm, ReLU',
          'convolution, norm: F(x)',
          'add the shortcut: x + F(x)',
        ],
      }),
    ],
    [
      'A free path for the gradient',
      `Backprop multiplies the slopes of all layers. In a plain network many small slopes make the gradient vanish. The slope of a residual block is
= dy/dx = 1 + F′(x)
The 1 comes from the shortcut, because the slope of x is 1.
> 3 plain layers with slope 0.1: 0.1·0.1·0.1 = 0.001
> 3 residual blocks with F′ = 0.1: 1.1·1.1·1.1 = 1.33
So the first layers still get a useful gradient.`,
      checkQuestion(
        'F′(x) = 0 in a residual block. How much of the gradient reaches the layers below?',
        'All of it',
        ['Nothing', 'Half of it'],
        'The slope of the block is 1 + F′(x) = 1 + 0 = 1, and multiplying by 1 changes nothing. In a plain layer the slope would be F′(x) = 0, and nothing would get through.',
      ),
    ],
    [
      'When the shapes differ',
      `x and F(x) can only be added if they have the same shape. But a CNN often halves the image size and doubles the channels. Then the shortcut gets a <b>1 × 1 convolution</b>: at each pixel it mixes the channels into the new number of channels. With stride 2 it also halves the size.
> x: 64 channels, 56 × 56. F(x): 128 channels, 28 × 28
> 1 × 1 convolution, stride 2, 128 kernels: x becomes 128 channels, 28 × 28`,
      checkQuestion(
        'x has 64 channels and F(x) has 128. What does the shortcut need?',
        'A 1 × 1 convolution with 128 kernels',
        ['A 1 × 1 convolution with 64 kernels', 'Nothing, the shapes already match'],
        'Adding works only if both have 128 channels. Each kernel makes one output channel, so 128 kernels are needed. With 64 kernels the shortcut would still have 64 channels and could not be added.',
      ),
    ],
    [
      'Bottleneck blocks',
      `3 × 3 convolutions on many channels are expensive. A <b>bottleneck block</b> first makes the data thin, works there, and widens it again:
> 1 × 1, from 256 to 64 channels: 256·64 = 16,384 weights
> 3 × 3, from 64 to 64: 64·64·9 = 36,864
> 1 × 1, from 64 to 256: 64·256 = 16,384
> Together 69,632 weights
Two 3 × 3 layers with 256 channels would need 1,179,648, about 17 times more. ResNet-50, 101 and 152 use this block.`,
      checkQuestion(
        'Why does a bottleneck block reduce the channels before the 3 × 3 convolution?',
        'The 3 × 3 convolution then needs far fewer weights',
        ['The image becomes smaller', 'The shortcut is then not needed'],
        'The weights of a convolution are input channels times output channels times 9. With 4 times fewer channels on both sides this is 16 times less. The width and height of the image stay the same.',
      ),
    ],
    [
      'The same idea elsewhere',
      `Residual connections are now in almost every deep network:
- <b>Transformers</b> add the result of attention and of the MLP to a running vector.
- <b>Diffusion models</b> often use a U-Net built from residual blocks.
A <b>U-Net</b> also has long <b>skip connections</b>: they carry fine details from the way down to the way up. These usually do not add. They place the channels side by side (<b>concatenate</b>).
> Add: 64 and 64 channels give 64. Concatenate: they give 128`,
      checkQuestion(
        'A U-Net joins 64 channels from the way down with 64 channels from the way up, side by side. How many channels result?',
        '128',
        ['64', '4,096'],
        'Side by side means that all channels are kept, so 64 + 64 = 128. A residual connection would add the values number by number, and then 64 channels would stay 64.',
      ),
    ],
  ],
  problems: [
    () => {
      const x = [randNonZero(-5, 9), randNonZero(-5, 9)],
        f = [randNonZero(-3, 3), randNonZero(-3, 3)],
        y = [x[0] + f[0], x[1] + f[1]];
      return textProblem(
        `A residual block gets x = ${vectorText(x)} and computes F(x) = ${vectorText(f)}. What is its output?`,
        vectorText(y),
        [vectorText(f), vectorText([x[0] - f[0], x[1] - f[1]]), vectorText(x)],
        `The shortcut adds the input to the result of the layers, number by number: ${fmt(x[0])} + ${f[0] < 0 ? `(${fmt(f[0])})` : f[0]} = ${fmt(y[0])} and ${fmt(x[1])} + ${f[1] < 0 ? `(${fmt(f[1])})` : f[1]} = ${fmt(y[1])}. F(x) alone would be the output of a plain block without a shortcut.`,
      );
    },
    () => {
      const d = pick([0.1, 0.2, 0.5, -0.1]),
        n = pick([2, 3]),
        v = (1 + d) ** n;
      return numberProblem(
        `${n} residual blocks follow each other, each with F′ = ${fmt(d)}. By which factor is the gradient multiplied?`,
        v,
        `One residual block has the slope 1 + F′ = 1 + ${d < 0 ? `(${fmt(d)})` : d} = ${fmt(1 + d)}. The chain rule multiplies the slopes of all blocks: ${Array(
          n,
        )
          .fill(fmt(1 + d))
          .join('·')} = ${fmt(v, 3)}. Without the shortcuts only the small F′ values would be multiplied.`,
        [d ** n, 1 + d, 1 + d * n],
        3,
      );
    },
    () => {
      const c = pick([16, 32, 64]),
        d = 2 * c;
      return numberProblem(
        `A shortcut uses a 1 × 1 convolution from ${c} to ${d} channels, without biases. How many weights does it have?`,
        c * d,
        `Each of the ${d} kernels has one weight per input channel, because it looks at a single pixel. So there are ${c}·${d} = ${c * d} weights. A 3 × 3 kernel would need 9 times as many.`,
        [9 * c * d, c + d, d],
      );
    },
    () => {
      const b = pick([8, 16, 32, 64]),
        w = 4 * b;
      return numberProblem(
        `Bottleneck block without biases: 1 × 1 from ${w} to ${b} channels, 3 × 3 from ${b} to ${b}, 1 × 1 from ${b} to ${w}. How many weights?`,
        17 * b * b,
        `Count input channels times output channels times kernel area. The parts are ${w}·${b} = ${w * b}, then ${b}·${b}·9 = ${9 * b * b}, then ${b}·${w} = ${w * b}. Together that is ${17 * b * b}.`,
        [9 * b * b, 8 * b * b, 18 * w * w],
      );
    },
  ],
});
