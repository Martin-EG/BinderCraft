import { createContext, useContext } from 'react';

import { accountSource } from '../data/accountSource';
import type { BinderSource } from '../types/source';

export const BinderSourceContext = createContext<BinderSource>(accountSource);

export const useBinderSource = (): BinderSource => useContext(BinderSourceContext);
