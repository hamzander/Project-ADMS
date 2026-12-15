"use client";
import { useCustomer } from "./CustomerProvider";

export default function CustomerSelect({ compact }: { compact?: boolean }) {
  const { customers, selected, select, openRegister, loading } = useCustomer();
  return (
    <div className="flex items-center gap-2">
      <select
        aria-label="Booking as"
        className={`input ${compact ? "max-w-[11rem]" : ""}`}
        value={selected?.customer_id ?? ""}
        disabled={loading}
        onChange={(e) => select(e.target.value ? Number(e.target.value) : null)}
      >
        <option value="">{loading ? "Loading…" : "Choose customer"}</option>
        {customers.map((c) => (
          <option key={c.customer_id} value={c.customer_id}>{c.full_name}</option>
        ))}
      </select>
      <button className="btn btn-ghost whitespace-nowrap" onClick={openRegister}>New</button>
    </div>
  );
}
