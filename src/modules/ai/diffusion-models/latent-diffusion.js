defineLesson({
  id: 'latent-diffusion',
  label: 'Latent diffusion',
  title: 'Paint small, then enlarge',
  icon: '<path d="M4 6h12v24H4ZM24 6h12v24H24Z"/><path d="M16 12l3 3v6l-3 3M24 12l-3 3v6l3 3"/>',
  idea: '<b>Latent diffusion</b> runs the diffusion in the small code space of an autoencoder. Text enters by <b>cross-attention</b>. This is how Stable Diffusion works.',
  medical:
    'A 3D brain scan has millions of voxels. In a latent space with 64 or 512 times fewer numbers, diffusion becomes affordable.',
  formula: 'image → encoder → z → diffusion → z → decoder → image',
  code: `from diffusers import StableDiffusionPipeline
pipe = StableDiffusionPipeline.from_pretrained(model_id)
image = pipe('a watercolour mushroom house',
             guidance_scale=7, num_inference_steps=25).images[0]`,
  reading: [
    'High-Resolution Image Synthesis with Latent Diffusion Models (paper)',
    'https://arxiv.org/abs/2112.10752',
  ],
  exercise:
    'Encode and decode a medical image with a pretrained autoencoder, without diffusion. What gets lost?',
  quiz: {
    question: 'Tiny calcifications vanish in the generated mammograms. Where do you look first?',
    options: [
      'At the autoencoder: can it rebuild them at all?',
      'At the guidance scale',
      'At the text prompt',
    ],
    why: 'The diffusion works only on the small code. If the autoencoder drops tiny calcifications, they are missing from the code, and no prompt or guidance can bring them back. A quick test: encode and decode a real mammogram and see whether they survive.',
  },
  sections: [
    [
      'Why not pixels?',
      `A 512 × 512 colour image has 786,432 numbers. Most describe fine texture that is hardly visible. An autoencoder shrinks it to a code of 64 × 64 × 4 = 16,384 numbers: 48 times fewer. The diffusion only has to paint this small code.`,
      checkQuestion(
        'An encoder halves height and width three times. By which factor does each side shrink?',
        '8',
        ['6', '3'],
        'Every halving divides the side by 2, and this happens three times: 2·2·2 = 8. A side of 512 becomes 256, then 128, then 64. The answer 6 adds the twos instead of multiplying, and 3 only counts the halvings.',
      ),
      flowFigure({
        label: 'Latent diffusion pipeline',
        steps: [
          'noise in latent space',
          'U-Net or transformer, 25 steps',
          'clean code z',
          'decoder',
          'image',
        ],
      }),
    ],
    [
      'Two separate trainings',
      `- First the autoencoder: rebuild images, with a small KL term and a loss for sharp texture.
- Then freeze it and train the diffusion on the codes z.
One autoencoder can serve many diffusion models. But its errors stay forever, so test it first.`,
      checkQuestion(
        'What is frozen while the diffusion part trains?',
        'The autoencoder',
        ['The denoising network', 'The noise'],
        'The diffusion learns to paint codes z. If the autoencoder changed at the same time, the meaning of the codes would keep moving, and what was learned before would no longer fit. The denoising network is the part that learns here.',
      ),
    ],
    [
      'The denoising network',
      `A U-Net with attention, or a transformer that treats patches of the code as tokens (DiT). The time t enters as a vector, often by scaling and shifting the features of each layer. Without t the network would not know how much noise to expect.`,
      checkQuestion(
        'Why does the network need the time t?',
        'To know how much noise there is',
        ['To know the date of the scan', 'To choose the prompt'],
        'Early in sampling the code is almost pure noise, near the end it is almost clean. The network must know how much noise to expect, and t tells it. The time is a position in the process, not a date.',
      ),
    ],
    [
      'Text by cross-attention',
      `A text encoder turns the prompt into vectors. In cross-attention
- the queries come from the image code
- the keys and values come from the text
So each place in the image can ask: which word concerns me? The same door is open to other conditions: a mask, a lab value, a second scan.`,
      checkQuestion(
        'In cross-attention, where do the keys come from?',
        'The text',
        ['The image', 'The noise schedule'],
        'The queries come from the image: each place asks which word matters for it. The keys describe the words, so they come from the text, and so do the values. The noise schedule only says how much noise there is.',
      ),
    ],
    [
      'Edit and control',
      `- Inpainting: only a masked region is repainted, the rest is kept.
- Image to image: add some noise to a picture and denoise it with a new prompt. More noise allows more change.
- ControlNet and LoRA add control or a new style with few images.`,
      checkQuestion(
        'Image to image with very little noise. What happens?',
        'The picture hardly changes',
        ['It becomes a new picture', 'It becomes noise'],
        'With very little noise most of the original can still be seen, so the model starts close to it and changes only details. More noise hides more of the picture and leaves more room for the new prompt.',
      ),
    ],
    [
      'Use with care',
      `- Rare findings may be missing, because the training images rarely show them.
- Extra fingers are funny, extra lesions are not.
- Synthetic images must be marked as such.
- Test for near copies of real patients.
Good practice: train a classifier on real data with and without synthetic images, and compare both on real test data.`,
      checkQuestion(
        'How do you show that synthetic scans are useful?',
        'They improve a model on real test data',
        ['They look nice', 'The FID is low'],
        'Synthetic scans should help with a task, so test that task: train once with them and once without, and compare on real patients. A nice look or a low FID only says that the images seem similar, not that they are useful.',
      ),
    ],
  ],
  problems: [
    () => {
      const s = pick([256, 512, 1024]),
        f = pick([4, 8]);
      return numberProblem(
        `Image ${s} × ${s}, the encoder shrinks each side by ${f}. How wide is the code?`,
        s / f,
        `The encoder divides each side by ${f}: ${s}/${f} = ${s / f}. The height shrinks in the same way, so the code has ${f}·${f} = ${f * f} times fewer places than the image. But the width alone is only ${f} times smaller.`,
        [s / f / f, (s / f) * 2, s],
      );
    },
    () => {
      const f = pick([4, 8, 16]),
        c = pick([4, 8]);
      return numberProblem(
        `An RGB image becomes a code with ${c} channels and sides ${f} times smaller. How many times fewer numbers?`,
        (3 * f * f) / c,
        `One place in the code stands for ${f}·${f} = ${f * f} pixels with 3 colours each: 3·${f * f} = ${3 * f * f} numbers. The code keeps ${c} numbers there. So ${3 * f * f}/${c} = ${fmt((3 * f * f) / c, 1)} times fewer. Forgetting the channels would give ${f * f}.`,
        [f * f, f, 3 * f],
        1,
      );
    },
    () => {
      const n = pick([20, 25, 50]);
      return numberProblem(
        `${n} steps with classifier-free guidance. How often does the denoising network run?`,
        2 * n,
        `Guidance needs two noise predictions in every step, one with the prompt and one without it. So the denoising network runs 2·${n} = ${2 * n} times. The decoder runs only once, at the very end.`,
        [n, n * n],
      );
    },
    () => {
      const [q, a, w] = pick([
        ['Repaint only the region of a tumour', 'Inpainting', ['Distillation', 'A higher β']],
        ['Force the outline of a given organ mask', 'ControlNet', ['Temperature', 'Early stopping']],
        ['Teach a new style with 20 images', 'LoRA', ['Inpainting', 'FID']],
      ]);
      return textProblem(
        `${q}. Which tool?`,
        a,
        w,
        {
          Inpainting:
            'Inpainting paints only inside a mask and keeps the rest of the image. So the tumour region changes while the tissue around it stays the same. Distillation makes sampling faster, and β only sets how much noise is added.',
          ControlNet:
            'ControlNet takes a picture such as a mask or an outline as extra input, and the new image follows its shape. Temperature belongs to choosing words in language models, and early stopping belongs to training.',
          LoRA: 'LoRA trains only a few small extra matrices and leaves the big model as it is. That is why a few images can be enough for a new style. Inpainting repaints a region, and the FID measures image quality.',
        }[a],
      );
    },
  ],
});
