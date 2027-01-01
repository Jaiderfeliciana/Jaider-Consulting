import Image from "next/image";
import { clientLogos } from "@/content/site";

// "Trusted by" strip: grey logos of real clients (no links to their websites).
export default function ClientLogos() {
  if (!clientLogos.length) return null;
  return (
    <section className="clients" aria-labelledby="clients-title">
      <p id="clients-title" className="clients-title">Trusted by businesses across Aruba</p>
      <ul className="clients-list">
        {clientLogos.map((c) => (
          <li key={c.url}>
            <span className="client-logo">
              <Image src={c.logo} alt={`${c.name} logo`} sizes="200px" />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
