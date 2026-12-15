import type { PostgrestError } from "@supabase/supabase-js";

export class QueryError extends Error {
  code?: string;
  constructor(message: string, code?: string) {
    super(message);
    this.name = "QueryError";
    this.code = code;
  }
}

function friendly(err: PostgrestError): string {
  if (err.code === "23505") return "A record with the same unique value already exists.";
  if (err.code === "23503") return "This record is linked to other data, so the operation was blocked.";
  if (err.code === "23514") return "A value failed a database check (for example a negative price or a bad time range).";
  return err.message;
}

/** Returns `data` or throws a QueryError. */
export function unwrap<T>(res: { data: T | null; error: PostgrestError | null }): T {
  if (res.error) throw new QueryError(friendly(res.error), res.error.code);
  return res.data as T;
}

/** For writes where we only care about success. */
export function check(res: { error: PostgrestError | null }): void {
  if (res.error) throw new QueryError(friendly(res.error), res.error.code);
}

export function errMsg(e: unknown): string {
  return e instanceof Error ? e.message : "Something went wrong.";
}
