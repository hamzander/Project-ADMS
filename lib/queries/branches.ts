import { supabase } from "../supabase";
import type { Branch } from "../types";
import { check, unwrap } from "./base";

export type BranchInput = Omit<Branch, "branch_id">;

export async function listBranches(): Promise<Branch[]> {
  return unwrap(await supabase.from("branches").select("*").order("city").order("branch_name")) as Branch[];
}
export async function createBranch(input: BranchInput): Promise<void> {
  check(await supabase.from("branches").insert(input));
}
export async function updateBranch(id: number, input: BranchInput): Promise<void> {
  check(await supabase.from("branches").update(input).eq("branch_id", id));
}
export async function deleteBranch(id: number): Promise<void> {
  check(await supabase.from("branches").delete().eq("branch_id", id));
}
