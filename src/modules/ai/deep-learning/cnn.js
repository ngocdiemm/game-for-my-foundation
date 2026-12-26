defineLesson({
  id: 'cnn',
  label: 'CNN',
  title: 'See an edge',
  icon: '<path d="M7 5h26v24H7ZM7 13h26M7 21h26M15.500 5v24M24.500 5v24"/>',
  idea: 'A <b>convolutional neural network</b> slides small <b>kernels</b> over the image. At every position it multiplies cell by cell and adds up, giving a <b>feature map</b>. One kernel is used everywhere (<b>weight sharing</b>), so it needs few weights and finds a pattern wherever it is. Training learns the numbers. Deeper layers have a larger <b>receptive field</b> and combine edges into textures and organs.',
  medical:
    'CNNs can also learn shortcuts. A pneumonia model learned to recognise the hospital from the scan and did worse on scans from elsewhere. External validation reveals this.',
  formula: '(I ∗ K)[i, j] = Σₘ Σₙ I[i+m, j+n] · K[m, n]\n3×3 kernel: 9 weights + 1 bias, for any image size',
  code: `import torch, torch.nn.functional as F
K = torch.tensor([[-1., 0., 1.]] * 3)[None, None]
fmap = F.relu(F.conv2d(xray[None, None], K))
print(fmap.shape)    # (1, 1, H - 2, W - 2)`,
  reading: [
    'Zech et al. (2018), Variable generalization performance of a deep learning model to detect pneumonia, PLoS Medicine',
    'https://doi.org/10.1371/journal.pmed.1002683',
  ],
  exercise:
    'Fine-tune a pretrained ResNet on a public chest X-ray set. Test it on scans from a different hospital.',
  quiz: {
    question: 'Why does a 3×3 kernel need the same number of weights for a small and a large image?',
    options: [
      'The same kernel is reused at every position',
      'Large images are always shrunk first',
      'It only looks at the centre',
    ],
    why: 'One small kernel slides over the image and uses the same numbers at every position. So it needs 9 weights and 1 bias per channel pair for any image size. A larger image only means more positions to visit, not more weights.',
  },
  sections: [
    [
      'Images are numbers',
      `A greyscale image is a matrix of brightness values. A colour image has 3 channels: red, green, blue. A CT scan is a stack of slices, so it is a 3D block.
A fully connected layer on a 224 × 224 colour image needs 150,528 weights for a <b>single</b> neuron. That is wasteful, and the pixel layout is lost.`,
      checkQuestion(
        'How many numbers has a 10 × 10 colour image?',
        '300',
        ['100', '30'],
        'A colour image stores three values for each pixel: red, green and blue. There are 10·10 = 100 pixels, so 3·100 = 300 numbers. The answer 100 would be right for a greyscale image.',
      ),
    ],
    [
      'Convolution',
      `Slide a small window, the <b>kernel</b>, over the image. At each position multiply matching numbers and add. The result is a <b>feature map</b>.
> Patch rows (0 0 9), (0 0 9), (0 0 9). Kernel rows (−1 0 1), (−1 0 1), (−1 0 1)
> Sum = 9 + 9 + 9 = 27: a strong vertical edge
> On a flat area with all 9s: −27 + 27 = 0, no edge
The same kernel is used everywhere (<b>weight sharing</b>), so a tumour is recognised wherever it lies.`,
      checkQuestion(
        'What does weight sharing mean in a CNN?',
        'The same kernel is used at every position',
        ['All layers have equal weights', 'Two networks share a file'],
        'One small set of weights slides over the whole image. A pattern learned in one corner is therefore found in every other place too, and far fewer weights are needed. Different layers still have their own kernels with different numbers.',
      ),
    ],
    [
      'Size of the output',
      `= out = ⌊ (n + 2p − k) / s ⌋ + 1
n is the input size, k the kernel, p the padding (zeros around the border), s the stride (step size).
> n = 32, k = 3, p = 1, s = 1: (32 + 2 − 3)/1 + 1 = 32, the size stays
> n = 32, k = 3, p = 1, s = 2: ⌊31/2⌋ + 1 = 16, half the size`,
      checkQuestion(
        'n = 28, kernel 5, no padding, stride 1. What is the output size?',
        '24',
        ['28', '23'],
        'Without padding and with stride 1 the size is n − k + 1 = 28 − 5 + 1 = 24. The kernel must lie fully inside the image, which leaves 24 starting positions. 23 forgets the + 1, and 28 would need padding.',
      ),
    ],
    [
      'Number of weights',
      `A layer with C input channels and D kernels of size k × k has D·(C·k·k + 1) parameters.
> 3 channels, 64 kernels of 3 × 3: 64·(27 + 1) = 1,792, for an image of any size`,
      checkQuestion(
        '1 input channel, 8 kernels of 3 × 3. How many parameters, with biases?',
        '80',
        ['72', '9'],
        'One kernel has 3·3 = 9 weights for the single input channel and 1 bias, together 10. With 8 kernels: 8·10 = 80. The answer 72 forgets the biases, and 9 counts only the weights of one kernel.',
      ),
    ],
    [
      'Building a CNN',
      `Convolution, normalisation, ReLU, repeat. <b>Pooling</b> or stride 2 shrinks the map. Deeper neurons see a larger <b>receptive field</b>: first edges, then textures, then organs. <b>ResNet</b> adds skip connections so that very deep networks can train.`,
      checkQuestion(
        'What do deeper layers of a CNN see?',
        'A larger part of the image',
        ['Only single pixels', 'Only edges'],
        'A neuron in the second layer looks at several neurons of the first layer, and each of those has already seen a small patch. So the visible region grows with every layer. Early layers find edges, deep layers can recognise whole organs.',
      ),
    ],
    [
      'In medical imaging',
      `- <b>Transfer learning</b>: start from weights trained on many other images, then <b>fine-tune</b> on your few scans.
- <b>Augmentation</b>: rotate, shift, change contrast. Think first: a mirrored chest X-ray puts the heart on the wrong side.
- <b>Grad-CAM</b> shows which region influenced the result. It helps to find shortcuts but is no proof of correct reasoning.
- <b>Vision transformers</b> cut the image into patches and use attention instead.`,
      checkQuestion(
        'You have 300 scans. What is a good start?',
        'Fine-tune a pretrained network',
        ['Train a huge network from zero', 'Mirror every chest X-ray'],
        'A few hundred scans are not enough to train a huge network from zero. A pretrained network already knows edges and textures, so it only has to learn what is special about your scans. Mirroring chest X-rays would put the heart on the wrong side.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'Why does a CNN need fewer weights than a fully connected network?',
        'The same small kernel is reused at every position',
        ['It ignores most pixels', 'It uses no activation functions', 'Images contain no information'],
        'In a fully connected layer every neuron has its own weight for each pixel. A CNN slides one small kernel, for example 3 × 3, over all positions. It still looks at every pixel, only with the same few weights each time.',
      ),
    () => {
      const a = [randInt(0, 5), randInt(0, 5), randInt(0, 5)],
        b = [randInt(0, 5), randInt(0, 5), randInt(0, 5)],
        v = b.reduce((s, x) => s + x, 0) - a.reduce((s, x) => s + x, 0);
      return numberProblem(
        `A patch has the left column (${a}), any middle column and the right column (${b}). The kernel is −1 on the left, 0 in the middle, 1 on the right. What is the output?`,
        v,
        `The kernel multiplies the left column by −1, the middle by 0 and the right by 1. The right column sums to ${b.reduce((s, x) => s + x, 0)}, the left to ${a.reduce((s, x) => s + x, 0)}, so the output is ${b.reduce((s, x) => s + x, 0)} − ${a.reduce((s, x) => s + x, 0)} = ${fmt(v)}. ${v ? `The ${v > 0 ? 'right' : 'left'} side is brighter, which hints at an edge.` : 'Both sides are equally bright, so there is no edge.'}`,
        [b.reduce((s, x) => s + x, 0) + a.reduce((s, x) => s + x, 0), -v],
      );
    },
    () => {
      const n = pick([28, 32, 64, 128]),
        k = pick([3, 5, 7]),
        p = pick([0, 1, 2]),
        s = pick([1, 2]),
        v = Math.floor((n + 2 * p - k) / s) + 1;
      return numberProblem(
        `Input ${n} × ${n}, kernel ${k}, padding ${p}, stride ${s}. What is the output width?`,
        v,
        `Padding adds ${p} on both sides: ${n} + 2·${p} = ${n + 2 * p}. Subtract the kernel: ${n + 2 * p} − ${k} = ${n + 2 * p - k}. Divide by the stride ${s} and round down: ${Math.floor((n + 2 * p - k) / s)}. Add 1 for the first position: ${v}. Forgetting this 1 is a typical mistake.`,
        [v - 1, n - k, Math.floor(n / s)],
      );
    },
    () => {
      const c = pick([1, 3, 16, 32]),
        d = pick([8, 16, 64]),
        k = pick([3, 5]);
      return numberProblem(
        `${c} input channel${c > 1 ? 's' : ''}, ${d} kernels of ${k} × ${k}, with biases. How many parameters?`,
        d * (c * k * k + 1),
        `Each kernel has ${k}·${k} = ${k * k} weights per input channel and one bias: ${c}·${k * k} + 1 = ${c * k * k + 1}. With ${d} kernels: ${d}·${c * k * k + 1} = ${d * (c * k * k + 1)}. Without the biases you would count only ${d * c * k * k}.`,
        [d * c * k * k, d * k * k, c * k * k + 1],
      );
    },
  ],
});
