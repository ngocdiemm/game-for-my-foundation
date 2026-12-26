/* Reading page of a lesson, with practice problems at the side. */
const renderLesson = (lesson) => {
  const sections = lesson.sections.map(
    ([heading, text], i) =>
      `<section><h2><span class="doodle">${doodle(lesson.index + i)}</span>${heading}</h2>${renderLessonText(text)}</section>`,
  );
  $('#lesson').innerHTML = `
    <div class="banner">${lessonScene(lesson.chapter.featured || lesson.module.guide, lesson.index, lesson.icon)}</div>
    <article>
      <p class="kick">${chapterTitle(lesson)}, lesson ${lesson.index + 1} of ${LESSONS.length}</p>
      ${sections.join('')}
      <div class="row"><button class="b go" id="start-level">Play the level</button>
        ${lesson.index ? '<button class="b" id="previous-lesson">Previous lesson</button>' : ''}</div>
    </article>
    <aside><div class="drill"><h2>Practice</h2><p class="cap">New numbers every time. Practise until it feels easy.</p><div id="practice"></div></div></aside>`;

  $('#start-level').onclick = () => showLevel(lesson.index);
  if (lesson.index) $('#previous-lesson').onclick = () => goTo(lesson.index - 1, 'lesson');

  let right = 0;
  let total = 0;
  createQuiz($('#practice'), lesson.problems, (isRight, solution, showNext) => {
    total++;
    if (isRight) right++;
    playSound(isRight ? 'good' : 'bad');
    const next = createEl('button', 'b', 'Next problem');
    next.onclick = showNext;
    solution.append(next, createEl('p', 'cap', `${right} of ${total} right in this session.`));
  });
};
