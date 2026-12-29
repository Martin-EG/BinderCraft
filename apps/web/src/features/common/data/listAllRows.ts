import type { PostgrestResponse } from '@supabase/supabase-js';

const PAGE_SIZE = 1_000;

export const listAllRows = async <Row>(
  loadPage: (from: number, to: number) => PromiseLike<PostgrestResponse<Row>>,
): Promise<Row[]> => {
  const rows: Row[] = [];
  let total: number | null = null;

  do {
    const { count, data, error } = await loadPage(
      rows.length,
      rows.length + PAGE_SIZE - 1,
    );
    if (error) throw error;
    const isCut = data.length === 0 && rows.length < (count ?? 0);
    // A change between two pages moves the rows, so one could be missing or repeated.
    if (count === null || isCut || (total !== null && count !== total)) {
      throw new Error('The complete list could not be read');
    }
    total = count;
    rows.push(...data);
  } while (rows.length < total);

  return rows;
};
