// Keyword search over 40-line chunks, ranked with BM25.
const SIZE = 40;
const STEP = 30;
const words = (s) => (s.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().match(/[\p{L}\p{M}\p{N}]{2,}/gu) ?? []);
const link = (f, a, b) => `https://github.com/${f.repo}/blob/${f.sha}/${encodeURI(f.path)}#L${a}-L${b}`;

export function createSearch(files) {
  const chunks = [];
  for (const file of files) {
    const lines = file.text.split('\n');
    for (let i = 0; i < lines.length; i += STEP) {
      const part = lines.slice(i, i + SIZE);
      const terms = words(`${file.path} ${part.join('\n')}`);
      const count = new Map();
      for (const t of terms) count.set(t, (count.get(t) ?? 0) + 1);
      chunks.push({ file, start: i + 1, end: i + part.length, text: part.join('\n'), count, length: terms.length });
      if (i + SIZE >= lines.length) break;
    }
  }
  const average = chunks.reduce((n, c) => n + c.length, 0) / (chunks.length || 1);

  return function search(query, limit = 4) {
    const terms = [...new Set(words(query))];
    const idf = terms.map((t) => {
      const n = chunks.filter((c) => c.count.has(t)).length;
      return Math.log(1 + (chunks.length - n + 0.5) / (n + 0.5));
    });
    return chunks
      .map((c) => ({
        c,
        score: terms.reduce((sum, t, i) => {
          const f = c.count.get(t) ?? 0;
          return sum + (idf[i] * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * c.length) / average));
        }, 0),
      }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(({ c }) => ({
        repo: c.file.repo,
        path: c.file.path,
        url: link(c.file, c.start, c.end),
        text: c.text.slice(0, 1200),
      }));
  };
}
