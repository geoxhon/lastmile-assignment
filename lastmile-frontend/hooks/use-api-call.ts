import { useCallback, useEffect, useState } from "react";

import { messageFor } from "../lib/api/error-message";
import { ApiErrorKind } from "../lib/api/client";

type Overrides = Partial<Record<ApiErrorKind, string>>;

interface UseApiCallResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export function useApiCall<T>(
  fn: () => Promise<T>,
  overrides?: Overrides,
): UseApiCallResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fn();
      setData(result);
      setError(null);
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload };
}