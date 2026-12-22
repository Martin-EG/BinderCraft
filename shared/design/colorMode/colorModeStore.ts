import type { ColorMode } from '../types/colorMode';

export const COLOR_MODE_KEY = 'bindercraft:color-mode';

const listeners = new Set<() => void>();

const getSystemMode = (): ColorMode =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

export const colorModeStore = {
  getSnapshot: (): ColorMode => {
    const { colorMode } = document.documentElement.dataset;
    return colorMode === 'light' || colorMode === 'dark' ? colorMode : getSystemMode();
  },
  set: (mode: ColorMode): void => {
    document.documentElement.dataset.colorMode = mode;
    try {
      window.localStorage.setItem(COLOR_MODE_KEY, mode);
    } finally {
      listeners.forEach((listener) => listener());
    }
  },
  subscribe: (listener: () => void): (() => void) => {
    const systemPreference = window.matchMedia('(prefers-color-scheme: dark)');
    listeners.add(listener);
    systemPreference.addEventListener('change', listener);
    return () => {
      listeners.delete(listener);
      systemPreference.removeEventListener('change', listener);
    };
  },
};
