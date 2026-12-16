export function pageWords(text: string) {
  return text.split(/\s+/).filter(token => /[\p{L}\p{N}]/u.test(token));
}

export function countOccurrences(text: string, phrase: string) {
  const escaped = phrase.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  if (!escaped) return 0;
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "giu");
  return text.match(pattern)?.length || 0;
}
