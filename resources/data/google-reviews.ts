/**
 * Whether the pages offer Google Business reviews.
 *
 * Off until Google approves this app for its Business Profile API: before
 * that, signing in succeeds and every request for reviews is refused. The
 * server has the same switch, `google.reviews` in `config/services.ts`. Turn
 * both on together; a test fails when they differ.
 */
export const GOOGLE_REVIEWS: boolean = false
