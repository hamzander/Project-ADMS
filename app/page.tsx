"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { listMovies } from "@/lib/queries/movies";
import { listUpcomingShows } from "@/lib/queries/shows";
import { useLoad } from "@/hooks/useLoad";
import { StateBox } from "@/components/ui";
import type { Branch, Movie, ShowRel } from "@/lib/types";
import { fmtDate, fmtMoney, fmtTime, todayISO } from "@/lib/utils";

async function loadHome() {
  const [movies, shows] = await Promise.all([listMovies(), listUpcomingShows(todayISO())]);
  return { movies, shows };
}

function MovieCard({ movie, shows }: { movie: Movie; shows: ShowRel[] }) {
  const groups = new Map<number, { branch: Branch; shows: ShowRel[] }>();
  shows.forEach((s) => {
    const b = s.screens.branches;
    const g = groups.get(b.branch_id) ?? { branch: b, shows: [] };
    g.shows.push(s);
    groups.set(b.branch_id, g);
  });
  const ordered = Array.from(groups.values()).sort(
    (a, b) => a.branch.city.localeCompare(b.branch.city) || a.branch.branch_name.localeCompare(b.branch.branch_name)
  );

  return (
    <article className="card flex flex-col p-5">
      <header>
        <h2 className="font-display text-2xl text-zinc-50">{movie.title}</h2>
        <p className="mt-1 text-sm text-zinc-400">
          {[movie.genre, `${movie.duration} min`, movie.release_date ? `Released ${fmtDate(movie.release_date)}` : null]
            .filter(Boolean).join(" · ")}
        </p>
      </header>
      {movie.description && <p className="mt-3 text-sm leading-relaxed text-zinc-300">{movie.description}</p>}

      <div className="mt-4 space-y-4 border-t border-zinc-800 pt-4">
        {ordered.length === 0 && <p className="text-sm text-zinc-500">No upcoming shows match your filters.</p>}
        {ordered.map(({ branch, shows: list }) => (
          <section key={branch.branch_id}>
            <h3 className="text-sm font-medium text-amber-300">{branch.branch_name}, {branch.city}</h3>
            <ul className="mt-2 space-y-2">
              {list.map((s) => (
                <li key={s.show_id} className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-zinc-950/60 px-3 py-2 text-sm">
                  <span>
                    <span className="font-medium text-zinc-100">{fmtDate(s.show_date)}</span>{" "}
                    <span className="text-zinc-300">{fmtTime(s.start_time)} – {fmtTime(s.end_time)}</span>
                    <span className="block text-xs text-zinc-500">{s.screens.screen_name} · {fmtMoney(s.ticket_price)} per seat</span>
                  </span>
                  <Link href={`/book/${s.show_id}`} className="btn btn-red btn-sm">Select seats</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}

export default function HomePage() {
  const { data, loading, error, reload } = useLoad(loadHome, { movies: [] as Movie[], shows: [] as ShowRel[] });
  const [q, setQ] = useState("");
  const [genre, setGenre] = useState("");
  const [city, setCity] = useState("");
  const [branch, setBranch] = useState("");

  const genres = useMemo(
    () => Array.from(new Set(data.movies.map((m) => m.genre).filter((g): g is string => Boolean(g)))).sort(),
    [data.movies]
  );
  const cities = useMemo(
    () => Array.from(new Set(data.shows.map((s) => s.screens.branches.city))).sort(),
    [data.shows]
  );
  const branches = useMemo(() => {
    const m = new Map<number, Branch>();
    data.shows.forEach((s) => { if (!city || s.screens.branches.city === city) m.set(s.screens.branches.branch_id, s.screens.branches); });
    return Array.from(m.values()).sort((a, b) => a.branch_name.localeCompare(b.branch_name));
  }, [data.shows, city]);

  const visible = useMemo(() => {
    const showsOk = data.shows.filter((s) => {
      const b = s.screens.branches;
      return (!city || b.city === city) && (!branch || String(b.branch_id) === branch);
    });
    const locationFilter = Boolean(city || branch);
    return data.movies
      .filter((m) => (!q || m.title.toLowerCase().includes(q.toLowerCase())) && (!genre || m.genre === genre))
      .map((m) => ({ movie: m, shows: showsOk.filter((s) => s.movie_id === m.movie_id) }))
      .filter((x) => !locationFilter || x.shows.length > 0);
  }, [data, q, genre, city, branch]);

  return (
    <div>
      <h1 className="font-display text-3xl text-zinc-50">Now showing</h1>
      <p className="mt-1 text-sm text-zinc-400">Pick a movie, choose a branch and showtime, then select your seats.</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input className="input" placeholder="Search movies" aria-label="Search movies" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" aria-label="Genre" value={genre} onChange={(e) => setGenre(e.target.value)}>
          <option value="">All genres</option>
          {genres.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <select className="input" aria-label="City" value={city} onChange={(e) => { setCity(e.target.value); setBranch(""); }}>
          <option value="">All cities</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="input" aria-label="Branch" value={branch} onChange={(e) => setBranch(e.target.value)}>
          <option value="">All branches</option>
          {branches.map((b) => <option key={b.branch_id} value={b.branch_id}>{b.branch_name}</option>)}
        </select>
      </div>

      <div className="mt-6">
        <StateBox loading={loading} error={error} onRetry={reload} />
        {!loading && !error && visible.length === 0 && (
          <p className="py-10 text-center text-zinc-500">No movies match your filters. Try clearing a filter.</p>
        )}
        {!loading && !error && (
          <div className="grid gap-5 lg:grid-cols-2">
            {visible.map((x) => <MovieCard key={x.movie.movie_id} movie={x.movie} shows={x.shows} />)}
          </div>
        )}
      </div>
    </div>
  );
}
