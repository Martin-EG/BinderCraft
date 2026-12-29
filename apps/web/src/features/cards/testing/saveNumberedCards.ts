import { cardRepository } from '../data/cardRepository';

export const saveNumberedCards = async (count: number): Promise<void> => {
  for (let number = count; number > 0; number -= 1)
    await cardRepository.save({
      id: `numbered-${number}`,
      name: `Card ${number}`,
      setName: 'Test set',
      collectorNumber: String(number),
    });
};
