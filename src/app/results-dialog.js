/* Dialog after a finished level: summary and one question for an extra star. */
const showResults = (lesson, stars, message) => {
  const dialog = $('#results');
  const isLast = lesson.index === LESSONS.length - 1;
  const { question, options, why } = lesson.quiz;
  dialog.innerHTML = `
    <div class="results-top">
      <div class="results-party">${villager(lesson.chapter.featured || lesson.module.guide)}${villager('mochi')}${mushroomHouse(lesson.index, lesson.icon)}</div>
      <h2 id="results-title" tabindex="-1">Level complete</h2><div id="results-stars">${starRow(stars, 36)}</div></div>
    <div class="results-body"><p><b>${message}</b></p>
      <h3>The idea</h3><p>${lesson.idea}</p><p><b>In medicine:</b> ${lesson.medical}</p>
      <details><summary>Formula, code, paper, exercise</summary><div class="more">${lessonExtras(lesson)}</div></details>
      <h3>Question for one more star</h3><p>${question}</p><div class="opt"></div><p id="quiz-why" aria-live="polite"></p>
      <div class="row"><button class="b go" id="results-next">${isLast ? 'Home' : 'Next lesson'}</button>
        <button class="b" id="results-again">Play again</button>${isLast ? '' : '<button class="b" id="results-home">Home</button>'}</div></div>`;

  const list = dialog.querySelector('.opt');
  const [rightOption] = options;
  for (const text of shuffle(options)) {
    const isRight = text === rightOption;
    const button = createEl('button', '', text);
    if (isRight) button.dataset.ok = 1;
    button.onclick = () => {
      for (const other of list.children) other.disabled = true;
      list.querySelector('[data-ok]').classList.add('r');
      if (!isRight) button.classList.add('x');
      playSound(isRight ? 'good' : 'bad');
      if (isRight) {
        progress.award(lesson.id, stars + 1);
        progress.save();
        $('#results-stars').innerHTML = starRow(stars + 1, 36);
      }
      $('#quiz-why').textContent = (isRight ? 'Correct. ' : 'Not quite. ') + why;
    };
    list.append(button);
  }

  $('#results-next').onclick = () => goTo(isLast ? HOME : lesson.index + 1);
  $('#results-again').onclick = () => showLevel(lesson.index);
  if (!isLast) $('#results-home').onclick = () => goTo(HOME);
  dialog.showModal();
  dialog.scrollTop = 0;
  $('#results-title').focus({ preventScroll: true });
};
