const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Whole-word match: "intern" must not match "internal", nor "lead" "leadership".
// `text` must already be lower-case.
export function hasWord(text: string, keyword: string): boolean {
  return new RegExp(`(?<![a-z0-9])${escape(keyword)}(?![a-z0-9])`).test(text);
}
