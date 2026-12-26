/* Home page: the open module or the notebook. The tabs are in home-tabs.js. */
const countDone = (lessons) => lessons.filter((lesson) => progress.stars(lesson.id)).length;
const nextLessonIndex = () => LESSONS.findIndex((lesson) => !progress.stars(lesson.id));
const lessonsOf = (part) => LESSONS.filter((lesson) => lesson.module === part || lesson.chapter === part);

const progressBar = (lessons) => {
  const done = countDone(lessons);
  return `<div class="meter"><i style="width:${(done / lessons.length) * 100}%"></i></div><span class="meter-text">${done} of ${lessons.length} lessons done</span>`;
};

const houseButton = (lesson) => {
  const stars = progress.stars(lesson.id);
  const isNext = lesson.index === nextLessonIndex();
  return `<button class="home-lesson${isNext ? ' now' : ''}" data-lesson="${lesson.index}" aria-label="Lesson ${lesson.number}: ${lesson.title}, ${stars} of 3 stars">
    ${mushroomHouse(lesson.index, lesson.icon)}
    <span class="home-lesson-name">${lesson.number} ${lesson.label}</span><span class="stars">${starRow(stars)}</span></button>`;
};

const chapterHtml = (chapter) => {
  const lessons = lessonsOf(chapter);
  const houses = `<div class="houses">${lessons.map(houseButton).join('')}</div>`;
  return `<section class="chapter chapter-${chapter.id}${chapter.featured ? ' featured' : ''}">
    ${chapter.featured ? featuredScene(chapter.featured) : ''}
    <div class="chapter-body"><h3>Chapter ${chapter.roman}. ${chapter.title}</h3><p>${chapter.blurb}</p>${houses}${examCard(chapter)}</div></section>`;
};

const moduleHtml = (module) => {
  const chapter = homeTabs.openChapter(module);
  return `<section class="module"><div class="in">
    <header class="module-head">
      <div class="module-guide bob">${villager(module.guide)}</div>
      <div class="module-title"><h2>${module.number}. ${module.title}</h2><p class="bubble">${module.greeting}</p>${progressBar(lessonsOf(module))}</div>
      <div class="module-scene">${moduleScene(MODULES.indexOf(module))}</div>
    </header>
    ${chapterTabsHtml(module)}
    <div id="chapter-panel" role="tabpanel" aria-labelledby="tab-chapter-${chapter.id}">${chapterHtml(chapter)}</div>
    ${examCard(module)}
  </div></section>`;
};

/** Formula, code, reading and exercise: used in the notebook and after a quiz. */
const lessonExtras = (lesson) => `<p class="f">${renderAccents(lesson.formula)}</p><pre>${lesson.code}</pre>
  <p><b>Read:</b> <a href="${lesson.reading[1]}">${lesson.reading[0]}</a></p><p><b>Exercise:</b> ${lesson.exercise}</p>`;

const notebookCard = (lesson) => {
  const name = `${lesson.number} ${lesson.title}`;
  if (!progress.stars(lesson.id)) {
    return `<button class="lock" data-lesson="${lesson.index}">${name}<span>Learn</span></button>`;
  }
  return `<details><summary>${name}</summary><p>${renderAccents(lesson.idea)}</p><p><b>In medicine:</b> ${lesson.medical}</p>
    <div class="more">${lessonExtras(lesson)}</div><button class="b" data-lesson="${lesson.index}" data-view="lesson">Read the lesson again</button></details>`;
};

const RESET_LABEL = 'Reset progress';

/** The tab bar and the panel of the open tab. */
const renderHomeTabs = () => {
  const module = MODULES.find(({ id }) => id === homeTabs.active);
  $('#module-tabs').innerHTML = moduleTabsHtml();
  $('#village').hidden = !module;
  $('#book').hidden = Boolean(module);
  if (!module) return;
  $('#village').innerHTML = moduleHtml(module);
  $('#village').setAttribute('aria-labelledby', `tab-module-${module.id}`);
};

const renderHome = () => {
  const next = nextLessonIndex();
  const done = countDone(LESSONS);
  const stars = LESSONS.reduce((sum, lesson) => sum + progress.stars(lesson.id), 0);
  $('#continue').textContent =
    next < 0
      ? 'Play again from the start'
      : `${done ? 'Continue' : 'Start'}: ${LESSONS[next].number} ${LESSONS[next].title}`;
  if (!homeTabs.active) homeTabs.showLesson(LESSONS[Math.max(0, next)]);
  renderHomeTabs();
  $('#notebook').innerHTML = MODULES.map(
    (module) =>
      `<h3>${module.number}. ${module.title}</h3><div class="cards">${lessonsOf(module).map(notebookCard).join('')}</div>`,
  ).join('');
  for (const { id } of RESEARCH_PATH) $(`#path-${id}`).checked = progress.isChecked(id);
  $('#total').textContent =
    `${stars}/${LESSONS.length * MAX_STARS} stars. Progress is saved in this browser.`;
  $('#reset').hidden = !done;
  $('#reset').textContent = RESET_LABEL;
};

/** Everything on the home page that is built or wired up only once. */
const initHome = () => {
  $('#hero-scene').innerHTML = heroScene();
  $('#lesson-count').textContent = LESSONS.length;
  $('#study-guide').innerHTML = villager('dreamer');
  $('#notebook-guide').innerHTML = villager('painter');
  $('#path-guide').innerHTML = villager('mochi');
  $('#symbols').innerHTML = SYMBOLS.map(
    ([symbol, meaning]) => `<div><b>${symbol}</b><span>${meaning}</span></div>`,
  ).join('');
  $('#path').innerHTML = RESEARCH_PATH.map(
    ({ id, text }) => `<label><input type="checkbox" id="path-${id}"><span>${text}</span></label>`,
  ).join('');

  $('#path').onchange = (event) => {
    progress.setChecked(event.target.id.replace('path-', ''), event.target.checked);
    playSound('tap');
  };
  $('#continue').onclick = () => {
    playSound('tap');
    goTo(Math.max(0, nextLessonIndex()));
  };
  $('#home').addEventListener('click', (event) => {
    const lessonButton = event.target.closest('[data-lesson]');
    const examButton = event.target.closest('[data-exam]');
    const tab = event.target.closest('[role="tab"]');
    if (lessonButton) {
      playSound('tap');
      goTo(Number(lessonButton.dataset.lesson), lessonButton.dataset.view);
    }
    if (examButton) {
      playSound('tap');
      goToExam(examButton.dataset.exam);
    }
    if (tab) {
      playSound('tap');
      selectTab(tab.dataset.tabGroup, tab.dataset.tab);
    }
  });
  $('#home').addEventListener('keydown', handleTabKeys);
  $('#reset').onclick = () => {
    if ($('#reset').textContent === RESET_LABEL) {
      $('#reset').textContent = 'Press again to erase all stars';
      return;
    }
    progress.reset();
    renderHome();
  };
};
