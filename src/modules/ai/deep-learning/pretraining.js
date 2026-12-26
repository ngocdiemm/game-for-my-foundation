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
    why: 'This is contamination, a form of leakage.',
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
        'This is self-supervised learning.',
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
        '20 per weight.',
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
        'A reward model is trained on these comparisons.',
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
        'Only the small update is trained.',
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
        'Just exchange the document.',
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
        'Judges have their own biases.',
      ),
    ],
  ],
  problems: [
    () => {
      const p = pick([0.1, 0.2, 0.25, 0.5, 0.8]);
      return numberProblem(
        `The model gives the right token the probability ${p}. What is the loss?`,
        -Math.log(p),
        `−ln ${p} = ${fmt(-Math.log(p))}.`,
        [1 - p, p, 1 / p],
      );
    },
    () => {
      const m = pick([1000, 2000, 4000]),
        r = pick([4, 8, 16]);
      return numberProblem(
        `W is ${m} × ${m}. How many weights does LoRA with rank ${r} train?`,
        2 * m * r,
        `${m}·${r} + ${r}·${m}.`,
        [m * r, m * m, r * r],
        0,
      );
    },
    () => {
      const l = pick([1, 2, 3]);
      return numberProblem(
        `Average loss ${l} per token (natural log). What is the perplexity?`,
        Math.exp(l),
        `e to the power ${l}.`,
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
        'Facts that change: RAG. Style: fine-tuning. First trial: a prompt.',
      );
    },
  ],
});
