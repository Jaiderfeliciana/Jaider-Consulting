import "server-only";
import { unstable_cache } from "next/cache";
import { getReviews, isDbConfigured, type Review } from "@/lib/admin/data";

export type PublicReview = Pick<Review, "id" | "name" | "business" | "role" | "rating" | "text">;

// Approved reviews for the homepage. Cached for an hour so the homepage stays fast; approving or
// hiding a review in the admin refreshes it straight away.
export const getApprovedReviews = unstable_cache(
  async (): Promise<PublicReview[]> => {
    if (!isDbConfigured()) return [];
    try {
      return (await getReviews())
        .filter((r) => r.status === "approved")
        .map(({ id, name, business, role, rating, text }) => ({ id, name, business, role, rating, text }));
    } catch {
      return []; // the homepage must never break because of the database
    }
  },
  ["approved-reviews"],
  { revalidate: 3600, tags: ["reviews"] },
);
