import { useId } from 'react';

import { useMessages } from '@i18n/useMessages';

import { HALF_WIDTH, PAGE, POCKET, pocketAreas } from '../data/binderPage';
import { CutMarks, Sheet } from './InsertSheet.styles';
import { LandscapeScene } from './LandscapeScene';

const PIECE_GAP = 16;
const MARGIN = { x: 34, y: 52 } as const;
// The landscape of the right page, without the pocket that holds a card.
const PIECES = [3, 4, 6, 7].flatMap((index) => pocketAreas[index] ?? []);
const { height, width } = POCKET;
const MARKS = `M-7 0H-2M0-7V-2M${width + 2} 0H${width + 7}M${width}-7V-2M-7 ${height}H-2M0 ${height + 2}V${height + 7}M${width + 2} ${height}H${width + 7}M${width} ${height + 2}V${height + 7}`;

export const InsertSheet = () => {
  const { landing } = useMessages();
  const id = useId();
  const pieces = PIECES.map(({ key, x, y }, index) => {
    const left = MARGIN.x + (index % 2) * (width + PIECE_GAP);
    const top = MARGIN.y + Math.floor(index / 2) * (height + PIECE_GAP);
    const sceneX = HALF_WIDTH + (HALF_WIDTH - PAGE.width) + x;
    return (
      <g key={key} transform={`translate(${left} ${top})`}>
        <g clipPath={`url(#${id})`}>
          <g transform={`translate(${-sceneX} ${-y})`}>
            <LandscapeScene />
          </g>
        </g>
        <CutMarks d={MARKS} />
      </g>
    );
  });

  return (
    <Sheet aria-label={landing.printImage} role="img" viewBox="0 0 210 297">
      <clipPath id={id}>
        <rect {...POCKET} />
      </clipPath>
      {pieces}
    </Sheet>
  );
};
