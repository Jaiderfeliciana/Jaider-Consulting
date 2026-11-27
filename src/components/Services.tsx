import Image from "next/image";
import { services } from "@/content/site";
import { servicePageFor } from "@/content/servicePages";
import SplitText from "./reactbits/SplitText";

export default function Services() {
  return (
    <section id="services" className="section">
      <div className="container">
        <div className="section-head" data-motion>
          <SplitText
            tag="h2"
            className="h2 services-title"
            text="Everything your business needs to get found online."
            splitType="words"
            mask
            delay={45}
            duration={1}
            textAlign="left"
            rootMargin="-60px"
          />
          <p className="eyebrow">01 / Services</p>
        </div>
        <div className="card-grid">
          {services.map((s, i) => {
            const page = servicePageFor(s.title);
            return (
            <div key={s.title} className={s.featured ? "service service-featured" : "service"}>
              <div className="service-img">
                <Image src={s.image} alt={s.imageAlt} sizes="(max-width: 600px) 100vw, 400px" />
              </div>
              <p className="service-num">{String(i + 1).padStart(2, "0")}</p>
              <h3>{s.title}</h3>
              <p className="service-desc">{s.description}</p>
              <p className="service-price">
                {s.price}
                {s.priceNote && <> <span>{s.priceNote}</span></>}
              </p>
              <div className="service-links">
                {page && <a href={`/${page.slug}`} className="service-more">Learn more<span className="sr-only"> about {s.title.toLowerCase()} in Aruba</span></a>}
                <a href="#contact" data-inquiry={s.topic} className="service-quote">Get a quote →</a>
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
