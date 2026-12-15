"use client";
import type { ReactNode } from "react";
import { ToastProvider } from "./ToastProvider";
import { CustomerProvider } from "./CustomerProvider";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <CustomerProvider>{children}</CustomerProvider>
    </ToastProvider>
  );
}
