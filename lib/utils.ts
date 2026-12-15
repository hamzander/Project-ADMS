export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function todayISO(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function fmtDate(d: string): string {
  return new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
}

export function fmtTime(t: string): string {
  const [h, m] = t.split(":");
  const hh = Number(h);
  return `${hh % 12 || 12}:${m} ${hh >= 12 ? "PM" : "AM"}`;
}

export const fmtMoney = (n: number | string) => `Rs ${Number(n).toLocaleString("en-PK")}`;

export const seatLabel = (s: { row_label: string; seat_number: number }) => `${s.row_label}${s.seat_number}`;

export function sortSeats<T extends { row_label: string; seat_number: number }>(list: T[]): T[] {
  return [...list].sort(
    (a, b) =>
      a.row_label.length - b.row_label.length ||
      a.row_label.localeCompare(b.row_label) ||
      a.seat_number - b.seat_number
  );
}

export async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
