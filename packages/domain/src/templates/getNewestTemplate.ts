import { DomainError } from '../errors/DomainError';
import type { BinderTemplate, TemplateKey } from '../types/template';
import { binderTemplates } from './binderTemplates';

export const getNewestTemplate = (key: TemplateKey): BinderTemplate => {
  const [template] = binderTemplates
    .filter((candidate) => candidate.key === key)
    .toSorted((first, second) => second.version - first.version);
  if (!template) throw new DomainError('TEMPLATE_NOT_FOUND');
  return template;
};
