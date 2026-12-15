"use client";
import { useState } from "react";
import BranchesTab from "@/components/admin/BranchesTab";
import ScreensSeatsTab from "@/components/admin/ScreensSeatsTab";
import MoviesTab from "@/components/admin/MoviesTab";
import ShowsTab from "@/components/admin/ShowsTab";
import ReservationsTab from "@/components/admin/ReservationsTab";
import { cx } from "@/lib/utils";

const TABS = [
  { id: "branches", label: "Branches" },
  { id: "screens", label: "Screens & seats" },
  { id: "movies", label: "Movies" },
  { id: "shows", label: "Shows" },
  { id: "reservations", label: "All reservations" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export default function AdminPage() {
  const [tab, setTab] = useState<TabId>("branches");
  return (
    <div>
      <h1 className="font-display text-3xl text-zinc-50">Admin dashboard</h1>
      <div className="mt-4 flex flex-wrap gap-1 border-b border-zinc-800" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cx(
              "-mb-px rounded-t-md border-b-2 px-4 py-2 text-sm",
              tab === t.id ? "border-red-500 text-zinc-50" : "border-transparent text-zinc-400 hover:text-zinc-200"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {tab === "branches" && <BranchesTab />}
        {tab === "screens" && <ScreensSeatsTab />}
        {tab === "movies" && <MoviesTab />}
        {tab === "shows" && <ShowsTab />}
        {tab === "reservations" && <ReservationsTab />}
      </div>
    </div>
  );
}
