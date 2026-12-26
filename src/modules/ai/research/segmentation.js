defineLesson({
  id: 'segmentation',
  label: 'Segment',
  title: 'Outline the lesion',
  icon: '<path d="M12 8c8-6 20 0 20 10S20 32 12 27 4 14 12 8Z" stroke-dasharray="4 4"/><path d="M15 14c4-3 10 0 10 5s-6 6-10 4-4-7 0-9Z"/>',
  idea: '<b>Segmentation</b> labels every pixel. Pixel accuracy misleads because most pixels are background, so an empty mask can still score above 80%. <b>Dice</b> and <b>IoU</b> only count the overlap with the lesion. A <b>U-Net</b> shrinks the image to understand context, then expands it again, with <b>skip connections</b> that bring back fine detail. Dice hides boundary errors and small lesions, so add a distance metric and count missed lesions.',
  medical:
    'Radiotherapy planning needs outlines of tumours and healthy organs. Experts disagree with each other too, so compare your model with the agreement between two experts.',
  formula: 'Dice = 2|A ∩ B| / (|A| + |B|)     IoU = |A ∩ B| / |A ∪ B|\nDice = 2·IoU / (1 + IoU)',
  code: `def dice(pred, truth, eps=1e-6):
    inter = (pred * truth).sum()
    return (2 * inter + eps) / (pred.sum() + truth.sum() + eps)

loss = 1 - dice(torch.sigmoid(logits), mask)   # soft Dice loss`,
  reading: ['Ronneberger, Fischer and Brox (2015), U-Net', 'https://arxiv.org/abs/1505.04597'],
  exercise:
    'Read nnU-Net (Isensee et al., 2021) at <a href="https://doi.org/10.1038/s41592-020-01008-z">doi.org/10.1038/s41592-020-01008-z</a>. Why does a well-configured baseline beat many new architectures?',
  quiz: {
    question: 'A model reports 99% pixel accuracy on small brain lesions. What should you ask for?',
    options: [
      'Dice per patient and the number of missed lesions',
      'More decimal places',
      'The training time',
    ],
    why: 'If lesions cover 1% of the pixels, predicting "nothing" already gives 99%.',
  },
  sections: [
    [
      'Classify every pixel',
      `- <b>Classification</b>: is there a tumour?
- <b>Detection</b>: where is it? Draw a box.
- <b>Segmentation</b>: which pixels belong to it? Draw a <b>mask</b>.
Radiotherapy, volume measurement and surgery planning need masks.`,
      checkQuestion(
        'Radiotherapy needs the exact outline of a tumour. Which task is that?',
        'Segmentation',
        ['Classification', 'Detection'],
        'It answers for every pixel.',
      ),
    ],
    [
      'Dice and IoU',
      `A is your mask, B is the expert's mask.
= Dice = 2·|A ∩ B| / ( |A| + |B| )     IoU = |A ∩ B| / |A ∪ B|
> Your mask 50 pixels, expert 40, overlap 36
> Dice = 72/90 = 0.80. Union = 50 + 40 − 36 = 54, IoU = 36/54 = 0.67
They always rank two masks of one image in the same order: Dice = 2·IoU / (1 + IoU). Dice is the same as F1 on pixels.`,
      checkQuestion(
        'Your mask has 10 pixels, the expert 10, overlap 5. What is the Dice?',
        '0.5',
        ['0.33', '0.25'],
        '2·5/(10 + 10).',
      ),
    ],
    [
      'Why not accuracy?',
      `A lesion covers 1% of the pixels. An empty mask has 99% accuracy and a Dice of 0. Overlap metrics ignore the easy background.`,
      checkQuestion(
        'An empty mask on a small lesion has...',
        'high accuracy and Dice 0',
        ['high Dice', 'low accuracy'],
        'Almost all pixels are background.',
      ),
    ],
    [
      'Small objects and borders',
      `For a lesion of 10 pixels, 3 wrong pixels hurt a lot. For an organ of 100,000 pixels they do not matter. So report a border measure too, such as the <b>Hausdorff distance</b> (the worst border error, often at the 95th percentile). Look at lesions that were missed completely, not only at the average Dice.`,
      checkQuestion(
        'Which measure looks at the worst border error?',
        'Hausdorff distance',
        ['Dice', 'Accuracy'],
        'It complements the overlap.',
      ),
    ],
    [
      'U-Net',
      `The most important architecture in this field.
- The left side shrinks the image and learns <b>what</b> is there.
- The right side enlarges it again and learns <b>where</b> it is.
- <b>Skip connections</b> copy fine detail from left to right.
<b>nnU-Net</b> chooses its settings from the dataset automatically and is a very strong baseline. Compare your new method with it.`,
      checkQuestion(
        'What do the skip connections of a U-Net carry?',
        'Fine detail',
        ['The labels', 'The learning rate'],
        'The narrow middle part has lost the exact positions.',
      ),
    ],
    [
      'Losses and labels',
      `A common loss is cross-entropy plus (1 − soft Dice), where soft Dice uses probabilities instead of 0 and 1. Experts disagree too. If two radiologists reach a Dice of 0.85 with each other, a model with 0.85 is already at that level. Report this <b>inter-rater</b> agreement.`,
      checkQuestion(
        'Two experts agree with Dice 0.85. Your model reaches 0.85. What does that mean?',
        'It is at the level of the experts',
        ['It is bad', 'It is 15% wrong everywhere'],
        'You cannot expect more agreement than experts have.',
      ),
    ],
  ],
  problems: [
    () =>
      textProblem(
        'A lesion covers 1% of the image, and the model marks nothing. What are pixel accuracy and Dice?',
        '99% and 0',
        ['99% and 0.99', '1% and 0', '50% and 0.5'],
        'Accuracy rewards the background. Dice looks at the overlap only.',
      ),
    () => {
      const a = randInt(3, 9) * 10,
        b = randInt(3, 9) * 10,
        o = randInt(1, Math.min(a, b) / 10) * 10 - 5;
      return numberProblem(
        `Your mask has ${a} pixels, the expert's ${b}, the overlap ${o}. What is the Dice score?`,
        (2 * o) / (a + b),
        `2·${o}/(${a} + ${b}) = ${fmt((2 * o) / (a + b))}.`,
        [o / (a + b - o), o / (a + b), o / a],
      );
    },
    () => {
      const a = randInt(3, 9) * 10,
        b = randInt(3, 9) * 10,
        o = randInt(1, Math.min(a, b) / 10) * 10 - 5;
      return numberProblem(
        `Your mask has ${a} pixels, the expert's ${b}, the overlap ${o}. What is the IoU?`,
        o / (a + b - o),
        `Union = ${a} + ${b} − ${o} = ${a + b - o}. ${o}/${a + b - o} = ${fmt(o / (a + b - o))}.`,
        [(2 * o) / (a + b), o / (a + b), o / b],
      );
    },
    () => {
      const i = pick([0.25, 0.5, 0.6, 0.8]);
      return numberProblem(
        `IoU = ${i}. What is the Dice score?`,
        (2 * i) / (1 + i),
        `2·${i}/(1 + ${i}) = ${fmt((2 * i) / (1 + i))}.`,
        [i / 2, i / (2 - i), i],
      );
    },
  ],
});
