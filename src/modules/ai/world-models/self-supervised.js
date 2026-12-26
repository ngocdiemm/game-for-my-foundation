defineLesson({
  id: 'self-supervised',
  label: 'Contrastive',
  title: 'Same or different?',
  icon: '<circle cx="10" cy="12" r="5"/><circle cx="19" cy="12" r="5"/><circle cx="32" cy="26" r="5"/><path d="M22 17l6 5"/>',
  idea: '<b>Contrastive learning</b> pulls two views of one image together and pushes different images apart. The result is a good encoder without any labels, tested with a <b>linear probe</b>.',
  medical:
    'Hospitals have millions of unlabelled scans. Pretraining on them can cut the number of labels needed for a new task.',
  formula: 'loss = −ln( e^(sim⁺/τ) / Σ e^(simⱼ/τ) )',
  code: `import torch, torch.nn.functional as F
z1, z2 = F.normalize(net(view1)), F.normalize(net(view2))
logits = z1 @ z2.T / 0.1                 # similarities / temperature
loss = F.cross_entropy(logits, torch.arange(len(z1)))`,
  reading: [
    'SimCLR: A Simple Framework for Contrastive Learning (paper)',
    'https://arxiv.org/abs/2002.05709',
  ],
  exercise: 'Which image changes would be harmful for chest X-rays, and why?',
  quiz: {
    question:
      'Two different patients with the same disease are pushed apart as "different". What is this problem called?',
    options: ['False negatives', 'Mode collapse', 'Overfitting'],
    why: 'The method treats every other image in the batch as different. Two patients with the same disease should lie close together, but here they are pushed apart. A partner that is wrongly used as a negative is called a false negative. Without labels the method cannot notice it.',
  },
  sections: [
    [
      'Pretext tasks',
      `Give the network a task whose answer is free:
- Which way was the image turned?
- Which colour had the grey photo?
- Which patch is missing?
To solve it, the network must understand what is in the image. The task itself is then thrown away, the encoder stays.`,
      checkQuestion(
        'What do you keep after pretraining?',
        'The encoder',
        ['The pretext task', 'The labels'],
        'The pretext task, such as finding out how an image was turned, is only an exercise. By solving it, the encoder learns to see shapes and structures. These features help with the real task, so the encoder is kept and the exercise is thrown away.',
      ),
    ],
    [
      'Two views',
      `Take one image and make two versions: crop, change brightness, blur. They are a positive pair. Versions of other images are negatives. What you change is what the network learns to ignore.
> Change colours randomly → the encoder ignores colour
For skin lesions colour matters, so that would be a mistake.`,
      checkQuestion(
        'You flip all images left-right as a view change. What does the encoder forget?',
        'The side of the body',
        ['The size of organs', 'The brightness'],
        'The normal and the flipped image must get the same vector. So the encoder learns that left and right do not matter. For the heart, or for a disease on one side, this information is needed. A flip does not change size or brightness.',
      ),
    ],
    [
      'The InfoNCE loss',
      `It is a softmax: find the partner among all others.
= loss = −ln( e^(s⁺/τ) / Σⱼ e^(sⱼ/τ) )
> Similarity to the partner 1, to one other 0, τ = 0.5
> e²/(e² + e⁰) = 0.88, loss 0.13
More negatives make the task harder and the features better, so batches are large.`,
      checkQuestion(
        'A batch has one positive and 255 negatives, all similarities are equal. What is the chance to pick the partner?',
        '1/256',
        ['1/2', '1/255'],
        'There are 1 + 255 = 256 candidates. With equal similarities the softmax gives every one of them the same chance, so the partner gets 1/256. The answer 1/255 forgets to count the partner itself.',
      ),
    ],
    [
      'Temperature',
      `τ sets how strongly the hardest negatives count. A small τ looks almost only at the most similar wrong images. Too small: training becomes unstable, and false negatives hurt more. Typical values are 0.05 to 0.5.`,
      checkQuestion(
        'What does a very small τ do?',
        'It focuses on the hardest negatives',
        ['It treats all negatives equally', 'It removes the positives'],
        'The similarities are divided by τ. A very small τ makes small differences large, so among the negatives the most similar ones get almost all the weight. A large τ would treat all negatives nearly equally.',
      ),
    ],
    [
      'How good are the features?',
      `- Linear probe: freeze the encoder, train one linear layer on labels.
- kNN: classify by the nearest neighbours in feature space.
- Fine-tuning: train everything on, with few labels.
Compare with training from zero and with ImageNet weights. The gain is largest when labels are few.`,
      checkQuestion(
        'What is frozen in a linear probe?',
        'The encoder',
        ['The linear layer', 'The labels'],
        'A linear probe asks how good the learned features already are. So the encoder stays fixed, and only one simple layer is trained on the labels. If the encoder were trained too, you could not tell where a good result comes from.',
      ),
    ],
    [
      'Images and text: CLIP',
      `The two views can also be an image and its caption. An image encoder and a text encoder learn to give matching pairs similar vectors. Then you can classify without training: compare an image with the sentences "a scan with pneumonia" and "a normal scan". Radiology reports are natural captions.`,
      checkQuestion(
        'How does CLIP classify an image without new training?',
        'It compares it with sentences for each class',
        ['It asks a doctor', 'It trains a new layer'],
        'You write one sentence for each class, such as "a scan with pneumonia", and the text encoder turns it into a vector. The class whose sentence is most similar to the image wins. No new training is needed, so this is called zero-shot.',
      ),
    ],
  ],
  problems: [
    () => {
      const p = pick([0.9, 0.8, 0.6, 0.5]),
        n = pick([0.1, 0.2, 0]),
        t = pick([0.1, 0.5, 1]);
      const v = 1 / (1 + Math.exp((n - p) / t));
      return numberProblem(
        `Similarity to the partner ${p}, to one negative ${n}, τ = ${t}. Which probability does the partner get?`,
        v,
        `Divide both similarities by τ: ${p}/${t} = ${fmt(p / t)} and ${n}/${t} = ${fmt(n / t)}. The softmax gives e^(${fmt(p / t)})/(e^(${fmt(p / t)}) + e^(${fmt(n / t)})) ≈ ${fmt(v, 3)}. The partner is more similar than the negative, so it gets more than half.`,
        [p, p / (p + n) === v ? 0.4 : p / (p + n + 0.01), 1 - v],
        3,
      );
    },
    () => {
      const n = pick([64, 128, 256, 512]);
      return numberProblem(
        `All ${n} similarities are equal. How large is the InfoNCE loss, ln(n)?`,
        Math.log(n),
        `With equal similarities every candidate has the same chance, 1/${n}. The loss is −ln(1/${n}) = ln ${n} ≈ ${fmt(Math.log(n))}. This is what a model gets that only guesses, so training should bring the loss below this value.`,
        [1 / n, Math.log2(n), n / 100],
      );
    },
    () => {
      const n = pick([32, 64, 256]);
      return numberProblem(
        `A batch has ${n} image pairs. In CLIP, how many wrong captions does each image see?`,
        n - 1,
        `The batch has ${n} captions, and exactly one of them belongs to the image. So ${n} − 1 = ${n - 1} captions are wrong. Larger batches give more wrong captions to compare with, which makes the task harder and usually the features better.`,
        [n, 2 * n, 1],
      );
    },
    () => {
      const [q, a, w] = pick([
        [
          'Random colours for skin lesion photos',
          'Colour is part of the diagnosis',
          ['It makes images larger', 'It needs labels'],
        ],
        [
          'Left-right flips for chest X-rays',
          'The heart lies on one side',
          ['X-rays have no colour', 'Flips are too slow'],
        ],
        [
          'Very small crops for lung nodules',
          'The nodule may be cut away',
          ['Crops are too bright', 'It removes the batch'],
        ],
      ]);
      return textProblem(
        `${q}: why can this be harmful?`,
        a,
        w,
        {
          'Colour is part of the diagnosis':
            'Two views with different colours must get the same vector, so the encoder learns to ignore colour. But colour helps to tell a harmless spot from a dangerous one. This information would be lost.',
          'The heart lies on one side':
            'The normal and the flipped image must get the same vector, so the encoder stops noticing left and right. But the heart normally lies more to the left, and a changed side can be an important finding.',
          'The nodule may be cut away':
            'A nodule is tiny, so a small crop can easily miss it. Then one view shows the nodule and the other does not, but both must get the same vector. The encoder learns that nodules do not matter.',
        }[a],
      );
    },
  ],
});
