import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { useListPages } from './useListPages';

const PagedList = ({ count }: { readonly count: number }) => {
  const entries = Array.from({ length: count }, (_, index) => `Row ${index + 1}`);
  const { hasMore, listRef, showFirstPage, showMore, visibleEntries } =
    useListPages(entries);
  return (
    <>
      <button onClick={showFirstPage}>First page</button>
      <ul ref={listRef}>
        {visibleEntries.map((entry) => (
          <li key={entry}>
            <button>{entry}</button>
            <button>Edit</button>
          </li>
        ))}
      </ul>
      {hasMore ? <button onClick={showMore}>More</button> : null}
    </>
  );
};

const showMore = () => userEvent.click(screen.getByRole('button', { name: 'More' }));

it('shows a list of one page completely', () => {
  render(<PagedList count={60} />);

  expect(screen.getAllByRole('listitem')).toHaveLength(60);
  expect(screen.queryByRole('button', { name: 'More' })).not.toBeInTheDocument();
  expect(document.body).toHaveFocus();
});

it('adds pages and moves the focus to the first new row', async () => {
  render(<PagedList count={130} />);
  expect(screen.getAllByRole('listitem')).toHaveLength(60);

  await showMore();
  expect(screen.getAllByRole('listitem')).toHaveLength(120);
  expect(screen.getByRole('button', { name: 'Row 61' })).toHaveFocus();

  await showMore();
  expect(screen.getAllByRole('listitem')).toHaveLength(130);
  expect(screen.getByRole('button', { name: 'Row 121' })).toHaveFocus();
  expect(screen.queryByRole('button', { name: 'More' })).not.toBeInTheDocument();
});

it('returns to the first page without moving the focus', async () => {
  render(<PagedList count={70} />);
  await showMore();
  const firstPage = screen.getByRole('button', { name: 'First page' });
  await userEvent.click(firstPage);

  expect(screen.getAllByRole('listitem')).toHaveLength(60);
  expect(firstPage).toHaveFocus();
});
