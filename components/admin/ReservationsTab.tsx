"use client";
import { useMemo, useState } from "react";
import { cancelReservation, deleteReservation, listAllReservations } from "@/lib/queries/reservations";
import { errMsg } from "@/lib/queries/base";
import { useLoad } from "@/hooks/useLoad";
import type { ReservationDetail } from "@/lib/types";
import { ConfirmDialog, StateBox, StatusBadge } from "../ui";
import { useToast } from "../ToastProvider";
import { DataTable, TabHeader } from "./shared";
import { fmtDate, fmtMoney, fmtTime, seatLabel, sortSeats } from "@/lib/utils";

export default function ReservationsTab() {
  const { toast } = useToast();
  const { data, loading, error, reload } = useLoad(listAllReservations, [] as ReservationDetail[]);
  const [status, setStatus] = useState("ALL");
  const [cancelling, setCancelling] = useState<ReservationDetail | null>(null);
  const [deleting, setDeleting] = useState<ReservationDetail | null>(null);

  const rows = useMemo(() => data.filter((r) => status === "ALL" || r.status === status), [data, status]);

  return (
    <div>
      <TabHeader title="All reservations">
        <select className="input w-40" aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="ALL">All statuses</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="PENDING">Pending</option>
        </select>
      </TabHeader>
      <StateBox loading={loading} error={error} onRetry={reload} />
      {!loading && !error && (
        <DataTable
          rows={rows}
          rowKey={(r) => r.reservation_id}
          columns={[
            { header: "#", render: (r) => r.reservation_id },
            { header: "Customer", render: (r) => (<><span className="font-medium">{r.customers.full_name}</span><span className="block text-xs text-zinc-500">{r.customers.email}</span></>) },
            { header: "Movie", render: (r) => r.shows.movies.title },
            { header: "Branch / screen", render: (r) => `${r.shows.screens.branches.branch_name} · ${r.shows.screens.screen_name}` },
            { header: "Show", render: (r) => `${fmtDate(r.shows.show_date)}, ${fmtTime(r.shows.start_time)}` },
            { header: "Seats", render: (r) => sortSeats(r.reservation_seats.map((x) => x.seats)).map(seatLabel).join(", ") || "—" },
            { header: "Total", render: (r) => fmtMoney(r.total_amount) },
            { header: "Status", render: (r) => <StatusBadge status={r.status} /> },
          ]}
          extra={(r) => r.status !== "CANCELLED" ? (
            <button className="btn btn-ghost btn-sm" onClick={() => setCancelling(r)}>Cancel</button>
          ) : null}
          onDelete={setDeleting}
        />
      )}

      {cancelling && (
        <ConfirmDialog
          title="Cancel reservation?"
          message={`Reservation #${cancelling.reservation_id} will be marked as cancelled and its seats released.`}
          confirmLabel="Cancel reservation"
          onClose={() => setCancelling(null)}
          onConfirm={async () => {
            try { await cancelReservation(cancelling.reservation_id); toast("success", "Reservation cancelled."); await reload(); }
            catch (e) { toast("error", errMsg(e)); }
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete reservation?"
          message={`Reservation #${deleting.reservation_id} and its seat records will be permanently removed.`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            try { await deleteReservation(deleting.reservation_id); toast("success", "Reservation deleted."); await reload(); }
            catch (e) { toast("error", errMsg(e)); }
          }}
        />
      )}
    </div>
  );
}
