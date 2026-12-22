import type { Meta, StoryObj } from '@storybook/react-vite';
import styled from 'styled-components';

import { Skeleton } from './Skeleton';

const Area = styled.div`
  position: relative;
  width: ${({ theme }) => theme.sizes.cardPreview};
  aspect-ratio: 63 / 88;
  border-radius: ${({ theme }) => theme.radius.sm};
`;

const meta = {
  title: 'UI/Skeleton',
  component: Skeleton,
  render: () => (
    <Area>
      <Skeleton />
    </Area>
  ),
} satisfies Meta<typeof Skeleton>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
