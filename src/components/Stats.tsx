import { stats } from "@/content/site";

export default function Stats() {
  return (
    <section className="stats">
      <div className="container stats-grid">
        {stats.map((s) => (
          <div key={s.label}>
            <p className="stat-value">
              {(() => {
                const m = s.value.match(/^(\d+)(.*)$/);
                return m ? <><span data-count={m[1]}>{m[1]}</span>{m[2]}</> : s.value;
              })()}
            </p>
            <p className="stat-label">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
