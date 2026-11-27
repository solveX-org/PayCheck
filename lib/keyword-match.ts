const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// "no remote", "not a remote role", "non-remote", "without remote", and lists joined by
// or/nor: "no remote or hybrid", "neither remote nor hybrid". Commas do not extend the scope,
// so "no travel, fully remote" still counts as remote.
const NEGATION =
  /(?:^|[^a-z])(?:no|not|non|without|never|neither)(?:\s+(?:a|an|any|fully))?[\s-]*(?:[a-z-]+(?:\s[a-z-]+)?\s*(?:\/|\bor\b|\bnor\b)\s*)*$/;

// Whole-word match: "intern" must not match "internal", nor "lead" "leadership".
// `text` must already be lower-case. With `skipNegated`, an occurrence directly
// preceded by a negation ("no remote") does not count.
export function hasWord(text: string, keyword: string, skipNegated = false): boolean {
  const re = new RegExp(`(?<![a-z0-9])${escape(keyword)}(?![a-z0-9])`, 'g');
  for (const m of text.matchAll(re)) {
    if (!skipNegated || !NEGATION.test(text.slice(Math.max(0, m.index - 40), m.index))) return true;
  }
  return false;
}
