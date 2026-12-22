import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  addons: ['@storybook/addon-a11y'],
  core: { disableTelemetry: true },
  framework: '@storybook/react-vite',
  stories: ['../ui/**/*.stories.tsx'],
};

export default config;
