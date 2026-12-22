import styled from 'styled-components';

export const Picker = styled.aside`
  display: grid;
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
