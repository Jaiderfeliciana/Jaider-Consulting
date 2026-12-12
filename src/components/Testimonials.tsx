import { getApprovedReviews } from "@/lib/reviews";

// Reviews from real clients, approved in the admin (Reviews page). Hidden until there is one.
export default async function Testimonials() {
  const reviews = await getApprovedReviews();
  if (!reviews.length) return null;
  return (
    <section id="reviews" className="section testimonials">
      <div className="container">
        <div className="section-head">
          <h2 className="h2">What clients say.</h2>
          <p className="eyebrow">Reviews</p>
        </div>
        <div className="quotes">
          {reviews.slice(0, 6).map((r) => (
            <figure key={r.id} className="quote">
              <p className="quote-stars" aria-label={`${r.rating} out of 5 stars`}>{"★".repeat(r.rating)}<span>{"★".repeat(5 - r.rating)}</span></p>
              <blockquote>“{r.text}”</blockquote>
              <figcaption>
                <span className="quote-avatar" aria-hidden="true">{r.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
                <span>
                  <strong>{r.name}</strong>
                  {(r.role || r.business) && <span>{[r.role, r.business].filter(Boolean).join(", ")}</span>}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
