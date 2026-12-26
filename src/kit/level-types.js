/* Ready-made levels. Each returns a `run` function for defineLesson. */

/**
 * Move sliders until your curve covers the dashed one. A round has:
 *   t: task text, x and y: axis ranges, ps: sliders [name, min, max, step, start],
 *   tg(): random target parameters, f(x, parameters), s(parameters): formula text, h: hint
 */
const matchCurveLevel = (rounds) => (c) => {
  let index = 0;
  let misses = 0;
  let round, target, values, axes;
  const showRound = c.stat('Round');
  const showFormula = c.stat('Your function');

  const draw = () => {
    axes.draw(
      axes.curve((x) => round.f(x, target), 'var(--blue)', ...round.x, 4, '9 7') +
        axes.curve((x) => round.f(x, values), 'var(--pink)'),
    );
    showRound(`${index + 1}/${rounds.length}`);
    showFormula(round.s(values));
  };

  const startRound = () => {
    round = rounds[index];
    c.stage.innerHTML = '';
    c.clear();
    c.stage.append(createEl('p', 'qt', round.t));
    target = round.tg();
    values = round.ps.map((slider) => slider[4]);
    axes = createAxes(c, round.x, round.y, round.xl || 'x', round.yl || 'y');
    round.ps.forEach(([name, min, max, step, start], i) => {
      const onChange = (value) => {
        values[i] = value;
        draw();
      };
      c.slider(name, min, max, step, start, onChange, (value) => fmt(value));
    });
    draw();
  };

  const largestGap = () => {
    const [from, to] = round.x;
    let gap = 0;
    for (let i = 0; i <= 40; i++) {
      const x = from + ((to - from) * i) / 40;
      gap = Math.max(gap, Math.abs(round.f(x, values) - round.f(x, target)));
    }
    return gap;
  };

  const check = () => {
    if (largestGap() > (round.y[1] - round.y[0]) * 0.035) {
      misses++;
      return c.no(round.h, 'think');
    }
    if (index === rounds.length - 1) {
      return c.win(
        misses <= 1 ? 2 : 1,
        'All curves matched. You can now read what each number in a formula does.',
      );
    }
    index++;
    playSound('good');
    c.say(`Matched: ${round.s(target).replace(/<[^>]+>/g, '')}. Next curve.`);
    startRound();
  };

  c.btn('Check', check, true);
  c.say('The dashed blue curve is the target. Move the sliders until your pink curve covers it.');
  startRound();
};

/** Solve `count` practice problems of a lesson. */
const drillLevel = (lessonId, count) => (c) => {
  let solved = 0;
  let misses = 0;
  const showSolved = c.stat('Solved');
  const showMisses = c.stat('Mistakes');
  const updateStats = () => {
    showSolved(`${solved}/${count}`);
    showMisses(misses);
  };

  c.say('Pencil and paper are allowed. Every problem comes with a worked solution.');
  updateStats();
  const container = c.stage.appendChild(createEl('div', 'drill'));
  createQuiz(container, lessonsById.get(lessonId).problems, (isRight, solution, showNext) => {
    if (isRight) {
      solved++;
      playSound('good');
      c.say(
        pick([
          'Right.',
          'Correct. Read the steps once more to be sure you did it for the right reason.',
          'Yes.',
        ]),
      );
    } else {
      misses++;
      c.no('Not this time. Follow the worked steps below the question.', 'think');
    }
    updateStats();
    if (solved === count) {
      const message = `${count} problems solved with ${misses} mistake${misses === 1 ? '' : 's'}.`;
      return c.win(misses <= 1 ? 2 : 1, message, 1800);
    }
    const next = createEl('button', 'b go', 'Next problem');
    next.onclick = showNext;
    solution.append(next);
  });
};
