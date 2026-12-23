import { createContext, useContext } from 'react';

import { accountArtworkSource } from '../data/accountArtworkSource';
import type { ArtworkSource } from '../types/source';

export const ArtworkSourceContext = createContext<ArtworkSource>(accountArtworkSource);

export const useArtworkSource = (): ArtworkSource => useContext(ArtworkSourceContext);
