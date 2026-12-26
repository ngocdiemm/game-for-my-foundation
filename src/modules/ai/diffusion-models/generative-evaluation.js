defineLesson({
  id: 'generative-evaluation',
  label: 'Judging samples',
  title: 'Good, varied and new?',
  icon: '<path d="M5 7h12v12H5ZM23 7h12v12H23Z"/><path d="m7 27 3 3 6-6M24 25l7 7M31 25l-7 7"/>',
  idea: 'A generated image has no correct answer to compare with, so there is no simple accuracy. Ask three questions instead: do the images look right (<b>quality</b>), do they cover all kinds (<b>variety</b>), and are they more than copies of the training set (<b>novelty</b>)? No single number answers all three. For medical use add a fourth: do they <b>help</b> on real patients?',
  medical:
    'A generator trained on a few hundred patients may repeat their scans almost exactly. That is a privacy problem, and good quality scores do not reveal it. Search for near copies before you share synthetic data.',
  formula: '1D Fréchet distance = (μ₁ − μ₂)² + (σ₁ − σ₂)²\nFID = ‖μ₁ − μ₂‖² + Tr( Σ₁ + Σ₂ − 2·(Σ₁Σ₂)^½ )',
  code: `import numpy as np
from scipy import linalg

def frechet(a, b):                       # rows: images, columns: features
    ca, cb = np.cov(a, rowvar=False), np.cov(b, rowvar=False)
    root = linalg.sqrtm(ca @ cb).real
    gap = a.mean(0) - b.mean(0)
    return gap @ gap + np.trace(ca + cb - 2 * root)`,
  reading: [
    'Heusel et al. (2017), GANs Trained by a Two Time-Scale Update Rule (introduces the FID)',
    'https://arxiv.org/abs/1706.08500',
  ],
  exercise:
    'Compute the Fréchet distance between two halves of the same real dataset, with 100, 1,000 and 5,000 images per half. The true distance is 0. What do you get, and what does this say about small studies?',
  quiz: {
    question:
      'A generator has an excellent FID. Which danger can still be hidden completely behind this number?',
    options: [
      'It copies its training images',
      'All its images are pure noise',
      'It always produces the same single image',
    ],
    why: 'Copies have the same mean and spread as the real images, so the distance is close to 0. Pure noise or one repeated image would change the mean or the spread, and the FID would be bad.',
  },
  sections: [
    [
      'Three questions',
      `Judge a generator like a new cook:
- <b>Quality</b>: does each dish taste right? Does each scan look real?
- <b>Variety</b>: is there more than one dish? Are all kinds of patients covered?
- <b>Novelty</b>: are the recipes new, or copied from the book?
Each question can fail alone. A generator that stores the training set has good quality and variety, but nothing is new. So report all three.`,
      checkQuestion(
        'A model produces one flawless, new scan again and again. Which question does it fail?',
        'Variety',
        ['Quality', 'Novelty'],
        'The scan is flawless, so quality is fine, and it is not a copy, so it is new. But there is only one of it. Other ages, body shapes and diseases are missing.',
      ),
    ],
    [
      'The Fréchet distance',
      `Comparing pixels says little. So a trained network turns each image into features. Then compare the mean μ and the spread σ of the features for real and generated images. With one feature:
= distance = (μ₁ − μ₂)² + (σ₁ − σ₂)²
> real μ = 5, σ = 2; generated μ = 4, σ = 1
> 1² + 1² = 2
<b>FID</b> does this with 2,048 features. Lower is better. Use thousands of images, and the same number for each model, because small samples make it too high.`,
      checkQuestion(
        'Real: μ = 3, σ = 2. Generated: μ = 5, σ = 2. What is the 1D distance?',
        '4',
        ['2', '0'],
        'The means differ by 2, and squared that is 4. The spreads are equal, so they add 0. The total is 4 + 0 = 4. The answer 2 forgets to square the difference.',
      ),
      graphFigure({
        label: 'One feature: real images (blue) and generated images (pink)',
        x: [-1, 11],
        y: [0, 0.45],
        curves: [
          [(x) => 0.19947 * Math.exp(-((x - 5) ** 2) / 8), 'var(--blue-mid)'],
          [(x) => 0.39894 * Math.exp(-((x - 4) ** 2) / 2)],
        ],
      }),
    ],
    [
      'Precision and recall',
      `One number mixes two faults. Split them, using "close" in feature space:
= precision = share of generated images close to a real one
= recall = share of real images close to a generated one
> 90 of 100 generated images are close to a real one: precision 0.9
> 40 of 100 real images are close to a generated one: recall 0.4
Precision speaks about quality, recall about variety.`,
      checkQuestion(
        'A generator has precision 0.95 and recall 0.3. What is wrong?',
        'Its images look real, but many kinds of real images are missing',
        ['Its images look bad, but cover everything', 'It copies the training images'],
        'High precision means that almost every generated image has a real one nearby. Low recall means that 70% of the real images have no generated one nearby. Copying is a different fault, which these numbers do not show.',
      ),
    ],
    [
      'Is it a copy?',
      `For each generated image, find the <b>nearest neighbour</b> in the training set and measure the distance. But what is "too close"? Use real images that were <b>not</b> in training as a yardstick:
> new real scans: typical distance 1.0
> generated scans: typical distance 0.2, so suspicious
Use features rather than pixels: a copy that is shifted by a few pixels looks different to a pixel distance. Then look at the closest pairs yourself.`,
      checkQuestion(
        'Why also measure the distance from new real scans to the training set?',
        'It shows how close a truly new scan normally is',
        ['It makes the training set larger', 'It improves the quality of the generator'],
        'A distance such as 0.2 means nothing alone. New real patients give the normal value. If generated scans are clearly closer to the training set than that, the model probably repeats patients it has seen.',
      ),
    ],
    [
      'Are they useful?',
      `The practical test is <b>train on synthetic, test on real</b>. Train a classifier only on generated images and test it on real patients. Compare with a classifier trained on real images and tested on the same patients.
> trained on real: AUC 0.88
> trained on synthetic: AUC 0.80, so 0.08 is lost
The test patients must be new to the classifier <b>and</b> to the generator. Otherwise knowledge about them leaks in through the synthetic images.`,
      checkQuestion(
        'Which images belong in the test set of this experiment?',
        'Real patients that the generator never saw',
        ['Fresh synthetic images', 'Real patients that trained the generator'],
        'The goal is to work on real patients, so synthetic test images would only show that the model likes its own style. Patients used for the generator would leak into the training images and make the result too good.',
      ),
    ],
    [
      'Ask the experts',
      `In a <b>reader study</b>, doctors see real and generated scans in random order, without knowing which is which. With half of each, guessing gives about 50% right.
> 52 of 100 right: close to guessing
> 85 of 100 right: the doctors see a difference, so ask them what it is
Use several readers and many images, since chance alone moves the result by a few points. The study tests realism only. Doctors who see 50 images cannot notice that a rare disease is missing.`,
      checkQuestion(
        'Real and generated scans are mixed half and half. Doctors sort 50% correctly. What does this mean?',
        'They cannot tell the two apart',
        ['Half of the generated scans look bad', 'The scans are useful for training'],
        'With two equally common choices, pure guessing already gives about 50%. So the doctors found no reliable sign. This speaks for realism, but says nothing about variety, copies or usefulness.',
      ),
    ],
  ],
  problems: [
    () => {
      const realMean = randInt(4, 8);
      const realSpread = randInt(3, 5);
      const meanGap = randNonZero(-3, 3);
      const spreadGap = pick([-2, -1, 1, 2]);
      const [genMean, genSpread] = [realMean + meanGap, realSpread + spreadGap];
      const total = meanGap ** 2 + spreadGap ** 2;
      return numberProblem(
        `Real images: μ = ${realMean}, σ = ${realSpread}. Generated: μ = ${genMean}, σ = ${genSpread}. What is the 1D Fréchet distance?`,
        total,
        `Square the gap between the means: (${realMean} − ${genMean})² = ${meanGap ** 2}. Square the gap between the spreads: (${realSpread} − ${genSpread})² = ${spreadGap ** 2}. Add them: ${meanGap ** 2} + ${spreadGap ** 2} = ${total}. Looking only at the means would miss the wrong spread.`,
        [
          Math.abs(meanGap) + Math.abs(spreadGap),
          meanGap ** 2,
          (Math.abs(meanGap) + Math.abs(spreadGap)) ** 2,
        ],
      );
    },
    () => {
      const generatedClose = randInt(75, 98);
      const realClose = randInt(30, 70);
      const isPrecision = pick([true, false]);
      const asked = isPrecision ? generatedClose : realClose;
      return numberProblem(
        `Of 100 generated images, ${generatedClose} are close to a real one. Of 100 real images, ${realClose} are close to a generated one. What is the ${isPrecision ? 'precision' : 'recall'}?`,
        asked / 100,
        isPrecision
          ? `Precision asks about the generated images: how many of them look like something real? That is ${asked} of 100, so ${asked}/100 = ${fmt(asked / 100)}. The other count belongs to recall, which starts from the real images.`
          : `Recall asks about the real images: how many of them does the generator cover? That is ${asked} of 100, so ${asked}/100 = ${fmt(asked / 100)}. The other count belongs to precision, which starts from the generated images.`,
        [
          (isPrecision ? realClose : generatedClose) / 100,
          (realClose + generatedClose) / 200,
          1 - asked / 100,
        ],
      );
    },
    () => {
      const [finding, fault, why] = pick([
        [
          'All generated lungs look real, but none shows the rare disease that 5% of the real scans show',
          'Variety',
          'The images are fine one by one, so quality is not the issue. But a whole group of patients never appears, and that is a gap in variety. Looking at single images would not reveal it.',
        ],
        [
          'Every generated scan has an almost identical partner in the training set',
          'Novelty',
          'If each scan has a near twin in the training data, the model repeats what it stored. The images can look perfect and varied, and still nothing is new. For patients this is also a privacy risk.',
        ],
        [
          'The scans cover all diseases and are no copies, but many have blurred ribs with impossible shapes',
          'Quality',
          'All diseases appear, so variety is fine, and there are no copies, so the scans are new. The fault lies in the single image: real ribs do not have such shapes.',
        ],
      ]);
      return textProblem(
        `${finding}. What is the main problem?`,
        fault,
        ['Quality', 'Variety', 'Novelty'],
        why,
      );
    },
    () => {
      const realRight = randInt(25, 45);
      const fakeRight = randInt(22, 45);
      const right = realRight + fakeRight;
      return numberProblem(
        `A doctor sees 50 real and 50 generated scans. The doctor recognises ${realRight} real and ${fakeRight} generated scans correctly. What share of all answers is right?`,
        right / 100,
        `Count the right answers of both kinds: ${realRight} + ${fakeRight} = ${right}. Divide by all 100 scans: ${right}/100 = ${fmt(right / 100)}. A person who only guesses would land near 0.5, so compare the result with that value.`,
        [realRight / 50, fakeRight / 50, right / 50],
      );
    },
  ],
});
