const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// "no remote", "not a remote role", "non-remote", "without remote"
const NEGATION = /(?:^|[^a-z])(?:no|not|non|without|never)(?:\s+(?:a|an|any|fully))?[\s-]*$/;

// Whole-word match: "intern" must not match "internal", nor "lead" "leadership".
// `text` must already be lower-case. With `skipNegated`, an occurrence directly
// preceded by a negation ("no remote") does not count.
export function hasWord(text: string, keyword: string, skipNegated = false): boolean {
  const re = new RegExp(`(?<![a-z0-9])${escape(keyword)}(?![a-z0-9])`, 'g');
  for (const m of text.matchAll(re)) {
    if (!skipNegated || !NEGATION.test(text.slice(Math.max(0, m.index - 20), m.index))) return true;
  }
  return false;
}
