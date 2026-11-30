const TITLE_STOPWORDS = new Set(['the', 'a', 'of', 'no', 'wa', 'to', 'ni', 'ga', 'wo', 'and', 'season', 'tv']);

/** Lower-case title words without accents or filler words, for loose title comparison. */
export function titleWords(title: string): string[] {
  return title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/ou/g, 'o')
    .replace(/uu/g, 'u')
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !TITLE_STOPWORDS.has(w));
}

/** Whether two titles of the same episode plausibly match (shared words, either direction). */
export function episodeTitlesMatch(a: string, b: string): boolean {
  const wa = titleWords(a);
  const wb = new Set(titleWords(b));
  if (!wa.length || !wb.size) return false;
  const shared = new Set(wa.filter((w) => wb.has(w))).size;
  return shared / Math.min(new Set(wa).size, wb.size) >= 0.5;
}
