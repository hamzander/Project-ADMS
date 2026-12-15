export interface Customer { customer_id: number; full_name: string; email: string; phone_number: string | null }
export interface Branch { branch_id: number; branch_name: string; address: string; city: string; contact_number: string | null }
export interface Screen { screen_id: number; branch_id: number; screen_name: string; capacity: number }
export interface Seat { seat_id: number; screen_id: number; row_label: string; seat_number: number; seat_type: string }
export interface Movie { movie_id: number; title: string; genre: string | null; duration: number; release_date: string | null; description: string | null }
export interface Show {
  show_id: number; movie_id: number; screen_id: number;
  show_date: string; start_time: string; end_time: string; ticket_price: number;
}
export interface Reservation {
  reservation_id: number; customer_id: number; show_id: number;
  booking_date: string; status: string; total_amount: number;
}

export type ScreenRel = Screen & { branches: Branch };
export type ShowRel = Show & { movies: Movie; screens: ScreenRel };
export type SeatLite = { row_label: string; seat_number: number };
export type ReservationDetail = Reservation & {
  customers: { full_name: string; email: string };
  shows: {
    show_date: string; start_time: string; end_time: string;
    movies: { title: string };
    screens: { screen_name: string; branches: { branch_name: string; city: string } };
  };
  reservation_seats: { seat_id: number; seats: SeatLite }[];
};
