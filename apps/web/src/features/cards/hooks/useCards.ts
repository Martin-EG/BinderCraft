import { useCardCollection } from './useCardCollection';

export const useCards = () => {
  const { cards, isError, isPending, isSuccess } = useCardCollection();
  return { data: cards, isError, isPending, isSuccess };
};
