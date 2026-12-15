import { supabase } from "../supabase";
import type { ReservationDetail } from "../types";
import { check, unwrap } from "./base";

const DETAIL_SELECT =
  "*, customers(full_name, email), " +
  "shows!show_id(show_date, start_time, end_time, movies(title), screens(screen_name, branches(branch_name, city))), " +
  "reservation_seats(seat_id, seats!seat_id(row_label, seat_number))";

/** Seat ids already taken for a show (ignores cancelled reservations). */
export async function listBookedSeatIds(showId: number): Promise<number[]> {
  const active = unwrap(
    await supabase.from("reservations").select("reservation_id").eq("show_id", showId).neq("status", "CANCELLED")
  ) as { reservation_id: number }[];
  const activeIds = new Set(active.map((r) => r.reservation_id));
  const taken = unwrap(
    await supabase.from("reservation_seats").select("reservation_id, seat_id").eq("show_id", showId)
  ) as { reservation_id: number; seat_id: number }[];
  return taken.filter((t) => activeIds.has(t.reservation_id)).map((t) => t.seat_id);
}

/**
 * Creates a reservation and its seats. If the seat insert fails (e.g. the UNIQUE
 * (show_id, seat_id) constraint because someone else booked first) the reservation row
 * is deleted again and the original error is re-thrown.
 */
export async function createReservationWithSeats(args: {
  customerId: number; showId: number; seatIds: number[]; ticketPrice: number;
}): Promise<{ reservation_id: number }> {
  const { customerId, showId, seatIds, ticketPrice } = args;
  const res = unwrap(
    await supabase
      .from("reservations")
      .insert({
        customer_id: customerId, show_id: showId, status: "CONFIRMED",
        total_amount: seatIds.length * ticketPrice,
      })
      .select("reservation_id")
      .single()
  ) as { reservation_id: number };

  const seatRes = await supabase.from("reservation_seats").insert(
    seatIds.map((seat_id) => ({
      reservation_id: res.reservation_id, seat_id, show_id: showId, ticket_price: ticketPrice,
    }))
  );
  if (seatRes.error) {
    await supabase.from("reservations").delete().eq("reservation_id", res.reservation_id); // roll back
    check(seatRes);
  }
  return res;
}

export async function listCustomerReservations(customerId: number): Promise<ReservationDetail[]> {
  return unwrap(
    await supabase.from("reservations").select(DETAIL_SELECT).eq("customer_id", customerId)
      .order("booking_date", { ascending: false })
  ) as unknown as ReservationDetail[];
}
export async function listAllReservations(): Promise<ReservationDetail[]> {
  return unwrap(
    await supabase.from("reservations").select(DETAIL_SELECT).order("booking_date", { ascending: false })
  ) as unknown as ReservationDetail[];
}

/** Marks as CANCELLED and frees the seats. */
export async function cancelReservation(id: number): Promise<void> {
  check(await supabase.from("reservations").update({ status: "CANCELLED" }).eq("reservation_id", id));
  check(await supabase.from("reservation_seats").delete().eq("reservation_id", id));
}
export async function deleteReservation(id: number): Promise<void> {
  check(await supabase.from("reservation_seats").delete().eq("reservation_id", id));
  check(await supabase.from("reservations").delete().eq("reservation_id", id));
}
