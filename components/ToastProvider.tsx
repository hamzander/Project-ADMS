"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { cx } from "@/lib/utils";

type ToastType = "success" | "error" | "info";
interface ToastItem { id: number; type: ToastType; message: string }
interface Ctx { toast: (type: ToastType, message: string) => void }

const ToastContext = createContext<Ctx>({ toast: () => undefined });
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const toast = useCallback((type: ToastType, message: string) => {
    const id = Date.now() + Math.random();
    setItems((p) => [...p, { id, type, message }]);
    setTimeout(() => setItems((p) => p.filter((i) => i.id !== id)), 5000);
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={cx(
            "rounded-md border px-4 py-3 text-sm shadow-lg",
            t.type === "success" && "border-emerald-700 bg-emerald-950 text-emerald-100",
            t.type === "error" && "border-red-700 bg-red-950 text-red-100",
            t.type === "info" && "border-zinc-700 bg-zinc-900 text-zinc-100"
          )}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
