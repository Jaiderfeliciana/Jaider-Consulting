import { NotConnected, PageHead } from "@/components/admin/Bits";
import ConfirmButton from "@/components/admin/ConfirmButton";
import ReviewLink from "@/components/admin/ReviewLink";
import { getReviews, type Review } from "@/lib/admin/data";
import { fromDb } from "@/lib/admin/load";
import { shortDate, dayKey } from "@/lib/admin/dates";
import { siteUrl } from "@/lib/seo";
import { removeReview, setReviewStatus } from "@/app/admin/actions";

const label: Record<Review["status"], string> = { pending: "Waiting for approval", approved: "On the website", hidden: "Hidden" };

function StatusButton({ id, status, children, primary }: { id: string; status: Review["status"]; children: React.ReactNode; primary?: boolean }) {
  return (
    <form action={setReviewStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className={primary ? "a-btn a-btn-primary" : "a-btn a-btn-ghost"}>{children}</button>
    </form>
  );
}

// Testimonials: clients leave a review on /review, and it appears on the homepage after approval here.
export default async function ReviewsPage() {
  const res = await fromDb(getReviews);
  if (!("data" in res)) {
    return <><PageHead icon="star" title="Reviews" /><NotConnected what="The database" error={"error" in res ? res.error : undefined} /></>;
  }
  const reviews = res.data;
  const pending = reviews.filter((r) => r.status === "pending").length;
  const live = reviews.filter((r) => r.status === "approved").length;
  return (
    <>
      <PageHead icon="star" title="Reviews" sub={`${live} on the website · ${pending} waiting for approval`} />
      <div className="card">
        <h2>Ask a client for a review</h2>
        <p className="muted">Send this link after a project. Their review only shows on your homepage after you approve it below.</p>
        <ReviewLink link={`${siteUrl}/review`} />
      </div>
      <div className="card">
        <h2>All reviews</h2>
        {reviews.length === 0 && <p className="muted">No reviews yet. Send the link above to a happy client.</p>}
        <div className="review-list">
          {reviews.map((r) => (
            <article key={r.id} className={`review-item is-${r.status}`}>
              <div className="review-top">
                <span className="review-stars" aria-label={`${r.rating} out of 5 stars`}>{"★".repeat(r.rating)}<span>{"★".repeat(5 - r.rating)}</span></span>
                <span className={`review-status is-${r.status}`}>{label[r.status]}</span>
              </div>
              <p className="review-body">“{r.text}”</p>
              <p className="review-who"><strong>{r.name}</strong>{[r.role, r.business].filter(Boolean).length > 0 && ` · ${[r.role, r.business].filter(Boolean).join(", ")}`} · {shortDate(dayKey(new Date(r.createdAt)))}</p>
              <div className="review-actions">
                {r.status !== "approved" && <StatusButton id={r.id} status="approved" primary>Show on website</StatusButton>}
                {r.status === "approved" && <StatusButton id={r.id} status="hidden">Hide from website</StatusButton>}
                <form action={removeReview}>
                  <input type="hidden" name="id" value={r.id} />
                  <ConfirmButton message="Delete this review for good?">Delete</ConfirmButton>
                </form>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
