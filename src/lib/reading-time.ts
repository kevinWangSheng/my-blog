/**
 * Estimate reading time in whole minutes (minimum 1).
 * Strips <figure>...</figure>, <style>...</style>, and fenced code blocks first,
 * then counts CJK characters (~450 chars/min) and English words (~220 words/min).
 */
export function estimateReadingTime(body?: string): number {
  if (!body) return 1;

  const cleaned = body
    .replace(/<figure\b[\s\S]*?<\/figure>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/<[^>]+>/g, ' ');

  const cjkMatches = cleaned.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g);
  const cjkCount = cjkMatches ? cjkMatches.length : 0;

  const nonCjk = cleaned.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ');
  const wordMatches = nonCjk.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g);
  const wordCount = wordMatches ? wordMatches.length : 0;

  const minutes = cjkCount / 450 + wordCount / 220;
  return Math.max(1, Math.round(minutes));
}
