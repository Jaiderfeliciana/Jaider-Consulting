import Image from "next/image";
import jaider from "@/assets/photos/jaider-lobby.jpg";
import shekainah from "@/assets/photos/shekainah.jpg";

// The two partners, each photo shown whole (never cut off): both at the same height, with the
// width following the photo's own shape. Each has a name tag; the intro card sits beside them.
export default function Photos() {
  return (
    <section className="photos">
      <div className="container photo-row">
        <div className="photo-intro">
          <p className="photo-intro-kicker">Hi, we&apos;re Jaider &amp; Shekainah</p>
          <p className="photo-intro-text">We build websites and marketing for Aruba businesses — and we answer our own WhatsApp.</p>
          <ul className="photo-intro-team">
            <li><strong>Jaider Feliciana</strong><span>Websites, social media &amp; ads</span></li>
            <li><strong>Shekainah Creighton</strong><span>Business partner</span></li>
          </ul>
          <a href="/book" className="btn btn-soft photo-intro-btn">Book a free consultation</a>
        </div>
        <div className="photo photo-person" style={{ aspectRatio: `${jaider.width} / ${jaider.height}` }}>
          <Image src={jaider} alt="Jaider Feliciana" sizes="(max-width: 700px) 50vw, 360px" priority />
          <p className="photo-name">Jaider Feliciana</p>
        </div>
        <div className="photo photo-person" style={{ aspectRatio: `${shekainah.width} / ${shekainah.height}` }}>
          <Image src={shekainah} alt="Shekainah Creighton" sizes="(max-width: 700px) 50vw, 360px" />
          <p className="photo-name">Shekainah Creighton</p>
        </div>
      </div>
    </section>
  );
}
