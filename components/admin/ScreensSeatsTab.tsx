"use client";
import { useCallback, useState } from "react";
import { createScreen, deleteScreen, listScreens, updateScreen } from "@/lib/queries/screens";
import { listBranches } from "@/lib/queries/branches";
import { batchCreateSeats, createSeat, deleteSeat, listSeatsByScreen, updateSeat } from "@/lib/queries/seats";
import { errMsg } from "@/lib/queries/base";
import { useLoad } from "@/hooks/useLoad";
import type { Branch, ScreenRel, Seat } from "@/lib/types";
import FormModal, { type FieldDef } from "../FormModal";
import { ConfirmDialog, StateBox } from "../ui";
import { useToast } from "../ToastProvider";
import { DataTable, TabHeader } from "./shared";
import { seatLabel } from "@/lib/utils";

const SEAT_TYPES = ["Standard", "VIP", "Recliner"].map((t) => ({ value: t, label: t }));
const seatFields: FieldDef[] = [
  { name: "row_label", label: "Row label", placeholder: "A", required: true },
  { name: "seat_number", label: "Seat number", type: "number", min: 1, required: true },
  { name: "seat_type", label: "Seat type", type: "select", options: SEAT_TYPES, required: true },
];
const batchFields: FieldDef[] = [
  { name: "from_row", label: "From row (letter)", placeholder: "A", required: true },
  { name: "to_row", label: "To row (letter)", placeholder: "C", required: true },
  { name: "per_row", label: "Seats per row", type: "number", min: 1, required: true },
  { name: "seat_type", label: "Seat type", type: "select", options: SEAT_TYPES, required: true },
];

function SeatsPanel({ screen }: { screen: ScreenRel }) {
  const { toast } = useToast();
  const load = useCallback(() => listSeatsByScreen(screen.screen_id), [screen.screen_id]);
  const { data, loading, error, reload } = useLoad(load, [] as Seat[]);
  const [editing, setEditing] = useState<Seat | "new" | null>(null);
  const [deleting, setDeleting] = useState<Seat | null>(null);
  const [batch, setBatch] = useState(false);

  return (
    <div className="mt-8">
      <TabHeader title={`Seats – ${screen.branches.branch_name}, ${screen.screen_name}`}>
        <button className="btn btn-ghost" onClick={() => setBatch(true)}>Batch add</button>
        <button className="btn btn-primary" onClick={() => setEditing("new")}>Add seat</button>
      </TabHeader>
      <p className="mb-3 text-sm text-zinc-400">{data.length} seats configured · screen capacity {screen.capacity}</p>
      <StateBox loading={loading} error={error} onRetry={reload} />
      {!loading && !error && (
        <div className="max-h-[28rem] overflow-y-auto rounded-lg">
          <DataTable
            rows={data}
            rowKey={(s) => s.seat_id}
            columns={[
              { header: "Seat", render: (s) => <span className="font-medium">{seatLabel(s)}</span> },
              { header: "Row", render: (s) => s.row_label },
              { header: "Number", render: (s) => s.seat_number },
              { header: "Type", render: (s) => s.seat_type },
            ]}
            onEdit={setEditing}
            onDelete={setDeleting}
          />
        </div>
      )}

      {editing && (
        <FormModal
          title={editing === "new" ? "Add seat" : "Edit seat"}
          fields={seatFields}
          initial={editing === "new" ? { seat_type: "Standard" } : {
            row_label: editing.row_label, seat_number: String(editing.seat_number), seat_type: editing.seat_type,
          }}
          onClose={() => setEditing(null)}
          onSubmit={async (v) => {
            const n = Number(v.seat_number);
            if (!Number.isInteger(n) || n <= 0) return "Seat number must be a positive whole number.";
            try {
              const input = { row_label: v.row_label.trim().toUpperCase(), seat_number: n, seat_type: v.seat_type };
              if (editing === "new") await createSeat(screen.screen_id, input);
              else await updateSeat(editing.seat_id, input);
              toast("success", "Seat saved.");
              await reload();
              return null;
            } catch (e) { return errMsg(e); }
          }}
        />
      )}

      {batch && (
        <FormModal
          title="Batch add seats"
          fields={batchFields}
          initial={{ from_row: "A", to_row: "C", per_row: "6", seat_type: "Standard" }}
          submitLabel="Generate seats"
          onClose={() => setBatch(false)}
          onSubmit={async (v) => {
            const from = v.from_row.trim().toUpperCase();
            const to = v.to_row.trim().toUpperCase();
            const per = Number(v.per_row);
            if (!/^[A-Z]$/.test(from) || !/^[A-Z]$/.test(to)) return "Rows must be single letters from A to Z.";
            if (from > to) return "The first row must come before the last row.";
            if (!Number.isInteger(per) || per < 1 || per > 60) return "Seats per row must be between 1 and 60.";
            try {
              const count = await batchCreateSeats(screen.screen_id, from, to, per, v.seat_type);
              toast("success", `Processed ${count} seats. Existing seats were left untouched.`);
              await reload();
              return null;
            } catch (e) { return errMsg(e); }
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete seat?"
          message={`Seat ${seatLabel(deleting)} will be removed. Seats that appear in reservations cannot be deleted.`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            try { await deleteSeat(deleting.seat_id); toast("success", "Seat deleted."); await reload(); }
            catch (e) { toast("error", errMsg(e)); }
          }}
        />
      )}
    </div>
  );
}

export default function ScreensSeatsTab() {
  const { toast } = useToast();
  const load = useCallback(async () => {
    const [screens, branches] = await Promise.all([listScreens(), listBranches()]);
    return { screens, branches };
  }, []);
  const { data, loading, error, reload } = useLoad(load, { screens: [] as ScreenRel[], branches: [] as Branch[] });
  const [editing, setEditing] = useState<ScreenRel | "new" | null>(null);
  const [deleting, setDeleting] = useState<ScreenRel | null>(null);
  const [activeId, setActiveId] = useState<number | null>(null);
  const active = data.screens.find((s) => s.screen_id === activeId) ?? null;

  const fields: FieldDef[] = [
    { name: "branch_id", label: "Branch", type: "select", required: true,
      options: data.branches.map((b) => ({ value: String(b.branch_id), label: `${b.branch_name} (${b.city})` })) },
    { name: "screen_name", label: "Screen name", required: true },
    { name: "capacity", label: "Capacity", type: "number", min: 1, required: true },
  ];

  return (
    <div>
      <TabHeader title="Screens" addLabel="Add screen" onAdd={() => setEditing("new")} />
      <StateBox loading={loading} error={error} onRetry={reload} />
      {!loading && !error && (
        <DataTable
          rows={data.screens}
          rowKey={(s) => s.screen_id}
          columns={[
            { header: "Screen", render: (s) => <span className="font-medium">{s.screen_name}</span> },
            { header: "Branch", render: (s) => `${s.branches.branch_name}, ${s.branches.city}` },
            { header: "Capacity", render: (s) => s.capacity },
          ]}
          extra={(s) => (
            <button className="btn btn-ghost btn-sm" onClick={() => setActiveId(s.screen_id)}>
              {s.screen_id === activeId ? "Viewing seats" : "Manage seats"}
            </button>
          )}
          onEdit={setEditing}
          onDelete={setDeleting}
        />
      )}

      {active && <SeatsPanel key={active.screen_id} screen={active} />}

      {editing && (
        <FormModal
          title={editing === "new" ? "Add screen" : "Edit screen"}
          fields={fields}
          initial={editing === "new" ? undefined : {
            branch_id: String(editing.branch_id), screen_name: editing.screen_name, capacity: String(editing.capacity),
          }}
          onClose={() => setEditing(null)}
          onSubmit={async (v) => {
            const capacity = Number(v.capacity);
            if (!Number.isInteger(capacity) || capacity <= 0) return "Capacity must be a positive whole number.";
            try {
              const input = { branch_id: Number(v.branch_id), screen_name: v.screen_name.trim(), capacity };
              if (editing === "new") await createScreen(input);
              else await updateScreen(editing.screen_id, input);
              toast("success", "Screen saved.");
              await reload();
              return null;
            } catch (e) { return errMsg(e); }
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete screen?"
          message={`"${deleting.screen_name}" with all of its seats and shows will be removed. Screens with existing reservations cannot be deleted.`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            try {
              await deleteScreen(deleting.screen_id);
              if (deleting.screen_id === activeId) setActiveId(null);
              toast("success", "Screen deleted.");
              await reload();
            } catch (e) { toast("error", errMsg(e)); }
          }}
        />
      )}
    </div>
  );
}
