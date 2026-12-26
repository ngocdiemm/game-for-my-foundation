defineLesson({
  id: 'rules',
  label: 'Rules',
  title: 'Match the derivative',
  icon: '<path d="M6 28C10 4 16 4 20 17s10 13 14-11M6 17h28"/>',
  goal: 'For 5 functions, pick the graph of the derivative. At most 1 mistake earns full stars.',
  idea: 'The derivative of a function is again a function. Where f rises, f′ is positive. Where f is flat, f′ crosses zero. The <b>power, sum, product and quotient rules</b> give the formula without limits.',
  medical:
    'If f is the number of infections, f′ is new infections per day. The peak of the daily curve is where the total grows fastest.',
  formula: '(xⁿ)′ = n·xⁿ⁻¹     (f·g)′ = f′g + f·g′     (f/g)′ = (f′g − f·g′)/g²',
  code: `import sympy as sp
x = sp.symbols("x")
sp.diff(x**2 * sp.exp(x), x)   # x**2*exp(x) + 2*x*exp(x)`,
  reading: READ_MIT_CALCULUS,
  exercise: 'Differentiate 10 functions by hand and check each one with SymPy.',
  quiz: {
    question: 'f has a maximum at x = 2. What does the graph of f′ do there?',
    options: [
      'It crosses zero from positive to negative',
      'It has a maximum too',
      'It crosses zero from negative to positive',
    ],
    why: 'f rises before the maximum (f′ > 0) and falls after it (f′ < 0).',
  },
  sections: [
    [
      'Why rules?',
      `You will not compute limits by hand every time. A few rules cover almost every function in machine learning. Learn them like multiplication tables.`,
    ],
    [
      'The power rule',
      `= ( xⁿ )′ = n · xⁿ⁻¹
Bring the power down as a factor, then lower the power by one.
> (x³)′ = 3x²
> (x)′ = 1
> (5)′ = 0, a constant never changes
> (1/x)′ = (x⁻¹)′ = −x⁻² = −1/x²
> (√x)′ = (x^½)′ = ½·x^(−½) = 1 / (2√x)`,
    ],
    [
      'Constants and sums',
      `= ( c·f )′ = c·f′     ( f + g )′ = f′ + g′
> (4x³ − 5x + 7)′ = 4·3x² − 5 + 0 = 12x² − 5`,
    ],
    [
      'The product rule',
      `= ( f·g )′ = f′·g + f·g′
Each factor takes a turn at changing while the other one waits. Note that (f·g)′ is not f′·g′.
> (x²·eˣ)′ = 2x·eˣ + x²·eˣ`,
    ],
    [
      'The quotient rule',
      `= ( f / g )′ = ( f′·g − f·g′ ) / g²
> (x / (x + 1))′ = (1·(x + 1) − x·1) / (x + 1)² = 1 / (x + 1)²`,
    ],
    [
      'Derivatives to know by heart',
      `= ( eˣ )′ = eˣ     ( ln x )′ = 1/x
= ( sin x )′ = cos x     ( cos x )′ = −sin x
= σ′(x) = σ(x)·( 1 − σ(x) )     ( tanh x )′ = 1 − tanh² x
= ReLU′(x) = 1 if x > 0, and 0 if x < 0
The sigmoid slope is at most 0.25, at x = 0. Multiply many of those together and the gradient vanishes. That is one reason why deep networks switched to ReLU.`,
    ],
  ],
  problems: [
    () => {
      const n = randInt(2, 6),
        a = randNonZero(-5, 6);
      return textProblem(
        `Differentiate ${polyHtml([a, ...Array(n).fill(0)])}`,
        polyHtml([a * n, ...Array(n - 1).fill(0)]),
        [
          polyHtml([a * n, ...Array(n).fill(0)]),
          polyHtml([a, ...Array(n - 1).fill(0)]),
          polyHtml([a * (n - 1), ...Array(n - 1).fill(0)]),
          polyHtml([-a * n, ...Array(n - 1).fill(0)]),
        ],
        `Bring the power ${n} down: ${fmt(a)}·${n} = ${fmt(a * n)}. Then lower the power to ${n - 1}.`,
      );
    },
    () => {
      const c = [randNonZero(-4, 4), randNonZero(-5, 5), randNonZero(-6, 6), randInt(-9, 9)],
        d = polyDerivative(c);
      return textProblem(
        `Differentiate ${polyHtml(c)}`,
        polyHtml(d),
        [
          polyHtml([c[0], c[1], c[2]]),
          polyHtml([d[0], d[1], d[2] + (c[3] || 1)]),
          polyHtml([-d[0], d[1], d[2]]),
          polyHtml([d[0], c[1], d[2]]),
        ],
        'Take each term alone and add the results. The constant disappears.',
      );
    },
    () => {
      const a = randInt(2, 7);
      return textProblem(
        `Differentiate ${a}·ln x`,
        `${a}/x`,
        [`${a}·ln x`, `1/(${a}x)`, `${a}x`],
        `(ln x)′ = 1/x, and the constant ${a} stays.`,
      );
    },
    () => {
      const n = randInt(2, 5);
      return textProblem(
        `Differentiate x<sup>${n}</sup>·eˣ`,
        `${n}x${n > 2 ? `<sup>${n - 1}</sup>` : ''}·eˣ + x<sup>${n}</sup>·eˣ`,
        [
          `${n}x${n > 2 ? `<sup>${n - 1}</sup>` : ''}·eˣ`,
          `x<sup>${n}</sup>·eˣ`,
          `${n}x${n > 2 ? `<sup>${n - 1}</sup>` : ''} + eˣ`,
        ],
        'Product rule: f′·g + f·g′. The derivative of eˣ is eˣ itself.',
      );
    },
    () => {
      const p = pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.8, 0.9]);
      return numberProblem(
        `A sigmoid outputs σ(x) = ${p}. What is its derivative at that point?`,
        p * (1 - p),
        `σ′ = σ·(1 − σ) = ${p}·${fmt(1 - p)} = ${fmt(p * (1 - p))}.`,
        [1 - p, p * p, p],
      );
    },
  ],
  run(c) {
    const E = Math.exp,
      Q = shuffle([
        ['x²/2 − 2', (x) => (x * x) / 2 - 2, (x) => x],
        ['x³/6 − x', (x) => x ** 3 / 6 - x, (x) => (x * x) / 2 - 1],
        ['2·sin x', (x) => 2 * Math.sin(x), (x) => 2 * Math.cos(x)],
        ['eˣ/4', (x) => E(x) / 4, (x) => E(x) / 4],
        ['4·σ(2x) − 2', (x) => 4 * sigmoid(2 * x) - 2, (x) => 8 * sigmoid(2 * x) * (1 - sigmoid(2 * x))],
        ['3 − x²/3', (x) => 3 - (x * x) / 3, (x) => (-2 * x) / 3],
        ['x⁴/16 − x²/2', (x) => x ** 4 / 16 - (x * x) / 2, (x) => x ** 3 / 4 - x],
      ]).slice(0, 5);
    let k = 0,
      miss = 0,
      lk = 0;
    const p = createPlane(c, 4),
      m = c.stage.appendChild(createEl('div', 'mini')),
      s1 = c.stat('Matched'),
      s2 = c.stat('Mistakes');
    const mini = (f) => {
      let d = '';
      for (let i = 0; i <= 80; i++) {
        const x = -4 + i / 10;
        d += (i ? 'L' : 'M') + (10 + i * 2.25) + ' ' + clamp(60 - f(x) * 13, -40, 160).toFixed(1);
      }
      return `<svg viewBox="0 0 200 120"><path d="M10 60H190M100 6V114" stroke="var(--line)" stroke-width="1.5"/><path d="${d}" fill="none" stroke="var(--blue)" stroke-width="3.5"/></svg>`;
    };
    const nw = () => {
      const [t, f, d] = Q[k];
      lk = 0;
      p.draw(p.curve(f, 'var(--pink)') + `<text x="20" y="28">f(x) = ${t}</text>`);
      const w =
        t === 'eˣ/4'
          ? [(x) => -d(x), (x) => x, (x) => E(-x) / 4]
          : [(x) => -d(x), t === '2·sin x' ? (x) => 2 * Math.sin(x + 3) : (x) => f(x), (x) => d(x) + 2];
      m.innerHTML = '';
      shuffle([[d, 1], ...w.map((g) => [g, 0])]).forEach(([g, ok]) => {
        const b = createEl('button', '', mini(g));
        b.dataset.ok = ok || '';
        b.setAttribute('aria-label', 'Candidate graph');
        b.onclick = () => {
          if (lk) return;
          if (!ok) {
            miss++;
            s2(miss);
            b.style.background = 'var(--pink-soft)';
            return c.no(
              'Find where f is flat: the derivative must be 0 there. Then check if f rises or falls next to it.',
              'think',
            );
          }
          lk = 1;
          b.style.background = 'var(--blue-pale)';
          k++;
          s1(k + '/5');
          if (k === 5) return c.win(miss <= 1 ? 2 : 1, 'Five derivatives recognised by their shape.');
          playSound('good');
          c.say(
            t === 'eˣ/4'
              ? 'Yes. The exponential is its own derivative.'
              : 'Yes. Zero where f is flat, positive where f rises.',
          );
          c.after(1100, nw);
        };
        m.append(b);
      });
      s1(k + '/5');
      s2(miss);
    };
    c.say('The pink curve is f. Which blue graph shows its slope at every x?');
    nw();
  },
});
