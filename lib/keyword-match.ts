const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// "no remote", "not a remote role", "non-remote", "without remote", and lists joined by
// or/nor: "no remote or hybrid", "neither remote nor hybrid". Commas do not extend the scope,
// so "no travel, fully remote" still counts as remote.
const NEGATION =
  /(?:^|[^a-z])(?:no|not|non|without|never|neither)(?:\s+(?:a|an|any|fully|longer))?[\s-]*(?:[a-z-]+(?:\s[a-z-]+)?\s*(?:\/|\bor\b|\bnor\b)\s*)*$/;

// "we don't allow remote", "unable to offer hybrid"
const REFUSAL =
  /(?:don['’]?t|doesn['’]?t|do not|does not|cannot|can['’]?t|won['’]?t|unable to|not able to)\s+(?:currently\s+|presently\s+)?(?:offer|allow|support|provide|permit|accommodate)\s+(?:any\s+|a\s+)?(?:fully\s+)?$/;

// "remote working isn't offered", "remote work is not available", "remote unavailable",
// "remote is off the table".
// A bare "remote, not hybrid" is not matched: there the "not" belongs to the next word.
const UNAVAILABLE =
  /^\s+(?:(?:working|work|option|options|arrangements?)\s+)?(?:(?:is|are|was|will be)\s+(?:not|never)\b|(?:isn|aren|won|can)['’]?t\b|cannot be\b|(?:is\s+|are\s+)?(?:un|not\s)available\b|not\s+(?:offered|possible|permitted|allowed|supported|applicable|on\s+offer)\b|(?:is|are)\s+(?:off\s+the\s+table|out\s+of\s+the\s+question)\b)/;

// Whole-word match: "intern" must not match "internal", nor "lead" "leadership".
// `text` must already be lower-case. With `skipNegated`, an occurrence that is negated
// ("no remote", "remote isn't offered") does not count.
export function hasWord(text: string, keyword: string, skipNegated = false): boolean {
  const re = new RegExp(`(?<![a-z0-9])${escape(keyword)}(?![a-z0-9])`, 'g');
  for (const m of text.matchAll(re)) {
    if (!skipNegated) return true;
    const before = text.slice(Math.max(0, m.index - 40), m.index);
    const after = text.slice(m.index + m[0].length, m.index + m[0].length + 40);
    if (!NEGATION.test(before) && !REFUSAL.test(before) && !UNAVAILABLE.test(after)) return true;
  }
  return false;
}
