/** Helpers for the Markdown-based lesson and exercise formats. */

export interface Section { heading: string; content: string }

/** Split a Markdown document on level-2 headings, ignoring headings inside fenced code. */
export function splitSections(markdown: string): { preamble: string; sections: Section[] } {
  const sections: Section[] = [];
  let preamble = '';
  let current: Section | undefined;
  let inFence = false;
  for (const line of markdown.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    const heading = !inFence && /^## (.+?)\s*$/.exec(line);
    if (heading) {
      current = { heading: heading[1], content: '' };
      sections.push(current);
      continue;
    }
    if (current) current.content += `${line}\n`;
    else preamble += `${line}\n`;
  }
  for (const section of sections) section.content = section.content.trim();
  return { preamble: preamble.trim(), sections };
}

/** Parse a flat Markdown list ("- item" or "1. item"); continuation lines join the previous item. */
export function parseList(content: string): string[] {
  const items: string[] = [];
  let inFence = false;
  for (const line of content.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    const start = !inFence && /^(?:[-*]|\d+\.) (.*)$/.exec(line);
    if (start) items.push(start[1]);
    else if (items.length) items[items.length - 1] += `\n${line.replace(/^ {2,3}/, '')}`;
  }
  return items.map(item => item.trim()).filter(Boolean);
}

/**
 * Parse trace exercises:
 *   ### Prompt text
 *   ```lang
 *   code
 *   ```
 *   **Answer.** explanation…
 */
export function parseTraces(content: string): { prompt: string; code: string; answer: string }[] {
  const blocks = content.split(/^### /m).slice(1);
  return blocks.map(block => {
    const newline = block.indexOf('\n');
    const prompt = block.slice(0, newline).trim();
    const rest = block.slice(newline + 1);
    const code = /```[\w-]*\n([\s\S]*?)\n```/.exec(rest)?.[1] ?? '';
    const answerIndex = rest.indexOf('**Answer.**');
    const answer = answerIndex === -1 ? '' : rest.slice(answerIndex + '**Answer.**'.length).trim();
    return { prompt, code, answer };
  });
}

/** Parse review tasks of the form "- 1d: task". */
export function parseReview(content: string): { when: string; task: string }[] {
  return parseList(content).map(item => {
    const match = /^(immediate|1d|7d|30d):\s*([\s\S]+)$/.exec(item);
    return match ? { when: match[1], task: match[2].trim() } : { when: 'invalid', task: item };
  });
}
