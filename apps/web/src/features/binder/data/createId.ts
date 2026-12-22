import type { CreateId } from '@bindercraft/domain';

export const createId: CreateId = () => crypto.randomUUID();
