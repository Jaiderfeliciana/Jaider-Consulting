import Link from "next/link";
import { NotConnected, PageHead, Stat } from "@/components/admin/Bits";
import { addClient } from "@/app/admin/actions";
import { getAgreements, getClients, getPayments, getPendingPayments } from "@/lib/admin/data";
import { isOverdue } from "@/components/admin/PendingPayments";
import { getBookings } from "@/lib/admin/cal";
import { fromDb } from "@/lib/admin/load";
import { adminConfig } from "@/lib/admin/config";
import { dateTime, money, shortDate } from "@/lib/admin/dates";
import { agreementsFor, bookingsFor, emailOf, paymentsFor, phoneOf, totalOf, waHref } from "@/lib/admin/clientRecords";
import { contactTopics } from "@/content/site";

// All clients at a glance: who they are, how to reach them, what they've paid, contract and next session.
// Search and the status filter work through the address bar (?q=…&status=…), so they also work without JavaScript.
export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ add?: string; q?: string; status?: string }> }) {
  const { add, q = "", status = "" } = await searchParams;
  const loaded = await fromDb(() => Promise.all([getClients(), getPayments(), getAgreements(), getPendingPayments()]));
  if (!("data" in loaded)) {
    return <><PageHead icon="users" title="Clients" /><NotConnected what="The database" error={"error" in loaded ? loaded.error : undefined} /></>;
  }
  const [clients, payments, agreements, pending] = loaded.data;
  const { upcoming } = await getBookings();

  const rows = clients.map((c) => {
    const paid = paymentsFor(c, payments);
    const contracts = agreementsFor(c, agreements);
    const next = bookingsFor(c, upcoming).find((b) => b.status !== "cancelled");
    const owedList = paymentsFor(c, pending);
    return { c, total: totalOf(paid), owed: totalOf(owedList), late: owedList.some((p) => isOverdue(p)), contracts, next };
  });

  const needle = q.trim().toLowerCase();
  const shown = rows.filter(({ c }) =>
    (!status || c.status === status) &&
    (!needle || [c.name, c.business, c.contact, c.links, c.service, c.notes].some((f) => f.toLowerCase().includes(needle))));

  const count = (s: string) => clients.filter((c) => c.status === s).length;
  const allPaid = rows.reduce((s, r) => s + r.total, 0);
  const allOwed = rows.reduce((s, r) => s + r.owed, 0);

  return (
    <>
      <PageHead
        icon="users"
        title="Clients"
        sub="Everything about every client in one place. Open a client to see and edit all their details."
        action={<Link href="/admin/clients?add=1#add" className="a-btn a-btn-primary">+ Add client</Link>}
      />

      <section className="stats-row">
        <Stat dark label="Clients" value={String(clients.length)} note={`${count("Lead")} lead${count("Lead") === 1 ? "" : "s"}`} />
        <Stat label="Active" value={String(count("Active"))} />
        <Stat label="Done" value={String(count("Done"))} />
        <Stat label="Paid by clients" value={money(allPaid)} note={allOwed ? `${money(allOwed)} still pending` : "nothing pending"} />
      </section>

      <details className="card add-card" open={clients.length === 0 || add === "1"} id="add">
        <summary>+ Add a client</summary>
        <form action={addClient} className="a-form">
          <label>Name<input name="name" required placeholder="Maria Croes" /></label>
          <label>Business<input name="business" placeholder="Maria's Bakery" /></label>
          <label>WhatsApp or email<input name="contact" placeholder="+297 ... or name@email.com" /></label>
          <label>Website / social media<input name="links" placeholder="mariasbakery.aw, @mariasbakery" /></label>
          <label>Service
            <select name="service" defaultValue={contactTopics[0]}>{contactTopics.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
          <label>Status
            <select name="status" defaultValue="Lead">{adminConfig.clientStatuses.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          <label className="span-2">Notes<textarea name="notes" rows={3} placeholder="What they need, budget, next step…" /></label>
          <button type="submit" className="a-btn a-btn-primary">Save client</button>
        </form>
      </details>

      <div className="card">
        <form className="client-filter" role="search">
          <label className="client-search">
            <span className="sr-only">Search clients</span>
            <input type="search" name="q" defaultValue={q} placeholder="Search name, business, contact, notes…" />
          </label>
          <label>
            <span className="sr-only">Status</span>
            <select name="status" defaultValue={status}>
              <option value="">All statuses</option>
              {adminConfig.clientStatuses.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <button type="submit" className="a-btn a-btn-small">Filter</button>
          {(q || status) && <Link href="/admin/clients" className="a-link">Clear</Link>}
        </form>

        {clients.length === 0 ? (
          <p className="muted">No clients yet. Add your first one above.</p>
        ) : shown.length === 0 ? (
          <p className="muted">No clients match this search.</p>
        ) : (
          <div className="table-wrap">
            <table className="table client-table">
              <thead>
                <tr><th>Client</th><th>Status</th><th>Service</th><th>Contact</th><th className="num">Paid</th><th className="num">Owed</th><th>Contract</th><th>Next session</th><th>Added</th></tr>
              </thead>
              <tbody>
                {shown.map(({ c, total, owed, late, contracts, next }) => {
                  const email = emailOf(c.contact), phone = phoneOf(c.contact);
                  const signed = contracts.find((a) => a.provider) ?? contracts[0];
                  return (
                    <tr key={c.id}>
                      <td>
                        <Link href={`/admin/clients/${c.id}`} className="client-name">{c.name}</Link>
                        {c.business && <span className="client-sub">{c.business}</span>}
                      </td>
                      <td><span className={`pill pill-${c.status.toLowerCase()}`}>{c.status}</span></td>
                      <td>{c.service || "—"}</td>
                      <td>
                        {phone ? <a href={waHref(phone)} target="_blank" rel="noopener">{c.contact}</a>
                          : email ? <a href={`mailto:${email}`}>{c.contact}</a> : c.contact || "—"}
                      </td>
                      <td className="num">{total ? money(total) : "—"}</td>
                      <td className={late ? "num owed-late" : "num"}>{owed ? money(owed) : "—"}{late && <span className="sr-only"> (overdue)</span>}</td>
                      <td>{signed ? (signed.provider ? <span className="pill pill-active">Signed</span> : <span className="pill pill-lead">Awaiting you</span>) : "—"}</td>
                      <td>{next ? dateTime(next.start) : "—"}</td>
                      <td>{shortDate(c.createdAt.slice(0, 10))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
