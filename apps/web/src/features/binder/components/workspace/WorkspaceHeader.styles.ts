import Link from 'next/link';
import styled from 'styled-components';

export const BackLink = styled(Link)`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;

export const BinderName = styled.h1`
  overflow-wrap: anywhere;
  font-size: ${({ theme }) => theme.typography.size.title};
`;

export const HeaderControls = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
`;
