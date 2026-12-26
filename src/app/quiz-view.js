/* Quiz at the end of a lesson: multiple choice, one question at a time. */
const QUIZ_LENGTH = 10;
const QUIZ_PRACTICE = 6; // at most this many calculation problems, the rest checks ideas

/** Stars for a share of right answers; below half there is no star. */
const quizStars = (share) => [0.5, 0.7, 0.9].filter((limit) => share >= limit).length;

const drawQuiz = (lesson) => {
  const { practice, checks } = problemPool(lesson);
  const chosen = shuffle(practice).slice(0, QUIZ_PRACTICE);
  chosen.push(...shuffle(checks).slice(0, QUIZ_LENGTH - chosen.length));
  return shuffle(chosen).map((draw) => draw());
};

const renderQuiz = (lesson) => {
  const questions = drawQuiz(lesson);
  const guide = lesson.chapter.featured || lesson.module.guide;
  let right = 0;

  const say = (text, mood) => {
    $('#quiz-face').innerHTML = villager(guide, mood);
    $('#quiz-speech').textContent = text;
  };

  const finish = () => {
    const stars = quizStars(right / questions.length);
    progress.award(lesson.id, stars);
    progress.save();
    playSound(stars ? 'win' : 'bad');
    showResults(lesson, stars, `${right} of ${questions.length} right.`);
  };

  const show = (index) => {
    $('#quiz-marks').children[index].setAttribute('aria-current', 'true');
    $('#quiz-count').textContent = `Question ${index + 1} of ${questions.length}`;
    askProblem($('#quiz-question'), questions[index], (isRight, solution) => {
      if (isRight) right++;
      playSound(isRight ? 'good' : 'bad');
      say(
        isRight ? pick(['Right!', 'Yes!', 'Well done!']) : 'Not this one. Read why, then go on.',
        isRight ? 'happy' : 'think',
      );
      const mark = $('#quiz-marks').children[index];
      mark.removeAttribute('aria-current');
      mark.className = isRight ? 'r' : 'x';
      const isLast = index === questions.length - 1;
      const next = createEl('button', 'b go', isLast ? 'See my result' : 'Next question');
      next.onclick = () => (isLast ? finish() : show(index + 1));
      solution.append(next);
      next.focus({ preventScroll: true });
      next.scrollIntoView({ block: 'nearest' });
    });
  };

  $('#quiz').innerHTML = `<article class="card">
    <div class="talk"><div id="quiz-face"></div><p id="quiz-speech" aria-live="polite"></p></div>
    <div class="marks" id="quiz-marks" aria-hidden="true">${questions.map(() => '<i></i>').join('')}</div>
    <div class="check"><p class="check-title" id="quiz-count"></p><div id="quiz-question"></div></div></article>`;
  say('Pencil and paper are allowed. 5 right gives one star, 7 two stars, 9 three stars.', 'happy');
  show(0);
};
