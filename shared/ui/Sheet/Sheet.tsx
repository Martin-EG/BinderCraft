import type { CSSProperties, KeyboardEvent } from 'react';
import { useId, useRef, useState } from 'react';

import { Button } from '../Button';
import { Icon } from '../Icon';
import { Body, Header, Panel, Title } from './Sheet.styles';
import type { SheetProps } from './Sheet.types';
import { useKeyboardInset } from './useKeyboardInset';
import { useSheetDrag } from './useSheetDrag';
import { useSheetFocus } from './useSheetFocus';

export const Sheet = ({
  children,
  closeLabel,
  expansion,
  isOpen,
  onClose,
  title,
}: SheetProps) => {
  const panel = useRef<HTMLElement>(null);
  const titleId = useId();
  const [isExpanded, setIsExpanded] = useState(false);
  const inset = useKeyboardInset();
  const startDrag = useSheetDrag(panel, {
    canExpand: expansion !== undefined,
    isExpanded,
    onResult: (result) => {
      if (result === 'close') onClose();
      if (result === 'collapse') setIsExpanded(false);
      if (result === 'expand') setIsExpanded(true);
    },
  });
  useSheetFocus(panel, isOpen);

  // A dialog opened from the sheet handles its own Escape key.
  const closeOnEscape = (event: KeyboardEvent<HTMLElement>) => {
    const isInDialog = (event.target as HTMLElement).closest('dialog') !== null;
    if (event.key === 'Escape' && !isInDialog) onClose();
  };

  const expandedHeight = isExpanded ? 'expanded' : 'half';
  const expandButton = expansion ? (
    <Button
      aria-label={isExpanded ? expansion.collapseLabel : expansion.expandLabel}
      onClick={() => setIsExpanded(!isExpanded)}
      size="compact"
      variant="quiet"
    >
      <Icon name={isExpanded ? 'chevronDown' : 'chevronUp'} />
    </Button>
  ) : null;

  return (
    <Panel
      $height={expansion ? expandedHeight : 'content'}
      $isOpen={isOpen}
      aria-labelledby={titleId}
      onKeyDown={closeOnEscape}
      ref={panel}
      role="dialog"
      style={{ '--sheet-inset': `${inset}px` } as CSSProperties}
      tabIndex={-1}
    >
      <Header onPointerDown={startDrag}>
        <Title aria-live="polite" id={titleId}>
          {title}
        </Title>
        {expandButton}
        <Button aria-label={closeLabel} onClick={onClose} size="compact" variant="quiet">
          <Icon name="close" />
        </Button>
      </Header>
      <Body>{children}</Body>
    </Panel>
  );
};
