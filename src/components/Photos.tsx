import Image from "next/image";
import sitting from "@/assets/photos/partners-sitting.jpg";
import standing from "@/assets/photos/partners-standing.jpg";

export default function Photos() {
  return (
    <section className="photos">
      <div className="container photo-row">
        <div className="photo photo-main">
          <Image src={sitting} alt="Jaider Feliciana and Shekainah Creighton, business partners, in the office" sizes="(max-width: 700px) 100vw, 60vw" priority />
          <div className="photo-card">
            <p>Hi, we&apos;re Jaider &amp; Shekainah</p>
            <p>We build websites and marketing for Aruba businesses — and we answer our own WhatsApp.</p>
          </div>
        </div>
        <div className="photo photo-side">
          <Image src={standing} alt="Jaider Feliciana and Shekainah Creighton standing together" sizes="(max-width: 700px) 100vw, 40vw" />
        </div>
      </div>
    </section>
  );
}
