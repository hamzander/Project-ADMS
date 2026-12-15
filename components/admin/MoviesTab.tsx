"use client";
import { useState } from "react";
import { createMovie, deleteMovie, listMovies, updateMovie } from "@/lib/queries/movies";
import { errMsg } from "@/lib/queries/base";
import { useLoad } from "@/hooks/useLoad";
import type { Movie } from "@/lib/types";
import FormModal, { type FieldDef } from "../FormModal";
import { ConfirmDialog, StateBox } from "../ui";
import { useToast } from "../ToastProvider";
import { DataTable, TabHeader } from "./shared";
import { fmtDate } from "@/lib/utils";

const fields: FieldDef[] = [
  { name: "title", label: "Title", required: true },
  { name: "genre", label: "Genre", placeholder: "Action / Sci-Fi" },
  { name: "duration", label: "Duration (minutes)", type: "number", min: 1, required: true },
  { name: "release_date", label: "Release date", type: "date" },
  { name: "description", label: "Description", type: "textarea" },
];

export default function MoviesTab() {
  const { toast } = useToast();
  const { data, loading, error, reload } = useLoad(listMovies, [] as Movie[]);
  const [editing, setEditing] = useState<Movie | "new" | null>(null);
  const [deleting, setDeleting] = useState<Movie | null>(null);

  return (
    <div>
      <TabHeader title="Movies" addLabel="Add movie" onAdd={() => setEditing("new")} />
      <StateBox loading={loading} error={error} onRetry={reload} />
      {!loading && !error && (
        <DataTable
          rows={data}
          rowKey={(m) => m.movie_id}
          columns={[
            { header: "Title", render: (m) => <span className="font-medium">{m.title}</span> },
            { header: "Genre", render: (m) => m.genre ?? "—" },
            { header: "Duration", render: (m) => `${m.duration} min` },
            { header: "Release", render: (m) => (m.release_date ? fmtDate(m.release_date) : "—") },
          ]}
          onEdit={setEditing}
          onDelete={setDeleting}
        />
      )}

      {editing && (
        <FormModal
          title={editing === "new" ? "Add movie" : "Edit movie"}
          fields={fields}
          initial={editing === "new" ? undefined : {
            title: editing.title, genre: editing.genre ?? "", duration: String(editing.duration),
            release_date: editing.release_date ?? "", description: editing.description ?? "",
          }}
          onClose={() => setEditing(null)}
          onSubmit={async (v) => {
            try {
              const duration = Number(v.duration);
              if (!Number.isInteger(duration) || duration <= 0) return "Duration must be a positive whole number of minutes.";
              const input = {
                title: v.title.trim(), genre: v.genre.trim() || null, duration,
                release_date: v.release_date || null, description: v.description.trim() || null,
              };
              if (editing === "new") await createMovie(input);
              else await updateMovie(editing.movie_id, input);
              toast("success", "Movie saved.");
              await reload();
              return null;
            } catch (e) { return errMsg(e); }
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete movie?"
          message={`"${deleting.title}" and its scheduled shows will be removed. Movies with existing reservations cannot be deleted.`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            try { await deleteMovie(deleting.movie_id); toast("success", "Movie deleted."); await reload(); }
            catch (e) { toast("error", errMsg(e)); }
          }}
        />
      )}
    </div>
  );
}
