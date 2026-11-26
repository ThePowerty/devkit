import { CategoryId, Tool } from '../core/catalog';
import type { ToolDefinition } from './contracts';

const load: Partial<Record<CategoryId, () => Promise<Record<string, ToolDefinition>>>> = {
  'data-formats': () => import('./data-formats').then(module => module.dataTools),
  encoding: () => import('./encoding').then(module => module.encodingTools),
  security: () => import('./security').then(module => module.securityTools),
  networking: () => import('./networking').then(module => module.networkTools),
  development: () => import('./development').then(module => module.developmentTools),
  design: () => import('./design').then(module => module.designTools),
};

export async function loadTool(tool: Tool): Promise<ToolDefinition> {
  const definition = (await load[tool.category]?.())?.[tool.id];
  if (!definition) throw new Error('Tool definition missing: ' + tool.id);
  return definition;
}
