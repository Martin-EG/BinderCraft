import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../Button';
import { HeaderControls, Page, PageHeading, PageTitle } from './Page.styles';

const meta = {
  title: 'UI/Page',
  component: Page,
  render: () => (
    <Page>
      <PageHeading>
        <PageTitle>Page title</PageTitle>
        <HeaderControls>
          <Button variant="secondary">Secondary</Button>
          <Button>Primary</Button>
        </HeaderControls>
      </PageHeading>
      <p>Page content</p>
    </Page>
  ),
} satisfies Meta<typeof Page>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
