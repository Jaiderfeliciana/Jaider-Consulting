import { faqs } from "@/content/site";

// Homepage FAQ: open/close answers, plus FAQ data for Google.
export default function Faq() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <section id="faq" className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="container svc-faq-wrap">
        <div>
          <p className="eyebrow" style={{ marginBottom: 20 }}>Questions</p>
          <h2 className="h2 svc-h2">Frequently asked.</h2>
          <p className="faq-more">Something else? <a href="#contact">Ask me on WhatsApp</a>, I reply within 24 hours.</p>
        </div>
        <div className="svc-faq">
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
