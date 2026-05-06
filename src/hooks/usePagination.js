// FILE: src/hooks/usePagination.js
import { useState, useCallback, useMemo } from 'react';

const usePagination = (totalPages) => {
  const [page, setPage] = useState(1);

  const safeTotalPages = Math.max(1, totalPages || 1);

  const goToPage = useCallback(
    (target) => {
      setPage(Math.min(Math.max(1, target), safeTotalPages));
    },
    [safeTotalPages]
  );

  const nextPage = useCallback(() => {
    setPage((prev) => Math.min(prev + 1, safeTotalPages));
  }, [safeTotalPages]);

  const prevPage = useCallback(() => {
    setPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const reset = useCallback(() => {
    setPage(1);
  }, []);

  const hasNext = useMemo(() => page < safeTotalPages, [page, safeTotalPages]);
  const hasPrev = useMemo(() => page > 1, [page]);

  return { page, goToPage, nextPage, prevPage, hasNext, hasPrev, reset };
};

export default usePagination;
