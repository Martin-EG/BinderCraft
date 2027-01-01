import type { ModerationQueue } from '../types/moderation';

export const testQueue: ModerationQueue = {
  blocked: [
    {
      binderId: 'blocked',
      binderName: 'Copies',
      blockedAt: '2026-12-30T10:00:00Z',
      ownerEmail: 'other@example.com',
    },
  ],
  cases: [
    {
      binderId: 'reported',
      binderName: 'Favorites',
      link: '/share#token',
      ownerEmail: 'owner@example.com',
      reports: [
        {
          createdAt: '2026-12-31T10:00:00Z',
          details: 'My painting',
          id: 1,
          reason: 'rights',
        },
      ],
    },
  ],
  decisions: [
    {
      action: 'block',
      actorEmail: 'admin@example.com',
      binderId: 'blocked',
      binderName: 'Copies',
      createdAt: '2026-12-30T10:00:00Z',
      id: 2,
      isFromEditor: false,
      reportCount: 2,
    },
    {
      action: 'dismiss',
      actorEmail: null,
      binderId: 'gone',
      binderName: null,
      createdAt: '2026-12-29T10:00:00Z',
      id: 1,
      isFromEditor: true,
      reportCount: 1,
    },
  ],
};
