import { monthlyTerms, packages, packagesExplainer, type Package } from "@/content/site";
import SplitText from "./reactbits/SplitText";

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const sum = (items: [string, number][]) => items.reduce((t, [, v]) => t + v, 0);
const amount = (price: string) => Number(price.replace(/[^0-9.]/g, ""));

// First year (setup + 12 months) as a package versus the same items bought separately.
function compare(p: Package) {
  const setup = sum(p.separately.setup), monthly = sum(p.separately.monthly);
  const pkgYear = amount(p.price) + 12 * amount(p.monthly);
  const sepYear = setup + 12 * monthly;
  return { setup, monthly, pkgYear, sepYear, save: sepYear - pkgYear };
}

export default function Pricing() {
  return (
    <section id="pricing" className="section">
      <div className="container">
        <div className="section-head" data-motion>
          <SplitText
            tag="h2"
            className="h2"
            text="Clear packages, no surprises."
            splitType="chars"
            effect="blur"
            delay={22}
            duration={0.9}
            textAlign="left"
            rootMargin="-60px"
          />
          <p className="eyebrow">03 / Pricing</p>
        </div>
        <div className="pricing-why">
          <h3>{packagesExplainer.title}</h3>
          <p>{packagesExplainer.text}</p>
        </div>
        <div className="packages">
          {packages.map((p) => {
            const c = compare(p);
            return (
            <div key={p.tier} className={p.popular ? "package package-popular" : "package"}>
              {p.popular && <span className="badge">Most popular</span>}
              <p className="package-tier">{p.tier}</p>
              <h3>{p.name}</h3>
              <p className="package-price">{p.price}</p>
              <p className="package-once">one-time setup</p>
              {c.save > 0 && <p className="package-save">Save at least {usd(c.save)} in the first year</p>}
              <div className="features">
                {p.setup.map(([label, value]) => (
                  <div key={label} className="feature">
                    <span>{label}</span>
                    <span className={value ? undefined : "none"}>{value ?? "—"}</span>
                  </div>
                ))}
              </div>
              <div className="package-plan">
                <p className="package-monthly">Then <span>{p.monthly}</span>/month · <strong>{p.monthlyName}</strong></p>
                <p className="plan-label">Every month you get:</p>
                <ul>{p.monthlyIncludes.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
              <details className="package-compare">
                <summary>Compare with buying separately</summary>
                <table>
                  <tbody>
                    {p.separately.setup.map(([label, v]) => <tr key={label}><td>{label}</td><td>{usd(v)}</td></tr>)}
                    <tr className="sub"><td>Setup separately</td><td>{usd(c.setup)}</td></tr>
                    <tr className="sub"><td>Setup in this package</td><td>{p.price}</td></tr>
                    {p.separately.monthly.map(([label, v]) => <tr key={"m-" + label}><td>{label}</td><td>{usd(v)}/mo</td></tr>)}
                    <tr className="sub"><td>Monthly separately</td><td>{usd(c.monthly)}/mo</td></tr>
                    <tr className="sub"><td>Monthly in this package</td><td>{p.monthly}/mo</td></tr>
                    <tr className="total"><td>First year separately</td><td>{usd(c.sepYear)}</td></tr>
                    <tr className="total"><td>First year with {p.tier}</td><td>{usd(c.pkgYear)}</td></tr>
                  </tbody>
                </table>
                <p>Prices marked &quot;from&quot; are starting prices, and items without their own price are not counted, so buying separately would cost at least this much.</p>
              </details>
              <a href="#contact" data-inquiry={p.name} className={p.popular ? "btn btn-soft" : "btn btn-outline"}>Get a quote</a>
            </div>
            );
          })}
        </div>
        <p className="pricing-note">
          {monthlyTerms} Need just one thing? See individual prices under <a href="#services">services</a>. 1-on-1
          consultation: <span>$100 per hour</span>, free if you book a package afterwards. Every quote includes a fixed
          price and timeline. All prices in US dollars (USD), excl. BBO.
        </p>
      </div>
    </section>
  );
}
