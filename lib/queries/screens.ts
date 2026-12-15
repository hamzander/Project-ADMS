import { supabase } from "../supabase";
import type { ScreenRel } from "../types";
import { check, unwrap } from "./base";

export interface ScreenInput { branch_id: number; screen_name: string; capacity: number }

export async function listScreens(): Promise<ScreenRel[]> {
  return unwrap(
    await supabase.from("screens").select("*, branches(*)").order("branch_id").order("screen_name")
  ) as ScreenRel[];
}
export async function createScreen(input: ScreenInput): Promise<void> {
  check(await supabase.from("screens").insert(input));
}
export async function updateScreen(id: number, input: ScreenInput): Promise<void> {
  check(await supabase.from("screens").update(input).eq("screen_id", id));
}
export async function deleteScreen(id: number): Promise<void> {
  check(await supabase.from("screens").delete().eq("screen_id", id));
}
