/* Reading page of a lesson: one small card at a time.
   Steps: 0 is the overview, then the cards, then the problem set. */
const prerequisitesHtml = ({ needs }) => {
  if (!needs.length) return '<p class="needs"><b>Before this lesson:</b> nothing. You can start here.</p>';
  const links = needs.map((lesson) => {
    const isDone = progress.stars(lesson.id) > 0;
    return `<button class="${isDone ? 'done' : ''}" data-needs="${lesson.index}">${isDone ? '✓ ' : ''}${lesson.number} ${lesson.label}</button>`;
  });
  return `<div class="needs"><b>Before this lesson:</b>${links.join('')}</div>`;
};

/** Long sections become several cards; the check question sits on the last one. */
const lessonCards = ({ sections }) =>
  sections.flatMap(([heading, text, check, figure], section) => {
    const parts = splitIntoCards(text);
    return parts.map((part, i) => ({
      section,
      heading: parts.length > 1 ? `${heading} <small>${i + 1}/${parts.length}</small>` : heading,
      text: part,
      figure: i === 0 ? figure : '',
      check: i === parts.length - 1 ? check : null,
    }));
  });

const overviewHtml = (lesson, cards) => {
  const topics = lesson.sections.map(([heading], i) => {
    const step = cards.findIndex(({ section }) => section === i) + 1;
    return `<li><button data-step="${step}">${heading}</button></li>`;
  });
  return `<div class="banner">${lessonScene(lesson.chapter.featured || lesson.module.guide, lesson.index, lesson.icon)}</div>
    <p class="kick">Lesson ${lesson.number}, ${lesson.chapter.title}</p>
    ${prerequisitesHtml(lesson)}
    <h2 tabindex="-1">In this lesson</h2><ol class="topics">${topics.join('')}</ol>`;
};

const renderCard = (container, lesson, card) => {
  container.innerHTML = `<h2 tabindex="-1"><span class="doodle">${doodle(lesson.index + card.section)}</span><span>${card.heading}</span></h2>
    <div class="card-body${card.figure ? ' with-figure' : ''}"><div class="card-text">${renderLessonText(card.text)}</div>${card.figure || ''}</div>`;
  if (!card.check) return;
  const box = container.appendChild(
    createEl('div', 'check', '<p class="check-title">Check yourself</p><div></div>'),
  );
  askProblem(box.lastChild, card.check, (isRight) => playSound(isRight ? 'good' : 'bad'));
};

/** Problems keep their number and place; only the values change when you try again. */
const renderProblemSet = (container, lesson) => {
  const { id, number, problems } = lesson;
  container.innerHTML = `<h2 tabindex="-1">Problem set ${number}</h2>
    <p class="cap">From easy to hard. Solve them in order, with pencil and paper.</p>
    <div class="numbers" id="problem-numbers"></div><div class="check" id="practice"></div>`;
  const firstOpen = problems.findIndex((_, i) => !progress.isSolved(id, i + 1));
  let current = Math.max(0, firstOpen);

  const renderNumbers = () => {
    $('#problem-numbers').innerHTML = problems
      .map((_, i) => {
        const isSolved = progress.isSolved(id, i + 1);
        return `<button class="${isSolved ? 'done' : ''}" data-problem="${i}" aria-current="${i === current}" aria-label="Problem ${number}.${i + 1}${isSolved ? ', solved' : ''}">${i + 1}${isSolved ? ' ✓' : ''}</button>`;
      })
      .join('');
  };

  const show = (index) => {
    current = index;
    renderNumbers();
    $('#practice').innerHTML = `<p class="check-title">Problem ${number}.${index + 1}</p><div></div>`;
    askProblem($('#practice').lastChild, problems[index](), (isRight, solution) => {
      playSound(isRight ? 'good' : 'bad');
      if (isRight) progress.markSolved(id, index + 1);
      renderNumbers();
      const row = solution.appendChild(createEl('div', 'row'));
      const again = createEl('button', isRight ? 'b' : 'b go', 'Again with new numbers');
      again.onclick = () => show(index);
      row.append(again);
      if (index === problems.length - 1) return;
      const next = createEl('button', isRight ? 'b go' : 'b', `Problem ${number}.${index + 2}`);
      next.onclick = () => show(index + 1);
      row.append(next);
    });
  };

  $('#problem-numbers').onclick = (event) => {
    const button = event.target.closest('[data-problem]');
    if (button) show(Number(button.dataset.problem));
  };
  show(current);
};

const renderLesson = (lesson) => {
  const cards = lessonCards(lesson);
  const lastStep = cards.length + 1;

  const showStep = (step, shouldFocus = true) => {
    progress.setStep(lesson.id, step === lastStep ? 0 : step);
    $('#lesson').innerHTML = `<article class="card">
      <div class="steps"><div class="meter"><i style="width:${(step / lastStep) * 100}%"></i></div><span class="meter-text">${step} of ${lastStep}</span></div>
      <div id="step"></div>
      <div class="row card-nav"><button class="b" id="step-back">${step ? 'Back' : 'Previous lesson'}</button>
        <button class="b go" id="step-next">${step === 0 ? 'Start' : step === lastStep ? 'Take the quiz' : 'Next'}</button></div></article>`;
    if (step === 0) $('#step').innerHTML = overviewHtml(lesson, cards);
    else if (step === lastStep) renderProblemSet($('#step'), lesson);
    else renderCard($('#step'), lesson, cards[step - 1]);

    $('#step-back').hidden = !step && !lesson.index;
    $('#step-back').onclick = () => (step ? showStep(step - 1) : goTo(lesson.index - 1, 'lesson'));
    $('#step-next').onclick = () => (step === lastStep ? showQuiz(lesson.index) : showStep(step + 1));
    scrollTo(0, 0);
    if (shouldFocus) $('#step h2').focus({ preventScroll: true });
  };

  $('#lesson').onclick = (event) => {
    const topic = event.target.closest('[data-step]');
    const needed = event.target.closest('[data-needs]');
    if (topic) showStep(Number(topic.dataset.step));
    if (needed) goTo(Number(needed.dataset.needs), 'lesson');
  };
  showStep(clamp(progress.step(lesson.id), 0, cards.length), false);
};
