import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const LANGUAGES =
  /^\{\{ if eq \(printf "%v" \.Data\.locale\) "es" \}\}([^]+)\{\{ else \}\}([^]+)\{\{ end \}\}\n$/;

const readLanguages = (file: string) => {
  const template = readFileSync(new URL(`../templates/${file}`, import.meta.url), 'utf8');
  const [, spanish = '', english = ''] = LANGUAGES.exec(template) ?? [];
  return { english, spanish };
};

const getActions = (text: string): string[] => text.match(/\{\{.*?\}\}/g) ?? [];

const emails = [
  {
    name: 'confirmation',
    english: 'Confirm your email address',
    spanish: 'Confirma tu correo electrónico',
  },
  {
    name: 'recovery',
    english: 'Reset your password',
    spanish: 'Restablece tu contraseña',
  },
];

describe.each(emails)('$name email', ({ english, name, spanish }) => {
  it('has a subject in Spanish, and in English for everyone else', () => {
    expect(readLanguages(`${name}.subject.txt`)).toEqual({ english, spanish });
  });

  it('has a body in Spanish, and in English for everyone else', () => {
    const body = readLanguages(`${name}.html`);

    expect(body.english).toContain(`<h2>${english}</h2>`);
    expect(body.spanish).toContain(`<h2>${spanish}</h2>`);
  });

  it('prints only the link from Supabase, once in each language', () => {
    const body = readLanguages(`${name}.html`);

    for (const text of [body.english, body.spanish]) {
      expect(text).toContain('<a href="{{ .ConfirmationURL }}">');
      expect(getActions(text)).toEqual(['{{ .ConfirmationURL }}']);
    }
  });
});
