"use client";
import { useCallback, useEffect, useState } from "react";
import { errMsg } from "@/lib/queries/base";

/** `fn` must be referentially stable (module-level function or useCallback); it reloads when `fn` changes. */
export function useLoad<T>(fn: () => Promise<T>, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setData(await fn());
      setError(null);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [fn]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, error, reload };
}
