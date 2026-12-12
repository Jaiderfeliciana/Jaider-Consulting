import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ReviewForm from "./ReviewForm";

export const metadata: Metadata = pageMeta({
  title: "Leave a review — Jaider Feliciana",
  description: "Worked with Jaider Feliciana? Tell others how it went.",
  path: "/review",
  index: false,
});

// The link Jaider sends to clients after a project. Reviews wait for approval in the admin.
export default function ReviewPage() {
  return (
    <>
      <Header />
      <main className="section agreement-page">
        <div className="container review-wrap">
          <p className="eyebrow">Leave a review</p>
          <h1 className="h2">How was it to work with us?</h1>
          <p className="review-lede">Thank you for working with Jaider & Shekainah! A few honest sentences help other Aruba businesses decide. It only takes a minute.</p>
          <ReviewForm />
        </div>
      </main>
      <Footer />
    </>
  );
}
