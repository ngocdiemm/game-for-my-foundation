defineLesson({
  id: 'pretraining',
  label: 'LLM training',
  title: 'From raw text to a helpful assistant',
  icon: '<path d="M5 10h22v14H14l-6 6v-6H5Z"/><path d="M11 15h10M11 19h7"/><path d="M31 8v8M27 12h8"/>',
  idea: 'A language model is first <b>pretrained</b> to predict the next token on huge text, then <b>fine-tuned</b> on instructions and human preferences. <b>LoRA</b> adapts it with few new weights.',
  medical:
    'Adapting a general model to clinical notes costs a fraction of training one, but it must be tested on local data and with clinicians.',
  formula: 'loss = −(1/n)·Σ ln P(xₜ | x₁ ... xₜ₋₁)     W + B·A',
  code: `from peft import LoraConfig, get_peft_model
config = LoraConfig(r=8, lora_alpha=16, target_modules=['q_proj', 'v_proj'])
model = get_peft_model(base_model, config)
model.print_trainable_parameters()     # often below 1%`,
  reading: ['LoRA: Low-Rank Adaptation (paper)', 'https://arxiv.org/abs/2106.09685'],
  exercise:
    'Fine-tune a small open model with LoRA on 500 public question-answer pairs and compare before and after.',
  quiz: {
    question: 'A chatbot scores 95% on a public exam. Why be careful?',
    options: ['The questions may be in its training text', 'Exams are too easy', '95% is too low'],
    why: 'The model has read huge amounts of public text, and exam questions with their answers can be part of it. Then a high score may show memory, not understanding. This is called contamination. New questions that were never published give a fairer test.',
  },
  sections: [
    [
      'Predict the next token',
      `Text gives free labels: the next word. The loss is cross-entropy.
> The model gives the right token P = 0.25: loss −ln 0.25 = 1.39
> P = 0.5: loss 0.69
To predict well, the model must learn grammar, facts and some reasoning. BERT-like models instead fill in masked words.`,
      checkQuestion(
        'Who writes the labels for pretraining?',
        'Nobody, the text itself is the label',
        ['Doctors', 'Another model'],
        'The next token already stands in the text, so the text is question and answer at the same time. Nobody has to label anything by hand. That is why huge amounts of text can be used. The method is called self-supervised learning.',
      ),
    ],
    [
      'Scaling laws',
      `The loss falls smoothly, like a power law, with model size, data and compute. For a fixed budget, both should grow together: about 20 tokens of text per weight was found to be a good balance (Chinchilla, 2022).
> 7 billion weights: about 140 billion tokens
Many later models use far more tokens, because small models are cheaper to run.`,
      checkQuestion(
        'About how many tokens for 1 billion weights by this rule?',
        '20 billion',
        ['1 billion', '20 million'],
        'The rule says about 20 tokens for each weight: 20·1 billion = 20 billion tokens. The answer 1 billion would be only one token per weight, and 20 million is 1,000 times too small.',
      ),
    ],
    [
      'Instructions and preferences',
      `A pretrained model continues text, it does not answer. Next steps:
- Instruction tuning: train on example questions with good answers.
- Preferences: people compare two answers. The model learns to prefer the better one, with RLHF or the simpler DPO.
This shapes behaviour. It does not guarantee truth.`,
      checkQuestion(
        'What do people provide for RLHF?',
        'Which of two answers is better',
        ['The next token', 'The learning rate'],
        'Writing a perfect answer is hard, but saying which of two answers is better is easy. A reward model learns from these choices, and the language model is then trained to please it. Predicting the next token belongs to the earlier pretraining.',
      ),
    ],
    [
      'LoRA',
      `Freeze the large matrix W and learn only a low-rank update B·A.
> W is 4,000 × 4,000: 16 million weights
> Rank 8: 4,000·8 + 8·4,000 = 64,000 weights, 0.4%
You can store one small file per task and swap them.`,
      checkQuestion(
        'What is frozen in LoRA?',
        'The original weights',
        ['The matrices A and B', 'The input'],
        'LoRA leaves the large matrix W as it is. It trains only two small matrices, A and B, and adds their product to W. So few numbers are learned, and the same base model can serve many tasks.',
      ),
    ],
    [
      'Prompt, RAG or fine-tune?',
      `- Prompting: say what you want, give a few examples (in-context learning). Try this first.
- RAG: add documents found by a search. Good for facts that change.
- Fine-tuning: teach a style, a format or a narrow task.
> "Answer from the newest guideline" → RAG
> "Always write reports in our format" → fine-tuning`,
      checkQuestion(
        'The hospital guideline changes every month. What fits best?',
        'RAG',
        ['Fine-tuning every month', 'A higher temperature'],
        'With RAG the model looks up the current guideline each time it answers. When the text changes, you only replace the document. Fine-tuning every month is expensive and can leave old facts in the model, and a higher temperature only adds randomness.',
      ),
    ],
    [
      'Evaluation and risks',
      `- Test on tasks from your clinic, not only on public exams.
- Look for hallucinated facts and references.
- Check for contamination and for bias between groups.
- Keep patient data inside approved systems.
A model that judges answers is handy, but it prefers long answers and its own style. Compare it with human ratings.`,
      checkQuestion(
        'An LLM is used as a judge. What do you need?',
        'A comparison with human ratings',
        ['Nothing else', 'A larger font'],
        'A judging model has habits of its own. For example, it often prefers long answers and its own style. Only a comparison with human ratings shows whether you can trust its scores. Without it, such a bias would stay hidden.',
      ),
    ],
  ],
  problems: [
    () => {
      const p = pick([0.1, 0.2, 0.25, 0.5, 0.8]);
      return numberProblem(
        `The model gives the right token the probability ${p}. What is the loss?`,
        -Math.log(p),
        `The loss is the negative natural logarithm of the probability that the right token got: −ln ${p} ≈ ${fmt(-Math.log(p))}. A probability of 1 would cost 0, and the loss grows as the probability falls. The gap 1 − ${p} is not the loss.`,
        [1 - p, p, 1 / p],
      );
    },
    () => {
      const m = pick([1000, 2000, 4000]),
        r = pick([4, 8, 16]);
      return numberProblem(
        `W is ${m} × ${m}. How many weights does LoRA with rank ${r} train?`,
        2 * m * r,
        `LoRA learns two thin matrices instead of W. B has ${m}·${r} = ${m * r} weights, and A has ${r}·${m} = ${m * r}. Together 2·${m * r} = ${2 * m * r}. The full matrix would have ${m}·${m} = ${m * m} weights.`,
        [m * r, m * m, r * r],
        0,
      );
    },
    () => {
      const l = pick([1, 2, 3]);
      return numberProblem(
        `Average loss ${l} per token (natural log). What is the perplexity?`,
        Math.exp(l),
        `Perplexity is e to the power of the average loss: e to the power ${l} ≈ ${fmt(Math.exp(l), 1)}. So the model is as unsure as if it chose among about ${fmt(Math.exp(l), 1)} equally likely tokens. The loss uses the natural logarithm, so the base is e, not 2.`,
        [l, 2 ** l, l * 10],
        1,
      );
    },
    () => {
      const [q, a, w] = pick([
        ['The model should quote the current drug list', 'RAG', ['Fine-tuning', 'Higher temperature']],
        ['Every answer must follow a fixed report style', 'Fine-tuning', ['RAG', 'Pretraining from zero']],
        ['You need a quick first trial today', 'Prompting', ['Fine-tuning', 'Pretraining from zero']],
      ]);
      return textProblem(
        `${q}. What fits best?`,
        a,
        w,
        {
          RAG: 'A drug list changes often, so the model should look it up when it answers. RAG searches the current list and adds it to the question. Fine-tuning would store an old version in the weights.',
          'Fine-tuning':
            'A fixed style is a habit, and habits are learned from many examples. Fine-tuning on reports in this style does that. RAG brings in facts but does not teach a form, and pretraining from zero is far too expensive.',
          Prompting:
            'A prompt needs no training. You write what you want, add a few examples and see the result at once. Fine-tuning needs data and time, and pretraining from zero needs very much of both, so they come later, if at all.',
        }[a],
      );
    },
  ],
});
