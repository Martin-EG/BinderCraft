import type { APIRequestContext } from '@playwright/test';

interface StoryIndex {
  readonly entries: Readonly<
    Record<string, { readonly id: string; readonly type: string }>
  >;
}

export const listStories = async (request: APIRequestContext): Promise<string[]> => {
  const response = await request.get('/index.json');
  const { entries }: StoryIndex = await response.json();
  return Object.values(entries)
    .filter(({ type }) => type === 'story')
    .map(({ id }) => id);
};
