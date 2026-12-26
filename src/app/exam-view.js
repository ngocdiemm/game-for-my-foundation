/* Tests: 10 questions for a chapter, 20 for a whole module. Graded when the paper is handed in. */
const EXAM_PASS_SHARE = 0.8;

/** `part` is a module or a chapter. */
const examOf = (part) => {
  const isModule = MODULES.includes(part);
  const length = isModule ? 20 : 10;
  return {
    part,
    length,
    pass: length * EXAM_PASS_SHARE,
    name: isModule ? 'Module exam' : 'Chapter test',
    title: `${part.number}${isModule ? '.' : ''} ${part.title}`,
  };
};

const examCard = (part) => {
  const { length, pass, name, title } = examOf(part);
  const best = progress.examScore(part.id);
  const isPassed = best >= pass;
  const status = best
    ? `Best score: ${best}/${length}. ${isPassed ? 'Passed.' : `You need ${pass} to pass.`}`
    : `${length} multiple choice questions, ${pass} right answers to pass.`;
  return `<div class="exam-card${isPassed ? ' passed' : ''}">${villager('mochi')}
    <div><h3>${name}: ${title}</h3><p>${status}</p></div>
    <button class="b go" data-exam="${part.id}">${best ? 'Take it again' : 'Start'}</button></div>`;
};

/** As many different lessons as possible, no problem twice, in the order of the course. */
const drawExam = ({ part, length }) => {
  const pools = shuffle(lessonsOf(part)).map((lesson) => {
    const { practice, checks } = problemPool(lesson);
    return { lesson, draws: [...shuffle(practice), ...shuffle(checks)] };
  });
  const paper = [];
  for (let round = 0; paper.length < length; round++) {
    for (const { lesson, draws } of pools) {
      if (paper.length < length && draws[round]) paper.push({ lesson, ...draws[round]() });
    }
  }
  return paper.sort((a, b) => a.lesson.index - b.lesson.index);
};

const renderExam = (part) => {
  const exam = examOf(part);
  const paper = drawExam(exam).map((problem) => ({
    ...problem,
    options: shuffle([problem.a, ...problem.w]),
    chosen: null,
  }));
  let current = 0;
  let isGraded = false;
  let hasWarned = false;

  const isRight = ({ a, chosen }) => a === chosen;
  const numberClass = (problem) => {
    if (isGraded) return isRight(problem) ? 'done' : 'miss';
    return problem.chosen === null ? '' : 'done';
  };
  const optionClass = (problem, text) => {
    if (!isGraded) return problem.chosen === text ? 'chosen' : '';
    if (text === problem.a) return 'r';
    return problem.chosen === text ? 'x' : '';
  };

  const renderNumbers = () => {
    $('#exam-numbers').innerHTML = paper
      .map(
        (problem, i) =>
          `<button class="${numberClass(problem)}" data-number="${i}" aria-current="${i === current}">${i + 1}</button>`,
      )
      .join('');
  };

  const show = (index) => {
    current = index;
    const problem = paper[index];
    renderNumbers();
    $('#exam-question').innerHTML =
      `<p class="check-title">Question ${index + 1}</p><p class="big">${problem.q}</p>
      <div class="ops">${problem.options.map((text, i) => `<button class="${optionClass(problem, text)}" data-option="${i}" aria-pressed="${problem.chosen === text}">${text}</button>`).join('')}</div>`;
    if (isGraded) {
      const { index: lesson, number, label } = problem.lesson;
      $('#exam-question').append(
        createEl(
          'div',
          'sol',
          `<p><b>${isRight(problem) ? 'Right.' : 'Not quite.'}</b> ${problem.s}</p><div class="needs"><b>From lesson</b><button data-review="${lesson}">${number} ${label}</button></div>`,
        ),
      );
    }
    $('#exam-back').disabled = index === 0;
    $('#exam-next').disabled = index === paper.length - 1;
  };

  const grade = () => {
    isGraded = true;
    const score = paper.filter(isRight).length;
    const isPassed = score >= exam.pass;
    progress.recordExam(part.id, score);
    playSound(isPassed ? 'win' : 'bad');
    const missed = [...new Set(paper.filter((problem) => !isRight(problem)).map(({ lesson }) => lesson))];
    const links = missed.map(
      ({ index, number, label }) => `<button data-review="${index}">${number} ${label}</button>`,
    );
    $('#exam-result').innerHTML =
      `<h2 tabindex="-1">${score}/${paper.length}: ${isPassed ? 'passed' : 'not yet'}</h2>
      ${links.length ? `<div class="needs"><b>Review these lessons:</b>${links.join('')}</div>` : '<p>Every answer is right.</p>'}
      <p class="cap">Press a number to see its solution.</p>`;

    const last = lessonsOf(part).at(-1);
    const following = LESSONS[last.index + 1];
    const again = createEl('button', isPassed ? 'b' : 'b go', 'New test');
    again.onclick = () => showExam(part);
    $('#exam-buttons').replaceChildren(again);
    const isLastChapter = part !== last.module && following?.module !== last.module;
    if (isPassed && (following || isLastChapter)) {
      const label = isLastChapter ? 'Take the module exam' : `Go on: ${following.number} ${following.label}`;
      const next = createEl('button', 'b go', label);
      next.onclick = () => (isLastChapter ? goToExam(last.module.id) : goTo(following.index));
      $('#exam-buttons').prepend(next);
    }
    show(
      Math.max(
        0,
        paper.findIndex((problem) => !isRight(problem)),
      ),
    );
    scrollTo(0, 0);
    $('#exam-result h2').focus({ preventScroll: true });
  };

  const handIn = () => {
    const open = paper.flatMap(({ chosen }, i) => (chosen === null ? [i + 1] : []));
    if (!open.length || hasWarned) return grade();
    hasWarned = true;
    $('#exam-result').innerHTML =
      `<p><b>Still open: ${open.join(', ')}.</b> Press "Hand in" again to hand it in anyway.</p>`;
  };

  $('#exam').innerHTML = `<article class="card">
    <p class="kick">${exam.name}, ${exam.title}</p>
    <p class="cap">No time limit. Use pencil and paper. You see the solutions after you hand it in.</p>
    <div id="exam-result" role="status"></div>
    <div class="numbers" id="exam-numbers"></div>
    <div class="check" id="exam-question"></div>
    <div class="row card-nav"><button class="b" id="exam-back">Back</button><button class="b" id="exam-next">Next</button>
      <span class="row" id="exam-buttons"><button class="b go" id="hand-in">Hand in</button></span></div></article>`;

  $('#exam').onclick = ({ target }) => {
    const number = target.closest('[data-number]');
    const option = target.closest('[data-option]');
    const review = target.closest('[data-review]');
    if (number) show(Number(number.dataset.number));
    if (review) goTo(Number(review.dataset.review), 'lesson');
    if (option && !isGraded) {
      const problem = paper[current];
      problem.chosen = problem.options[option.dataset.option];
      playSound('tap');
      show(current);
      $(`#exam-question [data-option="${option.dataset.option}"]`).focus({ preventScroll: true });
    }
  };
  $('#exam-back').onclick = () => show(current - 1);
  $('#exam-next').onclick = () => show(current + 1);
  $('#hand-in').onclick = handIn;
  show(0);
};
