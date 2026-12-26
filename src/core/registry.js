/* Every lesson file calls defineLesson once. The order of lessons is set in modules/curriculum.js. */
const lessonsById = new Map();

/**
 * @param {object} lesson
 * @param {string} lesson.id        used in the URL hash and in saved progress, never change it
 * @param {string} lesson.label     short name for the village map
 * @param {string} lesson.title     full name
 * @param {string} lesson.icon      SVG strokes in a 40 x 36 box
 * @param {string} lesson.idea      the key idea, shown after the quiz
 * @param {string} lesson.medical   where it matters in medicine
 * @param {string} lesson.formula
 * @param {string} lesson.code      Python
 * @param {[string, string]} lesson.reading  title and URL
 * @param {string} lesson.exercise
 * @param {{question: string, options: string[], why: string}} lesson.quiz  options[0] is the right one
 * @param {[string, string, object, string?][]} lesson.sections  heading, text (syntax in kit/markup.js),
 *   check question made with textProblem, and an optional picture from kit/figures.js
 * @param {(() => object)[]} lesson.problems    practice problem generators, see kit/problems.js
 */
const defineLesson = (lesson) => {
  if (lessonsById.has(lesson.id)) throw new Error(`Lesson "${lesson.id}" is defined twice`);
  lessonsById.set(lesson.id, lesson);
};
