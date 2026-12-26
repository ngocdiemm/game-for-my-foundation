defineLesson({
  id: 'vision-transformer',
  label: 'ViT',
  title: 'Read an image like a sentence',
  icon: '<path d="M5 4h12v12H5ZM23 4h12v12H23ZM5 21h12v12H5ZM23 21h12v12H23Z"/><path d="M11 10h18M11 10v17M11 10l18 17"/>',
  idea: 'A <b>vision transformer</b> (ViT) cuts an image into square <b>patches</b> and treats each patch like a word. Attention then lets every patch look at every other patch from the first layer on. It knows almost nothing about images at the start, so it needs a lot of data or good pretraining.',
  medical:
    'Several large models for microscope slides, X-rays and retina images are ViTs that were pretrained without labels. A small labelled set from your own hospital can then be enough for the last step.',
  formula: 'number of tokens = (H/P)·(W/P)     token = E·patch + position',
  code: `import torch
from torch import nn
to_tokens = nn.Conv2d(3, 768, kernel_size=16, stride=16)
img = torch.randn(1, 3, 224, 224)
x = to_tokens(img).flatten(2).transpose(1, 2)    # (1, 196, 768)
cls, pos = torch.zeros(1, 1, 768), torch.zeros(1, 197, 768)   # learned later
x = torch.cat([cls, x], dim=1) + pos             # (1, 197, 768)`,
  reading: [
    'Dosovitskiy et al. (2020), An Image is Worth 16x16 Words (paper)',
    'https://arxiv.org/abs/2010.11929',
  ],
  exercise:
    'Take a pretrained ViT and shuffle the patches of an image. How much does the prediction change with and without the position vectors?',
  quiz: {
    question:
      'Trained from zero on 2,000 X-rays, a ViT does worse than a CNN. What is the most likely reason?',
    options: [
      'The ViT must first learn from data what the CNN has built in',
      'A ViT cannot process grey images',
      'Attention sees only neighbouring pixels',
    ],
    why: 'A CNN is built to look at small regions and to use the same pattern everywhere. A ViT has to discover most of this from examples, and 2,000 are too few. With pretrained weights the gap often disappears.',
  },
  sections: [
    [
      'Cut the image into patches',
      `A transformer reads a list of tokens. How do we make a list from an image? One token per pixel would be far too many. So we cut the image into squares, the <b>patches</b>, and read them row by row like words.
= number of tokens = (H/P)·(W/P)
H and W are height and width of the image, P is the side of a patch.
> 224 × 224 pixels, P = 16: 224/16 = 14 patches per side
> 14·14 = 196 tokens`,
      checkQuestion(
        'An image has 224 × 224 pixels, the patches 32 × 32. How many tokens?',
        '49',
        ['7', '1,024'],
        'One side holds 224/32 = 7 patches. There are 7 rows with 7 patches each, so 7·7 = 49 tokens. The number 7 counts only one row, and 32·32 = 1,024 counts the pixels inside one patch.',
      ),
    ],
    [
      'From a patch to a vector',
      `A patch is still a small image. Write all its numbers in one long row (<b>flatten</b>):
> 16 × 16 pixels, 3 colours: 16·16·3 = 768 numbers
Then multiply by a learned matrix E. The result is a vector with d numbers, the <b>patch embedding</b>. Text looks up a row in a table. Here a table is impossible, because there are endlessly many patches.
The same E is used for every patch. In code this is a convolution with kernel 16 and stride 16.`,
      checkQuestion(
        'A grey X-ray is cut into patches of 16 × 16. How many numbers has one flattened patch?',
        '256',
        ['768', '32'],
        'A grey image has one channel, so a patch holds 16·16·1 = 256 numbers. The result 768 would be right for three colour channels. Adding 16 + 16 = 32 counts two edges and not the area.',
      ),
    ],
    [
      'Position and class token',
      `Attention sees its tokens as a set without order. So each patch gets a learned <b>position vector</b> added to it, one for each place in the image.
Then one extra token is put in front, the <b>class token</b>. It belongs to no patch. Layer by layer it collects information from all patches, and at the end a small classifier reads only this token.
> 196 patches + 1 class token = 197 tokens
Some ViTs take the mean of all patch tokens instead.`,
      checkQuestion(
        'You leave out the position vectors. What can the ViT no longer tell?',
        'Where in the image a patch was',
        ['Which colours a patch has', 'How many patches there are'],
        'The content of a patch is still in its embedding, so its colours are known. But attention treats the patches as an unordered set. An image with shuffled patches would then give the same prediction.',
      ),
    ],
    [
      'Hungry for data',
      `A CNN starts with two built-in assumptions, its <b>inductive bias</b>:
- near pixels belong together
- a pattern means the same wherever it lies
For images this is mostly true, so a CNN learns well from fewer examples. A ViT may link any patch with any other. It is more free, but must learn these rules from data.
In the first ViT study a ResNet won with about 1 million training images. With 300 million the ViT won.`,
      checkQuestion(
        'You have 500 labelled skin photos and want to use a ViT. What is the best plan?',
        'Fine-tune a pretrained ViT',
        ['Train a ViT from random weights', 'Use smaller patches to get more images'],
        'A pretrained ViT has already learned from many images that near patches belong together. Your 500 photos then only adapt it to skin. From random weights that is far too little data, and smaller patches add no new images.',
      ),
    ],
    [
      'The price of resolution',
      `Fine details need many pixels, but attention compares each token with every other. For n tokens that makes n² pairs.
> 224 × 224, P = 16: 196 tokens, about 38,000 pairs
> 448 × 448, P = 16: 784 tokens, about 615,000 pairs
Twice the side means 4 times the tokens and 16 times the pairs. Ways out are larger patches, or attention only inside small <b>windows</b>, as in the Swin transformer.`,
      checkQuestion(
        'The side of the image becomes 3 times longer, the patch size stays. How many times more pairs must attention compare?',
        '81',
        ['9', '3'],
        'The image has 3·3 = 9 times more patches. Attention compares every token with every other, so the pairs grow with the square: 9·9 = 81. The answer 9 counts the tokens, not the pairs.',
      ),
    ],
    [
      'ViT as a backbone',
      `The ViT gives one vector for each patch and one for the class token. A small extra network, the <b>head</b>, turns them into an answer. The large shared part is called the <b>backbone</b>.
- One label for the whole image: use the class token.
- An outline of an organ (<b>segmentation</b>): use all patch tokens, because they know what lies where.
Often the backbone is frozen or changed only a little, and mainly the head is trained.`,
      checkQuestion(
        'You want to mark a tumour pixel by pixel. Which outputs of the ViT should the head use?',
        'The tokens of all patches',
        ['Only the class token', 'Only the token of the middle patch'],
        'Each patch token describes its own place in the image, and together they form a map. The class token is one summary of the whole image. It can say that there is a tumour, but hardly where.',
      ),
    ],
  ],
  problems: [
    () => {
      const p = pick([8, 16, 32]),
        a = randInt(4, 12),
        b = randInt(4, 12);
      return numberProblem(
        `An image has ${a * p} × ${b * p} pixels, the patches ${p} × ${p}. How many tokens are there, including one class token?`,
        a * b + 1,
        `Divide each side by ${p}: ${a * p}/${p} = ${a} and ${b * p}/${p} = ${b}. That makes ${a}·${b} = ${a * b} patches. The class token is one extra token, so the total is ${a * b + 1}.`,
        [a * b, a + b + 1, p * p + 1],
      );
    },
    () => {
      const p = pick([8, 14, 16, 32]),
        c = pick([1, 3]);
      return numberProblem(
        `A ${c === 1 ? 'grey image (1 channel)' : 'colour image (3 channels)'} is cut into patches of ${p} × ${p} pixels. How many numbers has one flattened patch?`,
        p * p * c,
        `A patch has ${p}·${p} = ${p * p} pixels, and every pixel has ${c === 1 ? 'one number' : '3 numbers, one per colour'}. So the flattened patch has ${p * p}·${c} = ${p * p * c} numbers. Adding the sides would not give the area.`,
        [2 * p * c, p * p * (4 - c), p * c],
      );
    },
    () => {
      const p = pick([8, 16]),
        d = pick([64, 128, 192]),
        n = p * p * 3;
      return numberProblem(
        `Colour patches of ${p} × ${p} pixels (3 channels) become vectors with ${d} numbers. How many weights has the matrix E, without biases?`,
        n * d,
        `A flattened patch has ${p}·${p}·3 = ${n} numbers. Each of the ${d} outputs needs one weight for each of them: ${n}·${d} = ${n * d}. The number of patches does not matter, because all patches share E.`,
        [p * p * d, n + d, n],
      );
    },
    () => {
      const k = pick([2, 3, 4]);
      return numberProblem(
        `The side of a square image becomes ${k} times longer, the patch size stays. How many times more pairs of patches does attention compare?`,
        k ** 4,
        `The number of patches grows ${k}·${k} = ${k * k} times, because the image grows in both directions. Attention compares all pairs, so square this: ${k * k}·${k * k} = ${k ** 4}. This is why high resolution is so expensive.`,
        [k * k, k, k ** 3],
        0,
        ' times',
      );
    },
  ],
});
