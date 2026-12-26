/* Practice problems: { q: question, a: answer, w: wrong answers, s: worked solution }. */

/** "3 + −2" reads better as "3 − 2". */
const tidySigns = (text) =>
  renderAccents(text)
    .replace(/\+ −(?=\d)/g, '− ')
    .replace(/− −(?=\d)/g, '+ ');

/** Problem with text answers. */
const textProblem = (question, answer, wrong, solution) => ({
  q: tidySigns(question),
  a: renderAccents(String(answer)),
  w: [...new Set(wrong.map(String))]
    .filter((option) => option !== String(answer))
    .slice(0, 3)
    .map(renderAccents),
  s: tidySigns(solution),
});

/** Problem with a number as answer. Give typical wrong answers; the rest is filled in. */
const numberProblem = (question, value, solution, wrong = [], digits = 2, unit = '') => {
  const show = (v) => fmt(v, digits) + unit;
  const step = Number.isInteger(value) ? 1 : Math.max(Math.abs(value) * 0.15, 10 ** -digits * 2);
  const fillers = [
    value + step,
    value - step,
    value + 2 * step,
    -value,
    value * 2,
    value + 3 * step,
    value + 4 * step,
  ];
  return textProblem(
    question,
    show(value),
    [...wrong.filter(Number.isFinite), ...fillers].map(show),
    solution,
  );
};

/** Fixed question about one card of a lesson. Matrices and powers may use the lesson syntax. */
const checkQuestion = (question, answer, wrong, why) =>
  textProblem(renderInline(question), renderInline(answer), wrong.map(renderInline), renderInline(why));

/** Shows one problem in `container`. `onAnswer(isRight, solutionElement)` runs after the answer. */
const askProblem = (container, problem, onAnswer) => {
  let answered = false;
  container.innerHTML = `<p class="big">${problem.q}</p><div class="ops"></div><div class="sol"></div>`;
  const options = container.querySelector('.ops');
  const solution = container.querySelector('.sol');

  for (const text of shuffle([problem.a, ...problem.w])) {
    const isRight = text === problem.a;
    const button = createEl('button', '', text);
    if (isRight) button.dataset.ok = 1;
    button.onclick = () => {
      if (answered) return;
      answered = true;
      options.querySelector('[data-ok]').classList.add('r');
      if (!isRight) button.classList.add('x');
      solution.innerHTML = `<p><b>${isRight ? 'Right.' : 'Not quite.'}</b> ${problem.s}</p>`;
      onAnswer(isRight, solution);
    };
    options.append(button);
  }
};

/** Every question of a lesson as a generator: practice problems, then checks, then the closing question. */
const problemPool = ({ problems, sections, quiz }) => {
  const [right, ...wrong] = quiz.options;
  const fixed = sections.map(([, , check]) => check);
  fixed.push(textProblem(quiz.question, right, wrong, quiz.why));
  return { practice: problems, checks: fixed.map((question) => () => question) };
};
