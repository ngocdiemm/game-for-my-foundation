/* The level screen. `createLevelContext` builds the `c` object that every lesson.run(c) receives. */
const timers = {
  interval: 0,
  timeouts: [],
  clear() {
    clearInterval(this.interval);
    this.timeouts.forEach(clearTimeout);
    this.timeouts = [];
  },
};

const createLevelContext = (lesson) => {
  const stage = $('#stage');
  const ctl = $('#controls');
  const guide = lesson.chapter.featured || lesson.module.guide;
  stage.innerHTML = '';
  ctl.innerHTML = '';
  const stats = createEl('div', 'stats');
  const inputs = createEl('div', 'ctl');
  const buttons = createEl('div', 'row');
  ctl.append(stats, inputs, buttons);
  let isWon = false;

  /** Row of buttons; `onPick(key, button)` runs until the level is won. */
  const segment = (options, onPick) => {
    const group = createEl('div', 'seg');
    for (const [key, text] of options) {
      const button = createEl('button', '', text);
      button.dataset.key = key;
      button.onclick = () => {
        if (!isWon) onPick(key, button);
      };
      group.append(button);
    }
    return group;
  };

  const c = {
    /** Where the level draws. */
    stage,
    /** Column with stats, sliders and buttons. */
    ctl,

    goal: (html) => ($('#goal').innerHTML = `<b>Goal:</b> ${html}`),
    /** The guide speaks. Moods: happy, think, sad. */
    say: (text, mood = 'happy') => {
      $('#speech').textContent = text;
      $('#face').innerHTML = villager(guide, mood);
    },
    /** Like say, for a mistake. */
    no: (text, mood = 'sad') => {
      playSound('bad');
      c.say(text, mood);
    },

    /** Adds a counter and returns its setter. */
    stat: (name) => {
      const box = createEl('div', '', `<b>0</b><span>${name}</span>`);
      stats.append(box);
      return (value) => (box.firstChild.textContent = value);
    },
    /** Adds a slider and returns its setter. */
    slider: (name, min, max, step, start, onChange, format = (value) => value) => {
      const id = 'r' + inputs.children.length;
      const box = createEl(
        'div',
        'sl',
        `<label for="${id}">${name}<output>${format(start)}</output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${start}">`,
      );
      const input = box.querySelector('input');
      input.oninput = () => {
        box.querySelector('output').textContent = format(Number(input.value));
        onChange(Number(input.value));
      };
      inputs.append(box);
      return (value) => {
        input.value = value;
        input.oninput();
      };
    },
    /** Adds a choice that stays pressed. */
    seg: (name, options, selected, onChange) => {
      const box = createEl('div', '', `<b>${name}</b>`);
      const group = segment(options, (key, button) => {
        for (const other of group.children) other.setAttribute('aria-pressed', other === button);
        onChange(key);
      });
      options.forEach(([key], i) => group.children[i].setAttribute('aria-pressed', key === selected));
      box.append(group);
      inputs.append(box);
      return box;
    },
    btn: (text, onClick, isPrimary) => {
      const button = createEl('button', 'b' + (isPrimary ? ' go' : ''), text);
      button.onclick = () => {
        if (!isWon) onClick.call(button);
      };
      buttons.append(button);
      return button;
    },
    /** Shows one question; asking again replaces it. */
    ask: (question, options, onAnswer) => {
      let box = ctl.querySelector('.askb');
      if (!box) ctl.append((box = createEl('div', 'askb')));
      box.innerHTML = `<b>${question}</b>`;
      box.append(segment(options, (key) => onAnswer(key)));
    },
    /** Removes sliders, choices and the question. */
    clear: () => {
      inputs.innerHTML = '';
      ctl.querySelector('.askb')?.remove();
    },

    every: (ms, callback) => {
      clearInterval(timers.interval);
      timers.interval = setInterval(callback, ms);
    },
    stop: () => clearInterval(timers.interval),
    after: (ms, callback) => timers.timeouts.push(setTimeout(callback, ms)),

    /** Ends the level with 1 or 2 stars. The quiz question can add one more. */
    win: (stars, message, delay = 700) => {
      if (isWon) return;
      isWon = true;
      progress.award(lesson.id, stars);
      progress.save();
      playSound('win');
      c.say(message);
      c.after(delay, () => showResults(lesson, stars, message));
    },
  };
  return c;
};

const renderLevel = (lesson) => {
  const context = createLevelContext(lesson);
  context.goal(lesson.goal);
  lesson.run(context);
};
