"use client";
import { useCallback, useState } from "react";
import { createShow, deleteShow, listShows, updateShow } from "@/lib/queries/shows";
import { listMovies } from "@/lib/queries/movies";
import { listScreens } from "@/lib/queries/screens";
import { errMsg } from "@/lib/queries/base";
import { useLoad } from "@/hooks/useLoad";
import type { Movie, ScreenRel, ShowRel } from "@/lib/types";
import FormModal, { type FieldDef } from "../FormModal";
import { ConfirmDialog, StateBox } from "../ui";
import { useToast } from "../ToastProvider";
import { DataTable, TabHeader } from "./shared";
import { fmtDate, fmtMoney, fmtTime } from "@/lib/utils";

export default function ShowsTab() {
  const { toast } = useToast();
  const load = useCallback(async () => {
    const [shows, movies, screens] = await Promise.all([listShows(), listMovies(), listScreens()]);
    return { shows, movies, screens };
  }, []);
  const { data, loading, error, reload } = useLoad(load, {
    shows: [] as ShowRel[], movies: [] as Movie[], screens: [] as ScreenRel[],
  });
  const [editing, setEditing] = useState<ShowRel | "new" | null>(null);
  const [deleting, setDeleting] = useState<ShowRel | null>(null);

  const fields: FieldDef[] = [
    { name: "movie_id", label: "Movie", type: "select", required: true,
      options: data.movies.map((m) => ({ value: String(m.movie_id), label: m.title })) },
    { name: "screen_id", label: "Screen", type: "select", required: true,
      options: data.screens.map((s) => ({ value: String(s.screen_id), label: `${s.branches.branch_name} – ${s.screen_name}` })) },
    { name: "show_date", label: "Date", type: "date", required: true },
    { name: "start_time", label: "Start time", type: "time", required: true },
    { name: "end_time", label: "End time", type: "time", required: true },
    { name: "ticket_price", label: "Ticket price (Rs)", type: "number", min: 0, step: "0.01", required: true },
  ];

  return (
    <div>
      <TabHeader title="Shows" addLabel="Schedule show" onAdd={() => setEditing("new")} />
      <StateBox loading={loading} error={error} onRetry={reload} />
      {!loading && !error && (
        <DataTable
          rows={data.shows}
          rowKey={(s) => s.show_id}
          columns={[
            { header: "Movie", render: (s) => <span className="font-medium">{s.movies.title}</span> },
            { header: "Branch", render: (s) => `${s.screens.branches.branch_name}, ${s.screens.branches.city}` },
            { header: "Screen", render: (s) => s.screens.screen_name },
            { header: "Date", render: (s) => fmtDate(s.show_date) },
            { header: "Time", render: (s) => `${fmtTime(s.start_time)} – ${fmtTime(s.end_time)}` },
            { header: "Price", render: (s) => fmtMoney(s.ticket_price) },
          ]}
          onEdit={setEditing}
          onDelete={setDeleting}
        />
      )}

      {editing && (
        <FormModal
          title={editing === "new" ? "Schedule show" : "Edit show"}
          fields={fields}
          initial={editing === "new" ? undefined : {
            movie_id: String(editing.movie_id), screen_id: String(editing.screen_id),
            show_date: editing.show_date, start_time: editing.start_time.slice(0, 5),
            end_time: editing.end_time.slice(0, 5), ticket_price: String(editing.ticket_price),
          }}
          onClose={() => setEditing(null)}
          onSubmit={async (v) => {
            if (v.end_time <= v.start_time) return "End time must be later than the start time.";
            const price = Number(v.ticket_price);
            if (Number.isNaN(price) || price < 0) return "Ticket price must be zero or more.";
            try {
              const input = {
                movie_id: Number(v.movie_id), screen_id: Number(v.screen_id), show_date: v.show_date,
                start_time: v.start_time, end_time: v.end_time, ticket_price: price,
              };
              if (editing === "new") await createShow(input);
              else await updateShow(editing.show_id, input);
              toast("success", "Show saved.");
              await reload();
              return null;
            } catch (e) { return errMsg(e); }
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete show?"
          message={`${deleting.movies.title} on ${fmtDate(deleting.show_date)} at ${fmtTime(deleting.start_time)}. Shows that already have reservations cannot be deleted.`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            try { await deleteShow(deleting.show_id); toast("success", "Show deleted."); await reload(); }
            catch (e) { toast("error", errMsg(e)); }
          }}
        />
      )}
    </div>
  );
}
