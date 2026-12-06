import Image from "next/image";
import { portfolio } from "@/content/site";

// "Selected work": websites Jaider built, with a desktop and a phone screenshot and a link to the live site.
export default function Portfolio() {
  if (!portfolio.length) return null;
  return (
    <section id="work" className="section portfolio">
      <div className="container">
        <div className="section-head">
          <h2 className="h2 portfolio-title">Websites I&apos;ve built for Aruba businesses.</h2>
          <p className="eyebrow">Selected work</p>
        </div>
        <div className="projects">
          {portfolio.map((p) => (
            <article key={p.url} className="project">
              <div className="project-media">
                <div className="browser">
                  <div className="browser-bar" aria-hidden="true">
                    <span /><span /><span />
                    <span className="browser-url">{p.label}</span>
                  </div>
                  <Image src={p.desktop} alt={`${p.name} website on a computer`} sizes="(max-width: 900px) 100vw, 720px" />
                </div>
                <div className="phone">
                  <Image src={p.mobile} alt={`${p.name} website on a phone`} sizes="180px" />
                </div>
              </div>
              <div className="project-info">
                <p className="project-category">{p.category}</p>
                <h3>{p.name}</h3>
                <p className="project-role">{p.role}</p>
                <p className="project-desc">{p.description}</p>
                <ul className="project-features">
                  {p.features.map((f) => <li key={f}><span className="chip-check" aria-hidden="true">✓</span>{f}</li>)}
                </ul>
                <div className="project-actions">
                  <a href={p.url} target="_blank" rel="noopener" className="btn btn-primary">Visit {p.label} ↗</a>
                  <a href="#contact" data-inquiry="Website design" className="service-quote">Want a website like this? →</a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
