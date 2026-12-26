defineLesson({
  id: 'exp-log',
  label: 'Exp, log',
  title: 'Growth and decay',
  icon: '<path d="M6 4v25h28M8 27c14 0 20-6 22-22"/>',
  idea: '<b>Exponentials</b> multiply in every step, <b>logarithms</b> turn multiplication into addition, and the <b>sigmoid</b> turns any number into a probability. Together they appear in almost every loss function.',
  medical:
    'Many drugs leave the body at a rate proportional to their level, which gives C(t) = C₀·e⁻ᵏᵗ and a constant half-life.',
  formula: 't½ = ln 2 / k     σ(x) = 1/(1 + e⁻ˣ)',
  code: `import numpy as np
C0, k = 80, 0.3
t = np.linspace(0, 12, 100)
C = C0 * np.exp(-k * t)
half_life = np.log(2) / k      # np.log is the natural log`,
  reading: READ_MIT_CALCULUS,
  exercise:
    'Multiply 1,000 probabilities of 0.5 in Python, then 2,000. What happens? Do the same with a sum of logs.',
  quiz: {
    question: 'Why do we add log-probabilities instead of multiplying probabilities?',
    options: [
      'The product of many small numbers becomes 0 on a computer',
      'Logs make the model more accurate',
      'Probabilities cannot be multiplied',
    ],
    why: 'Each probability is below 1, so a product of thousands becomes so small that the computer rounds it to 0. This is called underflow. The sum of the logs stays a normal number. And since ln always rises, the best parameters stay the same.',
  },
  sections: [
    [
      'Growing by multiplication',
      `A line adds the same amount in every step. An <b>exponential</b> multiplies by the same factor in every step. A cell culture that doubles every hour has 1, 2, 4, 8, 16... cells.
= N(t) = N₀ · 2ᵗ
N₀ is the amount at the start, because 2⁰ = 1.`,
      checkQuestion(
        'A culture starts with 100 cells and doubles every hour. How many after 3 hours?',
        '800',
        ['600', '300'],
        'Doubling means multiplying by 2 every hour: 100, 200, 400, 800. In short: 100·2³ = 100·8 = 800. The 600 comes from 100·2·3, which uses times 3 instead of the power 3.',
      ),
    ],
    [
      'The number e',
      `e ≈ 2.718 is the base that makes calculus simple: the slope of eˣ at any point equals its own height. Every exponential can be written with e.
= y = C · e^(k·x)
- k > 0: growth. k < 0: decay.
- C is the value at x = 0.
- eᵃ · eᵇ = eᵃ⁺ᵇ and e⁰ = 1
- eˣ is always positive, even for very negative x`,
      checkQuestion(
        'y = 5·e^(−0.2x). What does it do as x grows?',
        'It decays towards 0',
        ['It grows', 'It becomes negative'],
        'The number in front of x is negative, so each step multiplies y by e^(−0.2) ≈ 0.82. So y shrinks again and again and comes close to 0. It never becomes negative, because a power of e is always positive.',
      ),
    ],
    [
      'The logarithm asks the question backwards',
      `ln(x) answers: "e to which power gives x?" It undoes the exponential.
= ln(eˣ) = x     e^(ln x) = x
> ln(1) = 0 because e⁰ = 1
> ln(e) = 1 because e¹ = e
> ln(0) does not exist: no power of e gives 0
In machine learning and in most code, "log" means the natural logarithm ln.`,
      checkQuestion(
        'What is ln(e³)?',
        '3',
        ['e³', '1'],
        'ln asks: e to which power gives this number? For e³ the answer is 3. The logarithm and the exponential undo each other, so only the power is left. The 1 would be the answer for ln(e).',
      ),
    ],
    [
      'Three rules of logarithms',
      `= ln(a·b) = ln a + ln b
= ln(a/b) = ln a − ln b
= ln(aⁿ) = n · ln a
Logs turn multiplication into addition. A model multiplies thousands of small probabilities, and the product would become 0 on a computer. Adding their logs is safe. This is why loss functions contain logs.`,
      checkQuestion(
        'What is ln 2 + ln 5?',
        'ln 10',
        ['ln 7', 'ln 2.5'],
        'Adding logs means multiplying inside: ln 2 + ln 5 = ln(2·5) = ln 10. Check: 0.693 + 1.609 ≈ 2.303, which is ln 10. The ln 7 adds inside, and ln 2.5 belongs to a difference, ln 5 − ln 2.',
      ),
    ],
    [
      'Half-life, worked out',
      `A drug decays as C(t) = C₀·e^(−k·t). When is half of it left?
> We need e^(−k·t) = 1/2
> Take ln on both sides: −k·t = ln(1/2) = −ln 2
> So t = ln 2 / k ≈ 0.693 / k
> For k = 0.1 per hour, the half-life is about 6.9 hours`,
      checkQuestion(
        'k doubles in C(t) = C₀·e^(−kt). What happens to the half-life?',
        'It halves',
        ['It doubles', 'It stays the same'],
        'The half-life is ln 2 / k, so k stands below the line. If k is twice as large, the result is half as large. That makes sense: a drug that is removed faster needs less time to fall to half.',
      ),
    ],
    [
      'The sigmoid',
      `= σ(x) = 1 / (1 + e⁻ˣ)
It squeezes any number into the range from 0 to 1, so we can read the output as a probability. σ(0) = 0.5, large x gives almost 1, very negative x gives almost 0. Its inverse is the <b>logit</b>: ln(p / (1 − p)), the log of the odds.`,
      checkQuestion(
        'What is σ(0)?',
        '0.5',
        ['0', '1'],
        'Put in x = 0: e⁰ = 1, so σ(0) = 1/(1 + 1) = 1/2 = 0.5. The score 0 leans to neither side. The sigmoid only comes close to 0 for very negative x, and close to 1 for very large x.',
      ),
    ],
  ],
  problems: [
    () => {
      const a = randInt(2, 6),
        b = randInt(2, 5);
      return textProblem(
        `Simplify e<sup>${a}</sup> · e<sup>${b}</sup>`,
        `e<sup>${a + b}</sup>`,
        [`e<sup>${a * b}</sup>`, `2e<sup>${a + b}</sup>`, `e<sup>${Math.abs(a - b)}</sup>`],
        `Both have the base e, so the powers are added: ${a} + ${b} = ${a + b}. Think of counting factors: first ${a} times e, then ${b} more. Multiplying the powers belongs to a power of a power, (e<sup>${a}</sup>)<sup>${b}</sup>.`,
      );
    },
    () => {
      const n = randInt(2, 9);
      return textProblem(
        `What is ln(e<sup>${n}</sup>)?`,
        n,
        [`e<sup>${n}</sup>`, 1, `${n}e`],
        `ln asks: e to which power gives this number? Here the power is already written there, ${n}. The logarithm and the exponential undo each other, so nothing else is left.`,
      );
    },
    () => {
      const a = randInt(2, 9),
        b = randInt(2, 9);
      return textProblem(
        `ln ${a} + ln ${b} = ?`,
        `ln ${a * b}`,
        [`ln ${a + b}`, `ln ${a} · ln ${b}`, `ln(${a}/${b})`],
        `Adding logs means multiplying inside: ln ${a} + ln ${b} = ln(${a}·${b}) = ln ${a * b}. The log turns a product into a sum, and here you read this rule backwards. The numbers inside are never added.`,
      );
    },
    () => {
      const h = pick([2, 3, 4, 6]),
        n = randInt(2, 4),
        c = pick([80, 160, 320, 400]);
      return numberProblem(
        `A drug has a half-life of ${h} hours. You start with ${c} mg. How much is left after ${h * n} hours?`,
        c / 2 ** n,
        `${h * n} hours are ${h * n}/${h} = ${n} half-lives. Each one halves what is there: ${Array.from({ length: n + 1 }, (_, i) => fmt(c / 2 ** i)).join(' → ')} mg. The drug does not lose the same amount each time, but the same share.`,
        [c / n, c / (2 * n), c / 2 ** (n + 1)],
        2,
        ' mg',
      );
    },
    () => {
      const k = pick([0.05, 0.1, 0.2, 0.35]);
      const eq = (v, d = 2) =>
        (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '= ' : '≈ ') + fmt(v, d);
      return numberProblem(
        `C(t) = 100·e<sup>−${k}t</sup>. What is the half-life? (ln 2 ≈ 0.693)`,
        0.693 / k,
        `Half is left when e<sup>−${k}t</sup> = 1/2. Taking ln on both sides gives ${k}·t = ln 2, so t = 0.693/${k} ${eq(0.693 / k, 1)}. A larger k would make this time shorter, because k stands below the line.`,
        [0.693 * k, 1 / k, 2 / k],
        1,
      );
    },
  ],
});
