"use client";
import type { ReactNode } from "react";

export interface Column<T> { header: string; render: (row: T) => ReactNode }

export function TabHeader({ title, onAdd, addLabel, children }: {
  title: string; onAdd?: () => void; addLabel?: string; children?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-display text-2xl text-zinc-50">{title}</h2>
      <div className="flex items-center gap-2">
        {children}
        {onAdd && <button className="btn btn-primary" onClick={onAdd}>{addLabel ?? "Add"}</button>}
      </div>
    </div>
  );
}

export function DataTable<T>({ columns, rows, rowKey, onEdit, onDelete, extra }: {
  columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string | number;
  onEdit?: (row: T) => void; onDelete?: (row: T) => void; extra?: (row: T) => ReactNode;
}) {
  const hasActions = Boolean(onEdit || onDelete || extra);
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-800 text-xs text-zinc-400">
          <tr>
            {columns.map((c) => <th key={c.header} className="px-3 py-2 font-medium">{c.header}</th>)}
            {hasActions && <th className="px-3 py-2 text-right font-medium">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800">
          {rows.length === 0 && (
            <tr><td colSpan={columns.length + 1} className="px-3 py-8 text-center text-zinc-500">Nothing here yet.</td></tr>
          )}
          {rows.map((row) => (
            <tr key={rowKey(row)} className="hover:bg-zinc-800/40">
              {columns.map((c) => <td key={c.header} className="px-3 py-2 align-top">{c.render(row)}</td>)}
              {hasActions && (
                <td className="whitespace-nowrap px-3 py-2 text-right">
                  <div className="flex justify-end gap-1">
                    {extra?.(row)}
                    {onEdit && <button className="btn btn-ghost btn-sm" onClick={() => onEdit(row)}>Edit</button>}
                    {onDelete && <button className="btn btn-danger btn-sm" onClick={() => onDelete(row)}>Delete</button>}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
