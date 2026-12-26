/* Dialog after a quiz: score, the idea of the lesson, and where to go next. */
const showResults = (lesson, stars, message) => {
  const dialog = $('#results');
  const following = LESSONS[lesson.index + 1];
  const isLastOfChapter = following?.chapter !== lesson.chapter;
  const title = stars ? `Lesson ${lesson.number} complete` : 'Almost there';
  const nextLabel = isLastOfChapter
    ? 'Take the chapter test'
    : `Next: ${following.number} ${following.label}`;
  dialog.innerHTML = `
    <div class="results-top">
      <div class="results-party">${villager(lesson.chapter.featured || lesson.module.guide)}${villager('mochi')}${mushroomHouse(lesson.index, lesson.icon)}</div>
      <h2 id="results-title" tabindex="-1">${title}</h2><div id="results-stars">${starRow(stars, 36)}</div></div>
    <div class="results-body"><p><b>${message}</b>${stars ? '' : ' You need 5 right answers for the first star. Read the cards again, then try new questions.'}</p>
      <h3>The idea</h3><p>${renderAccents(lesson.idea)}</p><p><b>In medicine:</b> ${lesson.medical}</p>
      <details><summary>Formula, code, paper, exercise</summary><div class="more">${lessonExtras(lesson)}</div></details>
      <div class="row"><button class="b go" id="results-next">${stars ? nextLabel : 'Read the lesson again'}</button>
        <button class="b" id="results-again">New questions</button><button class="b" id="results-home">Home</button></div></div>`;

  $('#results-next').onclick = () => {
    if (!stars) showLesson(lesson.index);
    else if (isLastOfChapter) goToExam(lesson.chapter.id);
    else goTo(following.index);
  };
  $('#results-again').onclick = () => showQuiz(lesson.index);
  $('#results-home').onclick = () => goTo(HOME);
  dialog.showModal();
  dialog.scrollTop = 0;
  $('#results-title').focus({ preventScroll: true });
};
