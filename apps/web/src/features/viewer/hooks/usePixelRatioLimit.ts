import { createContext, useContext } from 'react';

const DEFAULT_LIMIT = 2;

export const PixelRatioLimitContext = createContext(DEFAULT_LIMIT);

export const usePixelRatioLimit = (): number => useContext(PixelRatioLimitContext);
