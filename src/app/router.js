/* Screens and URL hash: #home, or #<lesson id>. */
const HOME = -1;
let currentIndex = HOME;
let requestedView = null; // set by goTo, used once by openLesson

const switchScreen = (index, view) => {
  timers.clear();
  currentIndex = index;
  if ($('#results').open) $('#results').close();
  $('#home').hidden = view !== 'home';
  $('#play').hidden = view === 'home';
  $('#lesson').hidden = view !== 'lesson';
  $('#level').hidden = view !== 'level';
};

const updateSoundButton = () => ($('#sound').textContent = progress.soundOn ? 'Sound off' : 'Sound on');

const showPlayScreen = (index, view) => {
  switchScreen(index, view);
  const isLesson = view === 'lesson';
  $('#play-title').textContent = `${index + 1}. ${LESSONS[index].title}`;
  $('#switch-view').textContent = isLesson ? 'Play' : 'Lesson';
  $('#switch-view').onclick = () => {
    playSound('tap');
    if (isLesson) showLevel(index);
    else showLesson(index);
  };
  updateSoundButton();
  scrollTo(0, 0);
};

const showLesson = (index) => {
  showPlayScreen(index, 'lesson');
  renderLesson(LESSONS[index]);
};

const showLevel = (index) => {
  progress.markRead(LESSONS[index].id);
  showPlayScreen(index, 'level');
  renderLevel(LESSONS[index]);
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

/** A lesson opens on its text first; once read, it opens on the level. */
const openLesson = (index) => {
  const view = requestedView || (progress.hasRead(LESSONS[index].id) ? 'level' : 'lesson');
  requestedView = null;
  if (view === 'lesson') showLesson(index);
  else showLevel(index);
};

const goTo = (index, view = null) => {
  const hash = index === HOME ? '#home' : '#' + LESSONS[index].id;
  requestedView = view;
  if (location.hash !== hash)
    location.hash = hash; // triggers handleRoute
  else if (index === HOME) showHome();
  else openLesson(index);
};

const handleRoute = () => {
  const hash = location.hash.slice(1);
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
