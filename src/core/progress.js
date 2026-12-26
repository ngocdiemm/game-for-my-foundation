/* Saved progress. The key and the short field names must stay as they are: players
   already have stars and backup codes in this format. */
const STORAGE_KEY = 'tiem-banh-may-1';
const BACKUP_PREFIX = 'MOCHI1.';
const MAX_STARS = 3;

/* Lesson ids used by the first version of the game. */
const LEGACY_IDS = {
  luat: 'triage',
  'tim-duong': 'dijkstra',
  'duong-thang': 'regression',
  'xuong-doc': 'descent',
  'hang-xom': 'knn',
  'gom-nhom': 'k-means',
  'no-ron': 'neuron',
  'mang-sau': 'network',
  'bo-loc': 'cnn',
  'chu-y': 'attention',
};

const progress = {
  /* s: stars per lesson, l: lessons read, k: checklist items, snd: sound on,
     p: solved problem numbers per lesson, e: best score per chapter test or module exam,
     c: open card per lesson */
  data: { s: {}, l: {}, k: {}, p: {}, e: {}, c: {}, snd: 1 },

  load() {
    try {
      Object.assign(this.data, JSON.parse(localStorage.getItem(STORAGE_KEY)) || {});
    } catch (error) {
      /* storage blocked or damaged: start fresh */
    }
    for (const field of ['s', 'l', 'k', 'p', 'e', 'c']) this.data[field] ||= {};
    for (const [oldId, id] of Object.entries(LEGACY_IDS)) {
      if (!this.data.s[oldId]) continue;
      this.award(id, this.data.s[oldId]);
      delete this.data.s[oldId];
    }
  },
  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (error) {
      /* private mode: the game still works, stars just do not persist */
    }
  },

  stars(id) {
    return this.data.s[id] || 0;
  },
  /** Stars only ever go up. */
  award(id, stars) {
    this.data.s[id] = Math.max(this.stars(id), stars);
  },

  hasRead(id) {
    return Boolean(this.data.l[id]);
  },
  markRead(id) {
    this.data.l[id] = 1;
    this.save();
  },

  isSolved(id, number) {
    return Boolean(this.data.p[id]?.includes(number));
  },
  markSolved(id, number) {
    if (this.isSolved(id, number)) return;
    this.data.p[id] = [...(this.data.p[id] || []), number];
    this.save();
  },

  /** The card where the player stopped reading. */
  step(id) {
    return this.data.c[id] || 0;
  },
  setStep(id, step) {
    this.data.c[id] = step;
    this.save();
  },

  examScore(partId) {
    return this.data.e[partId] || 0;
  },
  recordExam(partId, score) {
    this.data.e[partId] = Math.max(this.examScore(partId), score);
    this.save();
  },

  isChecked(item) {
    return Boolean(this.data.k[item]);
  },
  setChecked(item, checked) {
    this.data.k[item] = checked ? 1 : 0;
    this.save();
  },

  get soundOn() {
    return Boolean(this.data.snd);
  },
  toggleSound() {
    this.data.snd = this.soundOn ? 0 : 1;
    this.save();
  },

  reset() {
    this.data.s = {};
    this.data.l = {};
    this.data.p = {};
    this.data.e = {};
    this.data.c = {};
    this.save();
  },

  toBackupCode() {
    return BACKUP_PREFIX + btoa(JSON.stringify(this.data));
  },
  /** Merge a backup code, so no star is ever lost. Returns false if the code is damaged. */
  restore(code) {
    let saved;
    try {
      saved = JSON.parse(atob(code.trim().replace(BACKUP_PREFIX, '').replace(/\s/g, '')));
    } catch (error) {
      return false;
    }
    if (!saved || typeof saved !== 'object' || !saved.s) return false;
    for (const { id, problems } of LESSONS) {
      const stars = clamp(Math.floor(Number(saved.s[id]) || 0), 0, MAX_STARS);
      if (stars) this.award(id, stars);
      if (saved.l?.[id]) this.data.l[id] = 1;
      problems.forEach((_, i) => {
        if (Array.isArray(saved.p?.[id]) && saved.p[id].includes(i + 1)) this.markSolved(id, i + 1);
      });
    }
    for (const part of COURSE_PARTS) {
      const score = clamp(Math.floor(Number(saved.e?.[part.id]) || 0), 0, examOf(part).length);
      if (score) this.recordExam(part.id, score);
    }
    for (const { id } of RESEARCH_PATH) if (saved.k?.[id]) this.data.k[id] = 1;
    this.save();
    return true;
  },
};
