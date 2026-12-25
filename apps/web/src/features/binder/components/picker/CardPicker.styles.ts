import styled, { css } from 'styled-components';

export const CardResults = styled.div`
  display: grid;
  align-content: start;
  gap: ${({ theme }) => theme.spacing.md};
  min-width: 0;
`;

export const PickerTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.size.subtitle};
`;

export const CardList = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xxs};
  max-height: ${({ theme }) => theme.sizes.cardList};
  margin: 0;
  padding: ${({ theme }) => theme.spacing.xxs};
  overflow-y: auto;
  list-style: none;
`;

const compactStyles = css`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
  min-height: 0;

  ${CardResults} {
    flex: 1;
    min-height: ${({ theme }) => theme.sizes.sheetList};
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  ${CardList} {
    max-height: none;
    overflow: visible;
  }
`;

export const Picker = styled.aside<{ readonly $isCompact: boolean }>`
  display: grid;
  gap: ${({ theme }) => theme.spacing.md};
  min-width: 0;
  ${({ $isCompact }) => ($isCompact ? compactStyles : null)}
`;

export const SourceNote = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;

export const CardRow = styled.li`
  position: relative;

  > button:first-child {
    padding-right: ${({ theme }) => theme.sizes.thumbnail};
  }

  > button:last-child {
    position: absolute;
    top: 50%;
    right: ${({ theme }) => theme.spacing.xs};
    transform: translateY(-50%);
  }
`;
