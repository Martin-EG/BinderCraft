import { motifPaths } from '../data/pocketCards';
import type { PocketCardLook } from '../types/art';
import { CardFace, CardInk } from './PocketCard.styles';

interface PocketCardProps extends PocketCardLook {
  readonly x: number;
  readonly y: number;
}

export const PocketCard = ({ motif, tone, x, y }: PocketCardProps) => (
  <g transform={`translate(${x} ${y})`}>
    <CardFace $tone={tone} height={82} rx={3} width={57} x={3} y={3} />
    <CardInk>
      <rect height={3} rx={1.5} width={24} x={8} y={8} />
      <rect height={40} opacity={0.14} rx={2} width={47} x={8} y={15} />
      <path d={motifPaths[motif]} opacity={0.72} transform="translate(31.5 35)" />
      <rect height={3} opacity={0.7} rx={1.5} width={47} x={8} y={62} />
      <rect height={3} opacity={0.4} rx={1.5} width={34} x={8} y={69} />
    </CardInk>
  </g>
);
