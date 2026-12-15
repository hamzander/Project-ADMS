import { supabase } from "../supabase";
import type { ShowRel } from "../types";
import { check, unwrap } from "./base";

const SHOW_SELECT = "*, movies(*), screens(*, branches(*))";

export interface ShowInput {
  movie_id: number; screen_id: number; show_date: string;
  start_time: string; end_time: string; ticket_price: number;
}

export async function listShows(): Promise<ShowRel[]> {
  return unwrap(
    await supabase.from("shows").select(SHOW_SELECT).order("show_date", { ascending: false }).order("start_time")
  ) as ShowRel[];
}
export async function listUpcomingShows(fromDate: string): Promise<ShowRel[]> {
  return unwrap(
    await supabase.from("shows").select(SHOW_SELECT).gte("show_date", fromDate).order("show_date").order("start_time")
  ) as ShowRel[];
}
export async function getShow(id: number): Promise<ShowRel | null> {
  return unwrap(await supabase.from("shows").select(SHOW_SELECT).eq("show_id", id).maybeSingle()) as ShowRel | null;
}
export async function createShow(input: ShowInput): Promise<void> {
  check(await supabase.from("shows").insert(input));
}
export async function updateShow(id: number, input: ShowInput): Promise<void> {
  check(await supabase.from("shows").update(input).eq("show_id", id));
}
export async function deleteShow(id: number): Promise<void> {
  check(await supabase.from("shows").delete().eq("show_id", id));
}
