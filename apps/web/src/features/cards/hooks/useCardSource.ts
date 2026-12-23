import { createContext, useContext } from 'react';

import { accountCardSource } from '../data/accountCardSource';
import type { CardSource } from '../types/source';

export const CardSourceContext = createContext<CardSource>(accountCardSource);

export const useCardSource = (): CardSource => useContext(CardSourceContext);
