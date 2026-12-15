import { supabase } from "../supabase";
import type { Customer } from "../types";
import { check, unwrap } from "./base";
import { sha256Hex } from "../utils";

const COLS = "customer_id, full_name, email, phone_number";

export async function listCustomers(): Promise<Customer[]> {
  return unwrap(await supabase.from("customers").select(COLS).order("full_name")) as Customer[];
}

export async function createCustomer(input: {
  full_name: string; email: string; password: string; phone_number: string | null;
}): Promise<Customer> {
  const password_hash = await sha256Hex(input.password);
  const res = await supabase
    .from("customers")
    .insert({ full_name: input.full_name, email: input.email, password_hash, phone_number: input.phone_number })
    .select(COLS)
    .single();
  return unwrap(res) as Customer;
}

export async function deleteCustomer(id: number): Promise<void> {
  check(await supabase.from("customers").delete().eq("customer_id", id));
}
