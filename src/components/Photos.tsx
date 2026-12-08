import Image from "next/image";
import jaider from "@/assets/photos/jaider-smiling.jpg";
import shekainah from "@/assets/photos/shekainah.jpg";

// The two partners, one photo each, with their name.
export default function Photos() {
  return (
    <section className="photos">
      <div className="container photo-row">
        <div className="photo photo-person photo-jaider">
          <Image src={jaider} alt="Jaider Feliciana" sizes="(max-width: 700px) 100vw, 50vw" priority />
          <div className="photo-card">
            <p>Hi, we&apos;re Jaider &amp; Shekainah</p>
            <p>We build websites and marketing for Aruba businesses — and we answer our own WhatsApp.</p>
          </div>
          <p className="photo-name">Jaider Feliciana</p>
        </div>
        <div className="photo photo-person photo-shekainah">
          <Image src={shekainah} alt="Shekainah Creighton" sizes="(max-width: 700px) 100vw, 50vw" />
          <p className="photo-name">Shekainah Creighton</p>
        </div>
      </div>
    </section>
  );
}
