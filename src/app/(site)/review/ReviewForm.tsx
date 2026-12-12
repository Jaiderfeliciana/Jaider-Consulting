"use client";

import { startTransition, useActionState, useState } from "react";
import { submitReview } from "./actions";

export default function ReviewForm() {
  const [state, action, pending] = useActionState(submitReview, { error: "", done: false });
  const [rating, setRating] = useState(0);

  if (state.done) {
    return (
      <div className="sign-form review-done" role="status">
        <h2>Thank you!</h2>
        <p>Your review was sent. It will appear on the website once Jaider has checked it.</p>
        <a href="/" className="btn btn-primary">Back to the website</a>
      </div>
    );
  }

  // Submitting through onSubmit (not the form's action) keeps what was typed if there's an error.
  return (
    <form className="sign-form" onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); startTransition(() => action(d)); }}>
      <fieldset className="stars">
        <legend>Your rating</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={n <= rating ? "on" : undefined}>
            <input type="radio" name="rating" value={n} required onChange={() => setRating(n)} />
            <span aria-hidden="true">★</span>
            <span className="sr-only">{n} star{n > 1 ? "s" : ""}</span>
          </label>
        ))}
      </fieldset>
      <label className="review-text">Your review
        <textarea name="text" required minLength={20} maxLength={1200} rows={6} placeholder="What did we do for you, and how was it to work with us?" />
      </label>
      <div className="sign-grid">
        <label>Your name<input name="name" required maxLength={80} autoComplete="name" placeholder="e.g. Maria Croes" /></label>
        <label>Business<input name="business" maxLength={100} autoComplete="organization" placeholder="Optional" /></label>
        <label>Your role<input name="role" maxLength={60} autoComplete="organization-title" placeholder="e.g. Owner (optional)" /></label>
      </div>
      <input type="text" name="website_url" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <label className="accept">
        <input type="checkbox" name="consent" required />
        <span>Jaider Feliciana may show my review, name, role and business on the website.</span>
      </label>
      <p className="form-error" role="alert">{state.error}</p>
      <button type="submit" className="btn btn-primary sign-submit" disabled={pending}>{pending ? "Sending…" : "Send review"}</button>
    </form>
  );
}
