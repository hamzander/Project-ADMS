"use client";
import Link from "next/link";
import { useCallback, useState } from "react";
import { cancelReservation, listCustomerReservations } from "@/lib/queries/reservations";
import { errMsg } from "@/lib/queries/base";
import { useLoad } from "@/hooks/useLoad";
import { useCustomer } from "@/components/CustomerProvider";
import { useToast } from "@/components/ToastProvider";
import CustomerSelect from "@/components/CustomerSelect";
import { ConfirmDialog, StateBox, StatusBadge } from "@/components/ui";
import type { ReservationDetail } from "@/lib/types";
import { fmtDate, fmtMoney, fmtTime, seatLabel, sortSeats } from "@/lib/utils";

export default function MyBookingsPage() {
  const { selected } = useCustomer();
  const { toast } = useToast();
  const customerId = selected?.customer_id ?? null;
  const load = useCallback(
    async (): Promise<ReservationDetail[]> => (customerId === null ? [] : listCustomerReservations(customerId)),
    [customerId]
  );
  const { data, loading, error, reload } = useLoad(load, [] as ReservationDetail[]);
  const [cancelling, setCancelling] = useState<ReservationDetail | null>(null);

  return (
    <div>
      <h1 className="font-display text-3xl text-zinc-50">My bookings</h1>
      <div className="mt-4 max-w-sm"><span className="label">Viewing bookings for</span><CustomerSelect /></div>

      <div className="mt-6">
        {!selected && <p className="py-10 text-zinc-500">Choose a customer above to see their reservations.</p>}
        {selected && (
          <>
            <StateBox loading={loading} error={error} onRetry={reload} />
            {!loading && !error && data.length === 0 && (
              <p className="py-10 text-zinc-500">
                No bookings yet for {selected.full_name}. <Link href="/" className="text-amber-300 underline">Browse movies</Link>
              </p>
            )}
            <div className="grid gap-4 lg:grid-cols-2">
              {!loading && !error && data.map((r) => {
                const labels = sortSeats(r.reservation_seats.map((x) => x.seats)).map(seatLabel).join(", ");
                return (
                  <article key={r.reservation_id} className="card p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-xl text-zinc-50">{r.shows.movies.title}</h2>
                        <p className="text-sm text-zinc-400">{r.shows.screens.branches.branch_name}, {r.shows.screens.branches.city} · {r.shows.screens.screen_name}</p>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <div><dt className="text-zinc-500">Show</dt><dd>{fmtDate(r.shows.show_date)}, {fmtTime(r.shows.start_time)}</dd></div>
                      <div><dt className="text-zinc-500">Seats</dt><dd>{labels || "Released"}</dd></div>
                      <div><dt className="text-zinc-500">Total</dt><dd className="text-amber-300">{fmtMoney(r.total_amount)}</dd></div>
                      <div><dt className="text-zinc-500">Reservation</dt><dd>#{r.reservation_id}</dd></div>
                    </dl>
                    {r.status !== "CANCELLED" && (
                      <button className="btn btn-ghost btn-sm mt-4" onClick={() => setCancelling(r)}>Cancel reservation</button>
                    )}
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>

      {cancelling && (
        <ConfirmDialog
          title="Cancel this reservation?"
          message={`${cancelling.shows.movies.title} on ${fmtDate(cancelling.shows.show_date)}. Your seats will be released for other customers.`}
          confirmLabel="Cancel reservation"
          onClose={() => setCancelling(null)}
          onConfirm={async () => {
            try {
              await cancelReservation(cancelling.reservation_id);
              toast("success", "Reservation cancelled. The seats are available again.");
              await reload();
            } catch (e) {
              toast("error", errMsg(e));
            }
          }}
        />
      )}
    </div>
  );
}
