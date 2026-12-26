/* Practice problems: { q: question, a: answer, w: wrong answers, s: worked solution }. */

/** "3 + −2" reads better as "3 − 2". */
const tidySigns = (text) => text.replace(/\+ −(?=\d)/g, '− ').replace(/− −(?=\d)/g, '+ ');

/** Problem with text answers. */
const textProblem = (question, answer, wrong, solution) => ({
  q: tidySigns(question),
  a: String(answer),
  w: [...new Set(wrong.map(String))].filter((option) => option !== String(answer)).slice(0, 3),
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

/**
 * Endless multiple-choice quiz inside `container`, used by the lesson page and by drill levels.
 * `onAnswer(isRight, solutionElement, showNext)` runs after each answer and decides how to go on.
 */
const createQuiz = (container, generators, onAnswer) => {
  const queue = shuffle(generators);
  let asked = 0;

  const showNext = () => {
    const problem = queue[asked++ % queue.length]();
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
        onAnswer(isRight, solution, showNext);
      };
      options.append(button);
    }
  };
  showNext();
};
