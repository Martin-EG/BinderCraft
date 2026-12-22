import type { Preview } from '@storybook/react-vite';

import { DesignProvider } from '../design';

import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/figtree';

const preview: Preview = {
  decorators: [
    (Story, { globals }) => {
      document.documentElement.dataset.colorMode = String(globals.colorMode);
      return (
        <DesignProvider>
          <Story />
        </DesignProvider>
      );
    },
  ],
  globalTypes: {
    colorMode: {
      toolbar: { icon: 'mirror', items: ['light', 'dark'], title: 'Color mode' },
    },
  },
  initialGlobals: { colorMode: 'light' },
  parameters: { a11y: { test: 'error' } },
};

export default preview;
