import Image from 'next/image';
import styled from 'styled-components';

export const FeatureList = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xxxl};
  width: min(100%, ${({ theme }) => theme.sizes.page});
  margin-inline: auto;
  padding: ${({ theme }) => `${theme.spacing.xxxl} ${theme.spacing.md}`};
`;

export const FeatureRow = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};

  @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: ${({ theme }) => theme.spacing.xxxl};

    &:nth-child(even) > :first-child {
      order: 1;
    }
  }
`;

export const FeatureCopy = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};
  max-width: ${({ theme }) => theme.sizes.cardList};
`;

export const FeatureTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.size.title};
`;

export const FeatureText = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
`;

export const PageFrame = styled.div`
  width: min(100%, ${({ theme }) => theme.sizes.sidebar});
  margin-inline: auto;
`;

export const Screenshot = styled(Image)`
  display: block;
  width: 100%;
  height: auto;
  border-radius: ${({ theme }) => theme.radius.md};
`;

export const NarrowScreenshot = styled(Screenshot)`
  max-width: ${({ theme }) => theme.sizes.dialog};
  margin-inline: auto;
`;
