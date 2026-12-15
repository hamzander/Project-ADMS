"use client";
import { useEffect, useState, type ReactNode } from "react";
import { cx } from "@/lib/utils";

export function Modal({
  title, onClose, children, wide,
}: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
      <div className={cx("card max-h-[90vh] w-full overflow-y-auto bg-zinc-900 p-5 shadow-2xl", wide ? "max-w-2xl" : "max-w-md")}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="font-display text-xl text-zinc-50">{title}</h2>
          <button className="text-zinc-400 hover:text-zinc-100" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title, message, confirmLabel = "Delete", onConfirm, onClose,
}: { title: string; message: string; confirmLabel?: string; onConfirm: () => Promise<void>; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm text-zinc-300">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button className="btn btn-ghost" onClick={onClose} disabled={busy}>Keep it</button>
        <button
          className="btn btn-danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try { await onConfirm(); } finally { setBusy(false); }
            onClose();
          }}
        >
          {busy ? "Working…" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function StateBox({ loading, error, onRetry }: { loading: boolean; error: string | null; onRetry?: () => void }) {
  if (loading) {
    return (
      <div className="flex items-center gap-3 py-10 text-sm text-zinc-400" role="status">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-600 border-t-amber-400" />
        Loading…
      </div>
    );
  }
  if (error) {
    return (
      <div className="rounded-md border border-red-900 bg-red-950/40 p-4 text-sm text-red-200" role="alert">
        <p className="font-medium">Could not load data</p>
        <p className="mt-1 text-red-300/80">{error}</p>
        {onRetry && <button className="btn btn-ghost btn-sm mt-3" onClick={onRetry}>Try again</button>}
      </div>
    );
  }
  return null;
}

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "CONFIRMED" ? "bg-emerald-500/15 text-emerald-300"
    : status === "CANCELLED" ? "bg-red-500/15 text-red-300"
    : "bg-amber-500/15 text-amber-300";
  return <span className={cx("rounded px-2 py-0.5 text-xs font-medium", tone)}>{status}</span>;
}
