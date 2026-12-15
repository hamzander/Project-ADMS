import { supabase } from "../supabase";
import type { Movie } from "../types";
import { check, unwrap } from "./base";

export type MovieInput = Omit<Movie, "movie_id">;

export async function listMovies(): Promise<Movie[]> {
  return unwrap(await supabase.from("movies").select("*").order("title")) as Movie[];
}
export async function createMovie(input: MovieInput): Promise<void> {
  check(await supabase.from("movies").insert(input));
}
export async function updateMovie(id: number, input: MovieInput): Promise<void> {
  check(await supabase.from("movies").update(input).eq("movie_id", id));
}
export async function deleteMovie(id: number): Promise<void> {
  check(await supabase.from("movies").delete().eq("movie_id", id));
}
