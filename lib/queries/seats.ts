import { supabase } from "../supabase";
import type { Seat } from "../types";
import { sortSeats } from "../utils";
import { check, unwrap } from "./base";

export interface SeatInput { row_label: string; seat_number: number; seat_type: string }

export async function listSeatsByScreen(screenId: number): Promise<Seat[]> {
  const rows = unwrap(await supabase.from("seats").select("*").eq("screen_id", screenId)) as Seat[];
  return sortSeats(rows);
}
export async function createSeat(screenId: number, input: SeatInput): Promise<void> {
  check(await supabase.from("seats").insert({ screen_id: screenId, ...input }));
}
export async function updateSeat(id: number, input: SeatInput): Promise<void> {
  check(await supabase.from("seats").update(input).eq("seat_id", id));
}
export async function deleteSeat(id: number): Promise<void> {
  check(await supabase.from("seats").delete().eq("seat_id", id));
}

/** Generates rows fromRow..toRow (single letters) x seats 1..perRow. Existing seats are skipped. */
export async function batchCreateSeats(
  screenId: number, fromRow: string, toRow: string, perRow: number, seatType: string
): Promise<number> {
  const rows: { screen_id: number; row_label: string; seat_number: number; seat_type: string }[] = [];
  for (let c = fromRow.charCodeAt(0); c <= toRow.charCodeAt(0); c++) {
    for (let n = 1; n <= perRow; n++) {
      rows.push({ screen_id: screenId, row_label: String.fromCharCode(c), seat_number: n, seat_type: seatType });
    }
  }
  check(
    await supabase
      .from("seats")
      .upsert(rows, { onConflict: "screen_id,row_label,seat_number", ignoreDuplicates: true })
  );
  return rows.length;
}
