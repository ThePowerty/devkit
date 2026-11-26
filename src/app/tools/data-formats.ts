import { applyEdits, createScanner, format, parseTree, printParseErrorCode } from 'jsonc-parser';
import type { ParseError } from 'jsonc-parser';
import { tools } from '../core/catalog';
import { choice, json, result, ToolDefinition, ToolError } from './contracts';

const example = JSON.stringify({ project: 'DevKit', tools: tools.length, local: true });

export function parseJson(input: string) {
  const errors: ParseError[] = [];
  const tree = parseTree(input, errors, { disallowComments: true, allowTrailingComma: false });
  if (!tree || errors.length) {
    const offset = errors[0]?.offset ?? 0;
    const lines = input.slice(0, offset).split(/\r\n|\r|\n/);
    const column = lines.at(-1)!.length + 1;
    const reason = errors[0] ? printParseErrorCode(errors[0].error) : 'ValueExpected';
    throw new ToolError([
      `JSON no válido · Línea ${lines.length}, columna ${column} (${reason}).`,
      `Invalid JSON · Line ${lines.length}, column ${column} (${reason}).`,
    ]);
  }
  return tree;
}

export function formatJson(input: string, spacing: string, minify: boolean) {
  parseJson(input);
  if (!minify) {
    return applyEdits(input, format(input, undefined, {
      insertSpaces: spacing !== 'tab', tabSize: spacing === '4' ? 4 : 2, eol: '\n',
    })).trim();
  }
  const scanner = createScanner(input, true);
  const tokens: string[] = [];
  for (scanner.scan(); scanner.getTokenLength() > 0; scanner.scan()) {
    const start = scanner.getTokenOffset();
    tokens.push(input.slice(start, start + scanner.getTokenLength()));
  }
  return tokens.join('');
}

export const dataTools: Record<string, ToolDefinition> = {
  'json-format': {
    example, filename: 'devkit.json', action: ['Procesar JSON', 'Process JSON'],
    options: [
      choice('mode', ['Operación', 'Operation'], 'format', [
        ['format', ['Formatear', 'Format']], ['minify', ['Minificar', 'Minify']],
      ]),
      choice('indent', ['Indentación', 'Indentation'], '2', [
        ['2', ['2 espacios', '2 spaces']], ['4', ['4 espacios', '4 spaces']], ['tab', ['Tabulador', 'Tab']],
      ]),
    ],
    run: ({ input, options }) => result(formatJson(input, options['indent'], options['mode'] === 'minify')),
  },
  'json-validate': {
    example, action: ['Validar JSON', 'Validate JSON'], filename: 'validation.json',
    run: ({ input }) => ({
      text: json({ valid: true, type: parseJson(input).type }),
      status: ['JSON válido', 'Valid JSON'],
    }),
  },
};
