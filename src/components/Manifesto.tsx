import { manifesto } from "@/content/site";

// A short statement. On scroll the section stays in place while its words light up one by one
// (HomeMotion). Without animation (or with reduced motion) all words are simply shown.
export default function Manifesto() {
  const words = manifesto.text.split(/\s+/);
  const hot = (w: string) => manifesto.highlight.includes(w.replace(/[^\p{L}\p{N}'-]/gu, ""));
  return (
    <section className="manifesto" aria-label={manifesto.label}>
      <div className="manifesto-inner" data-motion>
        <p className="eyebrow manifesto-label">{manifesto.label}</p>
        <p className="manifesto-text">
          {words.map((w, i) => (
            <span key={i} className={hot(w) ? "mw mw-hot" : "mw"}>{w} </span>
          ))}
        </p>
      </div>
    </section>
  );
}
