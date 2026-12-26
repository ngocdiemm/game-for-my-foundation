/* Tabs of the home page: one per module and one for the notebook.
   A module with several chapters has a second row of tabs. */
const NOTEBOOK_TAB = 'notebook';
const homeTabs = {
  active: null, // module id or NOTEBOOK_TAB
  chapters: {}, // module id -> open chapter id

  /** Open the tabs that contain a lesson. */
  showLesson(lesson) {
    this.active = lesson.module.id;
    this.chapters[lesson.module.id] = lesson.chapter.id;
  },
  openChapter(module) {
    return module.chapters.find(({ id }) => id === this.chapters[module.id]) || module.chapters[0];
  },
};

const tabHtml = ({ group, id, isActive, panel, content }) =>
  `<button role="tab" id="tab-${group}-${id}" data-tab-group="${group}" data-tab="${id}" aria-selected="${isActive}" aria-controls="${panel}" tabindex="${isActive ? 0 : -1}">${content}</button>`;

const tabLabel = (title, lessons) =>
  `<b>${title}</b><span class="tab-count">${countDone(lessons)}/${lessons.length} done</span>`;

const moduleTabsHtml = () => {
  const modules = MODULES.map((module) =>
    tabHtml({
      group: 'module',
      id: module.id,
      isActive: homeTabs.active === module.id,
      panel: 'village',
      content: `${villager(module.guide)}<span>${tabLabel(`${module.number}. ${module.title}`, lessonsOf(module))}</span>`,
    }),
  );
  const notebook = tabHtml({
    group: 'module',
    id: NOTEBOOK_TAB,
    isActive: homeTabs.active === NOTEBOOK_TAB,
    panel: 'book',
    content: `${villager('painter')}<span><b>Notebook</b><span class="tab-count">Study guide, symbols</span></span>`,
  });
  return modules.join('') + notebook;
};

const chapterTabsHtml = (module) => {
  const open = homeTabs.openChapter(module);
  const tabs = module.chapters.map((chapter) =>
    tabHtml({
      group: 'chapter',
      id: chapter.id,
      isActive: chapter === open,
      panel: 'chapter-panel',
      content: `<span class="tab-count">Chapter ${chapter.roman}</span>${tabLabel(chapter.title, lessonsOf(chapter))}`,
    }),
  );
  return `<div class="chapter-tabs" role="tablist" aria-label="Chapters">${tabs.join('')}</div>`;
};

const selectTab = (group, id) => {
  if (group === 'module') homeTabs.active = id;
  else homeTabs.chapters[homeTabs.active] = id;
  renderHomeTabs();
  // The tab bar sticks to the top: start the new panel at its beginning.
  const panelTop = $('.hero').offsetHeight;
  if (scrollY > panelTop) scrollTo(0, panelTop);
  $(`#tab-${group}-${id}`).focus({ preventScroll: true });
};

/** Arrow keys, Home and End move between the tabs of one row. */
const handleTabKeys = (event) => {
  const tab = event.target.closest('[role="tab"]');
  if (!tab) return;
  const tabs = [...tab.parentElement.children];
  const index = tabs.indexOf(tab);
  const target = {
    ArrowRight: (index + 1) % tabs.length,
    ArrowLeft: (index - 1 + tabs.length) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  }[event.key];
  if (target === undefined) return;
  event.preventDefault();
  selectTab(tab.dataset.tabGroup, tabs[target].dataset.tab);
};
