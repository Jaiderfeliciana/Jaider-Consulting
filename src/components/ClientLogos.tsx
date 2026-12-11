import Image from "next/image";
import { clientLogos } from "@/content/site";

// "Trusted by" strip: grey logos of real clients, each linking to their website.
export default function ClientLogos() {
  if (!clientLogos.length) return null;
  return (
    <section className="clients" aria-labelledby="clients-title">
      <p id="clients-title" className="clients-title">Trusted by businesses across Aruba</p>
      <ul className="clients-list">
        {clientLogos.map((c) => (
          <li key={c.url}>
            <a href={c.url} target="_blank" rel="noopener" aria-label={`${c.name} (opens their website)`}>
              <Image src={c.logo} alt={`${c.name} logo`} sizes="120px" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
