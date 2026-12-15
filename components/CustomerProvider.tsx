"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Customer } from "@/lib/types";
import { createCustomer, listCustomers } from "@/lib/queries/customers";
import { errMsg } from "@/lib/queries/base";
import FormModal, { type FieldDef } from "./FormModal";
import { useToast } from "./ToastProvider";

interface Ctx {
  customers: Customer[];
  selected: Customer | null;
  loading: boolean;
  error: string | null;
  select: (id: number | null) => void;
  openRegister: () => void;
}

const CustomerContext = createContext<Ctx>({
  customers: [], selected: null, loading: true, error: null, select: () => undefined, openRegister: () => undefined,
});
export const useCustomer = () => useContext(CustomerContext);

const KEY = "cinema.customerId";
const registerFields: FieldDef[] = [
  { name: "full_name", label: "Full name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "password", label: "Password", type: "password", required: true },
  { name: "phone_number", label: "Phone number" },
];

export function CustomerProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRegister, setShowRegister] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setCustomers(await listCustomers());
      setError(null);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem(KEY);
    if (saved) setSelectedId(Number(saved));
    void refresh();
  }, [refresh]);

  const select = useCallback((id: number | null) => {
    setSelectedId(id);
    if (id === null) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, String(id));
  }, []);

  const openRegister = useCallback(() => setShowRegister(true), []);
  const selected = customers.find((c) => c.customer_id === selectedId) ?? null;

  const value = useMemo(
    () => ({ customers, selected, loading, error, select, openRegister }),
    [customers, selected, loading, error, select, openRegister]
  );

  return (
    <CustomerContext.Provider value={value}>
      {children}
      {showRegister && (
        <FormModal
          title="New customer"
          fields={registerFields}
          submitLabel="Create customer"
          onClose={() => setShowRegister(false)}
          onSubmit={async (v) => {
            try {
              const c = await createCustomer({
                full_name: v.full_name.trim(), email: v.email.trim(), password: v.password,
                phone_number: v.phone_number.trim() || null,
              });
              await refresh();
              select(c.customer_id);
              toast("success", `Welcome, ${c.full_name}. You are now booking as this customer.`);
              return null;
            } catch (e) {
              return errMsg(e);
            }
          }}
        />
      )}
    </CustomerContext.Provider>
  );
}
