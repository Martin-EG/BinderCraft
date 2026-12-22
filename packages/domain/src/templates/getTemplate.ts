import { DomainError } from '../errors/DomainError';
import type { BinderTemplate, TemplateKey } from '../types/template';
import { binderTemplates } from './binderTemplates';

export const getTemplate = (key: TemplateKey, version: number): BinderTemplate => {
  const template = binderTemplates.find(
    (candidate) => candidate.key === key && candidate.version === version,
  );
  if (!template) throw new DomainError('TEMPLATE_NOT_FOUND');
  return template;
};
