/** Anatomie vyprávění (dávka D, bod 20): smí do prohlížeče, bez dat. */

/** Oddíl 5 (nástroje): řádky odstavců s nástrojem v upraveném markdownu → pořadí nástroje. */
export function toolLines(md: string): Map<number, number> {
  const lines = md.split('\n');
  const out = new Map<number, number>();
  const start = lines.findIndex((l) => /^##\s+5\.\s/.test(l));
  if (start < 0) return out;
  let k = 0;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^##\s/.test(lines[i])) break;
    if (/^\*\*.+?\*\*/.test(lines[i].trim()) && (i === start + 1 || !lines[i - 1].trim())) out.set(i + 1, k++);
  }
  return out;
}

