/* Screens and URL hash: #home, #<lesson id> or #exam-<module or chapter id>. */
const HOME = -1;
const EXAM_HASH = 'exam-';
let currentIndex = HOME;
let requestedView = null; // set by goTo, used once by openLesson

const switchScreen = (index, view) => {
  currentIndex = index;
  if ($('#results').open) $('#results').close();
  $('#home').hidden = view !== 'home';
  $('#play').hidden = view === 'home';
  $('#lesson').hidden = view !== 'lesson';
  $('#quiz').hidden = view !== 'quiz';
  $('#exam').hidden = view !== 'exam';
  $('#switch-view').hidden = view === 'exam';
};

const updateSoundButton = () => ($('#sound').textContent = progress.soundOn ? 'Sound off' : 'Sound on');

const showPlayScreen = (index, view) => {
  switchScreen(index, view);
  const isLesson = view === 'lesson';
  $('#play-title').textContent = `${LESSONS[index].number} ${LESSONS[index].title}`;
  $('#switch-view').textContent = isLesson ? 'Quiz' : 'Lesson';
  $('#switch-view').onclick = () => {
    playSound('tap');
    if (isLesson) showQuiz(index);
    else showLesson(index);
  };
  updateSoundButton();
  scrollTo(0, 0);
};

const showLesson = (index) => {
  showPlayScreen(index, 'lesson');
  renderLesson(LESSONS[index]);
};

const showQuiz = (index) => {
  progress.markRead(LESSONS[index].id);
  showPlayScreen(index, 'quiz');
  renderQuiz(LESSONS[index]);
};

const showExam = (part) => {
  homeTabs.showLesson(lessonsOf(part)[0]); // "Home" leads back to this part
  switchScreen(HOME, 'exam');
  $('#play-title').textContent = examOf(part).name + ': ' + part.title;
  updateSoundButton();
  renderExam(part);
  scrollTo(0, 0);
};

/** Back on the map, stay at the house the player just left. */
const showHome = () => {
  const cameFrom = currentIndex;
  if (cameFrom !== HOME) homeTabs.showLesson(LESSONS[cameFrom]);
  switchScreen(HOME, 'home');
  renderHome();
  if (cameFrom === HOME) scrollTo(0, 0);
  else $(`#village [data-lesson="${cameFrom}"]`).scrollIntoView({ block: 'center' });
};

/** A lesson opens on its text first; once read, it opens on the quiz. */
const openLesson = (index) => {
  const view = requestedView || (progress.hasRead(LESSONS[index].id) ? 'quiz' : 'lesson');
  requestedView = null;
  if (view === 'lesson') showLesson(index);
  else showQuiz(index);
};

const goTo = (index, view = null) => {
  const hash = index === HOME ? '#home' : '#' + LESSONS[index].id;
  requestedView = view;
  if (location.hash !== hash)
    location.hash = hash; // triggers handleRoute
  else if (index === HOME) showHome();
  else openLesson(index);
};

const goToExam = (partId) => (location.hash = `#${EXAM_HASH}${partId}`);

const handleRoute = () => {
  const hash = location.hash.slice(1);
  const examPart = COURSE_PARTS.find(({ id }) => hash === EXAM_HASH + id);
  if (examPart) return showExam(examPart);
  const index = LESSONS.findIndex((lesson) => lesson.id === (LEGACY_IDS[hash] || hash));
  if (index < 0) showHome();
  else if (index !== currentIndex || requestedView) openLesson(index);
};

const initRouter = () => {
  $('#back').onclick = () => goTo(HOME);
  $('#sound').onclick = () => {
    progress.toggleSound();
    updateSoundButton();
    playSound('tap');
  };
  $('#results').addEventListener('cancel', (event) => {
    event.preventDefault();
    goTo(HOME);
  });
  addEventListener('hashchange', handleRoute);
};
