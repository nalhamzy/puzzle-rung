// Leak test shared by the ladder builder (to pick a safe wording) and the checker (to refuse).

const lettersOnly = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
export const norm = (s) => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();

/** Removes quoted fragments that are words of the clue itself (quoting the clue is not a leak). */
function stripClueQuotes(text, clue) {
  const c = norm(clue);
  return text.replace(/[“"]([^”"]+)[”"]/g, (m, inner) => (c.includes(norm(inner)) ? ' ' : m));
}

/** True when `text` gives away `answer` (letters A–Z only). */
export function leaksAnswer(text, answer, clue = '') {
  const a = answer.toUpperCase().replace(/[^A-Z]/g, '');
  if (!a) return false;
  const t = stripClueQuotes(text, clue);
  // the answer as a word
  if (new RegExp(`(^|[^a-z])${a.toLowerCase()}([^a-z]|$)`, 'i').test(t)) return true;
  // spelled out with separators: A-B-O-U-T, A B O U T, A.B.O.U.T
  if (new RegExp(a.split('').join('[^a-z]+'), 'i').test(t)) return true;
  // run together inside other letters ("alternate" holds ALTER); long answers only
  if (a.length >= 5 && lettersOnly(t).includes(a.toLowerCase())) return true;
  // hidden in capitals: sambA BOUTiques
  if (a.length >= 3 && t.replace(/[^A-Z]/g, '').includes(a)) return true;
  return false;
}
