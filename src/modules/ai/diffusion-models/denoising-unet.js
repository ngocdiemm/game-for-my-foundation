defineLesson({
  id: 'denoising-unet',
  label: 'Denoising U-Net',
  title: 'The network that sees noise',
  icon: '<path d="M4 6h7v24H4ZM29 6h7v24h-7ZM17 22h6v8h-6Z"/><path d="M11 10h18" stroke-dasharray="3 3"/><path d="m11 18 6 6M23 24l6-6"/>',
  idea: 'A diffusion model needs a network that takes a noisy image and returns a <b>noise map of the same shape</b>. A <b>U-Net</b> fits this job: it shrinks the image to understand it, enlarges it again, and copies fine detail across with skip connections. It is also told the <b>time</b>, so it knows how much noise to expect. For sampling, a smoothed copy of the weights is used.',
  medical:
    'For 3D scans the same design works with 3D filters. Memory is the limit there, so attention is used only in the small layers in the middle, or the scan is processed in blocks.',
  formula: 'ε̂ = net(xₜ, t)     same shape as xₜ\nh′ = h·(1 + s) + b     w̄ ← d·w̄ + (1 − d)·w',
  code: `def res_block(h, t_emb):                    # h: (batch, channels, height, width)
    s, b = to_scale_shift(t_emb)[:, :, None, None].chunk(2, dim=1)
    out = conv1(act(norm1(h)))
    out = norm2(out) * (1 + s) + b          # the time enters here
    return h + conv2(act(out))

for avg, p in zip(ema_net.parameters(), net.parameters()):
    avg.data.lerp_(p.data, 1 - decay)       # moving average of the weights`,
  reading: [
    'Dhariwal and Nichol (2021), Diffusion Models Beat GANs on Image Synthesis',
    'https://arxiv.org/abs/2105.05233',
  ],
  exercise:
    'Build a small U-Net for 28 × 28 digits with two halvings. Train it once with and once without the time input, and compare the loss at small and at large noise.',
  quiz: {
    question:
      'You remove all skip connections from a denoising U-Net and train it again. What do you expect first?',
    options: [
      'It estimates fine noise poorly, because that detail is lost in the small middle layers',
      'It no longer knows the time t',
      'Its output gets a different shape from the input',
    ],
    why: 'Noise differs from pixel to pixel, and shrinking the image wipes such detail out. The skips carry it around the middle. Time has its own input, and the way up still restores the full size.',
  },
  sections: [
    [
      'Same shape in, same shape out',
      `A classifier turns an image into a few numbers. Here every pixel has its own noise value, so the output must be as large as the input. The U-Net you know from segmentation does this:
- <b>Down</b>: halve height and width, add channels
- <b>Bottleneck</b>: the smallest layer, which sees the whole image
- <b>Up</b>: double the size again until it fits
> side 64 → 32 → 16 → 8 → 16 → 32 → 64`,
      checkQuestion(
        'The noisy image is 64 × 64 with 3 colour channels. What shape does the predicted noise have?',
        '64 × 64 × 3',
        ['8 × 8 × 3', 'One single number'],
        'Every value of the image got its own piece of noise, so the network must return one estimate for each. The 8 × 8 grid exists only in the middle. The way up brings it back to full size.',
      ),
      flowFigure({
        label: 'Sizes inside a denoising U-Net',
        steps: [
          'noisy image 64 × 64',
          'down: 32, then 16',
          'bottleneck 8 × 8',
          'up: 16, then 32',
          'noise map 64 × 64',
        ],
      }),
    ],
    [
      'Why skips matter for noise',
      `Noise is the finest detail there is: each pixel is independent of its neighbour. Averaging a 2 × 2 block mixes four values into one, and the single values cannot be recovered.
> noise 1, −1, 2, −2 has the average 0: nothing is left to see
A <b>skip connection</b> copies the features from the way down to the way up at the same size. The middle tells what the image shows, the skip tells what each pixel looked like.`,
      checkQuestion(
        'Why can the bottleneck alone not predict the noise well?',
        'Shrinking has mixed the values of single pixels',
        ['It cannot see the whole image', 'It has no weights to train'],
        'Noise is different in each pixel, but the small middle layers keep only blended values. The bottleneck is actually the part that sees most of the image. What it lacks is fine detail, and the skips deliver that.',
      ),
    ],
    [
      'Telling the time with sines',
      `One network serves all noise levels, so it must be told the time t. A single number is a weak signal. So t is turned into a list of waves, some fast and some slow:
= emb(t) = ( sin ω₁t, cos ω₁t, sin ω₂t, cos ω₂t, ... )
ω (omega) is the speed of a wave. It works like the hands of a clock: the fast hand separates 500 from 501, the slow hand separates early from late.
> ω = 0.01, t = 100: sin 1 = 0.84`,
      checkQuestion(
        'Why does the time embedding use several speeds?',
        'Fast waves show small time differences, slow waves show large ones',
        ['Each speed belongs to one colour channel', 'More waves add more noise to the image'],
        'A fast wave repeats often, so alone it confuses times that are far apart. A slow wave hardly changes between neighbours. Together they give every time a clear pattern, like the hands of a clock.',
      ),
    ],
    [
      'Time turns the knobs',
      `How does t reach the image features? A small network turns emb(t) into two numbers per channel: a <b>scale</b> s and a <b>shift</b> b.
= h′ = h·(1 + s) + b
Here h is a normalised feature. With s = 0 and b = 0 nothing changes. So the time can turn a channel up, down or off, for example a detector of fine edges when there is only noise.
> h = 2, s = 0.5, b = −1: 2·1.5 − 1 = 2`,
      checkQuestion(
        'h = 4, s = −0.5, b = 1. What is h′?',
        '3',
        ['−1', '2'],
        'First comes the scale: 1 + s = 1 − 0.5 = 0.5, and 4·0.5 = 2. Then the shift is added: 2 + 1 = 3. The result −1 comes from multiplying by s and forgetting the 1.',
      ),
    ],
    [
      'Attention where it is cheap',
      `A filter sees only a small area. <b>Attention</b> lets all places talk to each other, so the left lung can match the right one. But every place is compared with every place:
= comparisons = (side·side)²
> side 16: 256 places, 65,536 comparisons
> side 64: 4,096 places, about 16.8 million
Four times the side costs 256 times more. So U-Nets use attention at low resolution, for example at 16 × 16.`,
      checkQuestion(
        'The side of the feature map doubles. How many times more comparisons does attention need?',
        '16 times',
        ['2 times', '4 times'],
        'Doubling the side gives 2·2 = 4 times as many places. Each place is compared with all places, so the count grows by 4·4 = 16. Stopping at 4 counts the places, not the pairs.',
      ),
    ],
    [
      'A calm copy of the weights',
      `Each training step uses a few random images, times and noises, so the weights w jump around. A second copy w̄ follows them slowly. This is an <b>exponential moving average</b> (EMA):
= w̄ ← d·w̄ + (1 − d)·w
> d = 0.9, w̄ = 2, w = 3: 1.8 + 0.3 = 2.1
It averages over about the last 1/(1 − d) steps. With d = 0.9999 that is 10,000 steps. Training continues with w, but images are drawn with w̄, and they usually look clearly better.`,
      checkQuestion(
        'Which weights do you use to generate the final images?',
        'The averaged copy w̄',
        ['The weights from the first step', 'The newest weights w, because they are the most recent'],
        'The newest weights still shake from the last few random batches. Averaging many steps cancels much of this shaking. That is why the copy usually gives better images, although it is never trained directly.',
      ),
    ],
  ],
  problems: [
    () => {
      const side = pick([64, 128, 256]);
      const n = randInt(2, 4);
      return numberProblem(
        `An image has side ${side}. The U-Net halves the side ${n} times. What is the side of the bottleneck?`,
        side / 2 ** n,
        `Each halving divides the side by 2, and ${n} halvings divide it by ${Array(n).fill(2).join('·')} = ${2 ** n}. So the bottleneck has side ${side}/${2 ** n} = ${side / 2 ** n}. The number of halvings itself, ${n}, is not the number to divide by.`,
        [side / n, side / 2, side / 2 ** (n + 1)],
      );
    },
    () => {
      const h = randInt(1, 6);
      const s = pick([-0.5, 0.5, 1]);
      const b = randNonZero(-3, 3);
      const scaled = h * (1 + s);
      return numberProblem(
        `A feature is h = ${h}. The time gives scale s = ${fmt(s)} and shift b = ${fmt(b)}. What is h′ = h·(1 + s) + b?`,
        scaled + b,
        `Work out the bracket first: 1 + ${fmt(s)} = ${fmt(1 + s)}. Multiply the feature by it: ${h}·${fmt(1 + s)} = ${fmt(scaled)}. Then add the shift: ${fmt(scaled)} + ${fmt(b)} = ${fmt(scaled + b)}. A common slip is to multiply by s alone.`,
        [h * s + b, scaled, h + b],
      );
    },
    () => {
      const avg = randInt(1, 5);
      const w = avg + randNonZero(-3, 3);
      const d = pick([0.9, 0.99]);
      return numberProblem(
        `The averaged weight is ${avg}, the newest weight is ${fmt(w)}, and d = ${d}. What is the averaged weight after one EMA step?`,
        d * avg + (1 - d) * w,
        `The old average keeps the share ${d} and the newest weight gets the rest, ${fmt(1 - d)}. That gives ${fmt(d * avg, 3)} + ${fmt((1 - d) * w, 3)} = ${fmt(d * avg + (1 - d) * w, 3)}. The copy moves only a little, which is what keeps it calm.`,
        [(1 - d) * avg + d * w, (avg + w) / 2, w],
        3,
      );
    },
    () => {
      const side = pick([4, 8, 16]);
      const places = side ** 2;
      return numberProblem(
        `A feature map has ${side} × ${side} places. Attention compares every place with every place (itself included). How many comparisons are that?`,
        places ** 2,
        `Count the places first: ${side}·${side} = ${places}. Each of them looks at all ${places} places, so there are ${places}·${places} = ${places ** 2} comparisons. The number ${places} alone counts places, not pairs.`,
        [places, 2 * places, side ** 3],
      );
    },
  ],
});
