import { diffLines } from 'diff';
import { json, ToolError, ToolResult } from './contracts';

export function evaluateRegex(input: string, pattern: string, flags: string): ToolResult {
  let expression: RegExp;
  try { expression = new RegExp(pattern, flags); }
  catch { throw new ToolError(['Patrón o indicadores Regex no válidos.', 'Invalid regex pattern or flags.']); }
  const matches = expression.global ? input.matchAll(expression) : [expression.exec(input)].filter(match => match !== null);
  const entries = [];
  let truncated = false;
  let characters = 0;
  for (const match of matches) {
    const entry = { index: match.index, match: match[0], captures: match.slice(1), groups: match.groups };
    characters += JSON.stringify(entry).length;
    if (entries.length >= 500 || characters > 100_000) { truncated = true; break; }
    entries.push(entry);
  }
  return { text: json({ shown: entries.length, truncated, matches: entries }) };
}

export function compareText(before: string, after: string): ToolResult {
  const diff = diffLines(before, after, { timeout: 800 });
  if (!diff) throw new ToolError(['La comparación agotó su tiempo de ejecución.', 'The comparison timed out.']);
  const formatted = diff.map(part => {
    const prefix = part.added ? '+ ' : part.removed ? '- ' : '  ';
    const lines = part.value.match(/[^\n]*\n|[^\n]+$/g) ?? [];
    const value = lines.map(line => prefix + line + (line.endsWith('\n') ? '' : '\n')).join('');
    return { ...part, value };
  });
  return { text: formatted.map(part => part.value).join(''), diff: formatted };
}
