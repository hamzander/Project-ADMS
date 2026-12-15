"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getShow } from "@/lib/queries/shows";
import { listSeatsByScreen } from "@/lib/queries/seats";
import { createReservationWithSeats, listBookedSeatIds } from "@/lib/queries/reservations";
import { QueryError, errMsg } from "@/lib/queries/base";
import type { Seat, ShowRel } from "@/lib/types";
import { StateBox } from "@/components/ui";
import CustomerSelect from "@/components/CustomerSelect";
import { useCustomer } from "@/components/CustomerProvider";
import { useToast } from "@/components/ToastProvider";
import { cx, fmtDate, fmtMoney, fmtTime, seatLabel } from "@/lib/utils";

export default function BookPage() {
  const params = useParams<{ showId: string }>();
  const showId = Number(params.showId);
  const router = useRouter();
  const { toast } = useToast();
  const { selected } = useCustomer();

  const [show, setShow] = useState<ShowRel | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [booked, setBooked] = useState<Set<number>>(new Set());
  const [picked, setPicked] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      setError(null);
      const s = await getShow(showId);
      if (!s) throw new Error("This show does not exist.");
      const [seatList, bookedIds] = await Promise.all([listSeatsByScreen(s.screen_id), listBookedSeatIds(showId)]);
      setShow(s);
      setSeats(seatList);
      setBooked(new Set(bookedIds));
      setPicked((p) => p.filter((id) => !bookedIds.includes(id)));
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [showId]);

  useEffect(() => { void loadAll(); }, [loadAll]);

  const rows = useMemo(() => {
    const m = new Map<string, Seat[]>();
    seats.forEach((s) => m.set(s.row_label, [...(m.get(s.row_label) ?? []), s]));
    return Array.from(m.entries())
      .sort((a, b) => a[0].length - b[0].length || a[0].localeCompare(b[0]))
      .map(([label, list]) => ({ label, list: list.sort((a, b) => a.seat_number - b.seat_number) }));
  }, [seats]);

  const pickedSeats = useMemo(
    () => seats.filter((s) => picked.includes(s.seat_id))
      .sort((a, b) => a.row_label.localeCompare(b.row_label) || a.seat_number - b.seat_number),
    [seats, picked]
  );
  const price = show ? Number(show.ticket_price) : 0;
  const total = pickedSeats.length * price;

  const toggle = (id: number) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const confirm = async () => {
    if (!show) return;
    if (!selected) { toast("error", "Choose or create a customer before booking."); return; }
    if (picked.length === 0) return;
    setSubmitting(true);
    try {
      const res = await createReservationWithSeats({
        customerId: selected.customer_id, showId, seatIds: picked, ticketPrice: price,
      });
      toast("success", `Booking confirmed. Your reservation number is #${res.reservation_id}.`);
      router.push("/my-bookings");
    } catch (e) {
      if (e instanceof QueryError && e.code === "23505") {
        toast("error", "One or more of your seats were just booked by someone else. The seat map has been refreshed. Please pick again.");
        await loadAll();
      } else {
        toast("error", errMsg(e));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const seatClass = (s: Seat) => {
    if (booked.has(s.seat_id)) return "cursor-not-allowed border-zinc-800 bg-zinc-800 text-zinc-600 line-through";
    if (picked.includes(s.seat_id)) return "border-red-400 bg-red-600 text-white";
    if (s.seat_type === "VIP") return "border-amber-500 bg-amber-500/20 text-amber-200 hover:bg-amber-500/40";
    if (s.seat_type === "Recliner") return "border-fuchsia-500 bg-fuchsia-500/20 text-fuchsia-200 hover:bg-fuchsia-500/40";
    return "border-zinc-600 bg-zinc-800 text-zinc-100 hover:border-zinc-400";
  };

  return (
    <div>
      <Link href="/" className="text-sm text-zinc-400 hover:text-amber-300">← Back to movies</Link>
      <StateBox loading={loading} error={error} onRetry={loadAll} />

      {show && !loading && !error && (
        <>
          <div className="mt-3">
            <h1 className="font-display text-3xl text-zinc-50">{show.movies.title}</h1>
            <p className="mt-1 text-sm text-zinc-400">
              {show.screens.branches.branch_name}, {show.screens.branches.city} · {show.screens.screen_name} ·{" "}
              {fmtDate(show.show_date)}, {fmtTime(show.start_time)} – {fmtTime(show.end_time)}
            </p>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
            <section className="card overflow-x-auto p-5">
              <div className="mx-auto mb-8 w-4/5 min-w-[16rem] rounded-b-full border-t-4 border-amber-400/70 pt-1 text-center text-xs text-zinc-500">
                Screen
              </div>
              {rows.length === 0 && <p className="py-6 text-center text-zinc-500">No seats have been set up for this screen yet.</p>}
              <div className="space-y-2">
                {rows.map((r) => (
                  <div key={r.label} className="flex items-center justify-center gap-2">
                    <span className="w-6 text-center text-sm font-medium text-zinc-400">{r.label}</span>
                    <div className="flex flex-wrap justify-center gap-1.5">
                      {r.list.map((s) => (
                        <button
                          key={s.seat_id}
                          disabled={booked.has(s.seat_id)}
                          onClick={() => toggle(s.seat_id)}
                          title={`${seatLabel(s)} · ${s.seat_type}${booked.has(s.seat_id) ? " (booked)" : ""}`}
                          aria-pressed={picked.includes(s.seat_id)}
                          aria-label={`Seat ${seatLabel(s)}, ${s.seat_type}${booked.has(s.seat_id) ? ", booked" : ""}`}
                          className={cx("h-9 w-9 rounded-t-lg border text-xs font-medium transition-colors", seatClass(s))}
                        >
                          {s.seat_number}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <ul className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-zinc-400">
                {[
                  ["Standard", "border-zinc-600 bg-zinc-800"],
                  ["VIP", "border-amber-500 bg-amber-500/20"],
                  ["Recliner", "border-fuchsia-500 bg-fuchsia-500/20"],
                  ["Selected", "border-red-400 bg-red-600"],
                  ["Booked", "border-zinc-800 bg-zinc-800 opacity-50"],
                ].map(([label, cls]) => (
                  <li key={label} className="flex items-center gap-2">
                    <span className={cx("inline-block h-4 w-4 rounded-t border", cls)} />{label}
                  </li>
                ))}
              </ul>
            </section>

            <aside className="card h-fit space-y-4 p-5 lg:sticky lg:top-24">
              <h2 className="font-display text-xl text-zinc-50">Your booking</h2>
              <div>
                <span className="label">Booking as</span>
                <CustomerSelect />
              </div>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-zinc-400">Seats</dt>
                  <dd className="text-right font-medium text-zinc-100">
                    {pickedSeats.length ? pickedSeats.map(seatLabel).join(", ") : "None selected"}
                  </dd>
                </div>
                <div className="flex justify-between"><dt className="text-zinc-400">Price per ticket</dt><dd>{fmtMoney(price)}</dd></div>
                <div className="flex justify-between border-t border-zinc-800 pt-2 text-base">
                  <dt className="text-zinc-300">Total</dt><dd className="font-semibold text-amber-300">{fmtMoney(total)}</dd>
                </div>
              </dl>
              <button className="btn btn-red w-full" disabled={submitting || picked.length === 0 || !selected} onClick={confirm}>
                {submitting ? "Booking…" : "Confirm booking"}
              </button>
              {!selected && <p className="text-xs text-zinc-500">Choose or create a customer to enable booking.</p>}
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
