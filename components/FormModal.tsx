"use client";
import { useState, type FormEvent } from "react";
import { Modal } from "./ui";

export interface FieldDef {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "number" | "date" | "time" | "textarea" | "select";
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
  min?: number;
  step?: string;
}

interface Props {
  title: string;
  fields: FieldDef[];
  initial?: Record<string, string>;
  submitLabel?: string;
  onClose: () => void;
  /** Return an error message to keep the modal open, or null on success. */
  onSubmit: (values: Record<string, string>) => Promise<string | null>;
}

export default function FormModal({ title, fields, initial, submitLabel = "Save", onClose, onSubmit }: Props) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const v: Record<string, string> = {};
    fields.forEach((f) => { v[f.name] = initial?.[f.name] ?? ""; });
    return v;
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (name: string, value: string) => setValues((p) => ({ ...p, [name]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const err = await onSubmit(values);
    setBusy(false);
    if (err) setError(err);
    else onClose();
  };

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        {fields.map((f) => (
          <div key={f.name}>
            <label className="label" htmlFor={`f-${f.name}`}>{f.label}{f.required ? " *" : ""}</label>
            {f.type === "textarea" ? (
              <textarea id={`f-${f.name}`} className="input min-h-[90px]" required={f.required}
                value={values[f.name]} placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} />
            ) : f.type === "select" ? (
              <select id={`f-${f.name}`} className="input" required={f.required}
                value={values[f.name]} onChange={(e) => set(f.name, e.target.value)}>
                <option value="">Select…</option>
                {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : (
              <input id={`f-${f.name}`} className="input" type={f.type ?? "text"} required={f.required}
                min={f.min} step={f.step} value={values[f.name]} placeholder={f.placeholder}
                onChange={(e) => set(f.name, e.target.value)} />
            )}
          </div>
        ))}
        {error && <p className="rounded-md bg-red-950/50 p-2 text-sm text-red-300" role="alert">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : submitLabel}</button>
        </div>
      </form>
    </Modal>
  );
}
