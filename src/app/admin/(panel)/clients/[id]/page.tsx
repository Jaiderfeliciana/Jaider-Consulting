import Link from "next/link";
import { notFound } from "next/navigation";
import { NotConnected, PageHead, Stat } from "@/components/admin/Bits";
import ClientDetailsForm from "@/components/admin/ClientDetailsForm";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { addPayment, addPendingPayment, removeClient, toggleTask } from "@/app/admin/actions";
import PendingPayments, { isOverdue } from "@/components/admin/PendingPayments";
import { getAgreements, getClients, getPayments, getPendingPayments, getTasks, paymentMethods } from "@/lib/admin/data";
import { getBookings, isCalConfigured } from "@/lib/admin/cal";
import { fromDb } from "@/lib/admin/load";
import { dateTime, dayKey, money, shortDate } from "@/lib/admin/dates";
import {
  agreementsFor, bookingsFor, emailOf, paymentLabel, paymentsFor, phoneOf, prettyPhone, tasksFor, telHrefOf, totalOf, waHref,
} from "@/lib/admin/clientRecords";

const year = (key: string) => key.slice(0, 4);

// One client: details (editable), payments, contracts, sessions and tasks, all on one page.
export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const loaded = await fromDb(() => Promise.all([getClients(), getPayments(), getAgreements(), getTasks(), getPendingPayments()]));
  if (!("data" in loaded)) {
    return <><PageHead icon="users" title="Client" /><NotConnected what="The database" error={"error" in loaded ? loaded.error : undefined} /></>;
  }
  const [clients, allPayments, allAgreements, allTasks, allPending] = loaded.data;
  const client = clients.find((c) => c.id === id);
  if (!client) notFound();

  const bookings = await getBookings();
  const payments = paymentsFor(client, allPayments);
  const owed = paymentsFor(client, allPending);
  const owedLate = owed.filter((p) => isOverdue(p));
  const contracts = agreementsFor(client, allAgreements);
  const upcoming = bookingsFor(client, bookings.upcoming).filter((b) => b.status !== "cancelled");
  const past = bookingsFor(client, bookings.past);
  const tasks = tasksFor(client, allTasks);
  const openTasks = tasks.filter((t) => !t.done).length;

  const email = emailOf(client.contact), phone = phoneOf(client.contact);
  const total = totalOf(payments);
  const last = payments[0];

  const quick = (
    <div className="client-quick">
      {phone && <a href={waHref(phone)} target="_blank" rel="noopener" className="a-btn a-btn-primary">WhatsApp</a>}
      {phone && <a href={telHrefOf(phone)} className="a-btn a-btn-ghost">Call</a>}
      {email && <a href={`mailto:${email}`} className="a-btn a-btn-ghost">Email</a>}
    </div>
  );

  return (
    <>
      <Link href="/admin/clients" className="a-link back-link">← All clients</Link>
      <PageHead
        icon="users"
        title={client.name}
        sub={[client.business, client.service, `client since ${shortDate(client.createdAt.slice(0, 10))} ${year(client.createdAt)}`].filter(Boolean).join(" · ")}
        action={quick}
      />

      <section className="stats-row">
        <Stat dark label="Total paid" value={money(total)} note={`${payments.length} payment${payments.length === 1 ? "" : "s"}`} />
        <Stat label="Last payment" value={last ? shortDate(last.date) : "—"} note={last ? `${money(last.amount)} · ${year(last.date)}` : "none yet"} />
        <Stat label="Still owes" value={money(totalOf(owed))} note={owed.length === 0 ? "nothing pending" : owedLate.length ? `${money(totalOf(owedLate))} overdue` : `${owed.length} pending payment${owed.length === 1 ? "" : "s"}`} />
        <Stat label="Next session" value={upcoming[0] ? shortDate(upcoming[0].start.slice(0, 10)) : "—"} note={upcoming[0] ? upcoming[0].session : isCalConfigured() ? "none booked" : "Cal.com not connected"} />
      </section>

      <div className="client-layout">
        <div className="card">
          <div className="card-head"><h2>Details</h2><span className={`pill pill-${client.status.toLowerCase()}`}>{client.status}</span></div>
          <ClientDetailsForm client={client} />
        </div>

        <div className="client-side">
          <div className="card">
            <h2>Contact</h2>
            <dl className="client-dl">
              <dt>WhatsApp / phone</dt><dd>{phone ? <a href={waHref(phone)} target="_blank" rel="noopener">{prettyPhone(phone)}</a> : "—"}</dd>
              <dt>Email</dt><dd>{email ? <a href={`mailto:${email}`}>{email}</a> : "—"}</dd>
              <dt>Website / social</dt><dd>{client.links || "—"}</dd>
            </dl>
          </div>

          <div className="card">
            <div className="card-head"><h2>Tasks</h2>{openTasks > 0 && <span className="pill pill-lead">{openTasks} open</span>}</div>
            {tasks.length === 0 ? (
              <p className="muted">No tasks mention {client.name}. <Link href="/admin/tasks" className="a-link">Add one</Link></p>
            ) : (
              <ul className="client-tasks">
                {tasks.map((t) => (
                  <li key={t.id} className={t.done ? "done" : ""}>
                    <form action={toggleTask}>
                      <input type="hidden" name="id" value={t.id} />
                      <button type="submit" className="task-check" aria-label={t.done ? `Mark "${t.title}" as not done` : `Mark "${t.title}" as done`}>{t.done ? "✓" : ""}</button>
                    </form>
                    <span>{t.title}</span>
                    {t.due && <span className="muted">{shortDate(t.due)}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Pending payments</h2>
          {owedLate.length > 0 && <span className="pill pill-overdue">{owedLate.length} overdue</span>}
        </div>
        <PendingPayments list={owed} showClient={false} />
        <details className="client-add-payment">
          <summary>+ Add money {client.name} still owes</summary>
          <form action={addPendingPayment} className="a-form a-form-pay">
            <input type="hidden" name="client" value={paymentLabel(client)} />
            <label>What for<input name="description" placeholder={`${client.service || "Website design"} — final 50%`} /></label>
            <label>Amount (USD)<input name="amount" inputMode="decimal" required placeholder="750" /></label>
            <label>Due date<input name="due" type="date" /></label>
            <button type="submit" className="a-btn a-btn-primary">Add pending payment</button>
          </form>
        </details>
      </div>

      <div className="card">
        <h2>Payments received</h2>
        {payments.length === 0 ? <p className="muted">No payments recorded for this client yet.</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Date</th><th>What for</th><th>Paid by</th><th className="num">Amount</th></tr></thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td>{shortDate(p.date)} {year(p.date)}</td>
                    <td>{p.description || "—"}</td>
                    <td>{p.method ? <span className={`pill pill-${p.method}`}>{p.method === "cash" ? "Cash" : "Transfer"}</span> : "—"}</td>
                    <td className="num">{money(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <details className="client-add-payment">
          <summary>+ Record a payment from {client.name}</summary>
          <form action={addPayment} className="a-form a-form-pay">
            <input type="hidden" name="client" value={paymentLabel(client)} />
            <label>What for<input name="description" placeholder={`${client.service || "Website design"} — deposit`} /></label>
            <label>Amount (USD)<input name="amount" inputMode="decimal" required placeholder="500" /></label>
            <label>Date<input name="date" type="date" defaultValue={dayKey()} required /></label>
            <label>Paid by
              <select name="method" defaultValue="transfer">
                {paymentMethods.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </label>
            <button type="submit" className="a-btn a-btn-primary">Add payment</button>
          </form>
        </details>
      </div>

      <div className="card">
        <h2>Contracts</h2>
        {contracts.length === 0 ? (
          <p className="muted">No signed agreements match this client yet. <Link href="/admin/agreements" className="a-link">Send an agreement link</Link></p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Signed</th><th>Service</th><th>Price</th><th>Status</th><th /></tr></thead>
              <tbody>
                {contracts.map((a) => (
                  <tr key={a.id}>
                    <td>{shortDate(a.signedAt.slice(0, 10))} {year(a.signedAt)}</td>
                    <td>{a.service || "—"}</td>
                    <td>{a.price ? `$${a.price}` : "—"}</td>
                    <td>{a.provider ? <span className="pill pill-active">Fully signed</span> : <span className="pill pill-lead">Awaiting your signature</span>}</td>
                    <td className="num"><Link href={`/admin/agreements/${a.id}`} className="a-btn a-btn-small">{a.provider ? "View" : "Countersign"}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Sessions</h2>
        {!isCalConfigured() ? <p className="muted">Connect Cal.com on the Integrations page to see this client&apos;s sessions.</p>
          : upcoming.length + past.length === 0 ? <p className="muted">No sessions booked by this client (matched by name or email).</p> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>When (Aruba time)</th><th>Session</th><th>Status</th></tr></thead>
              <tbody>
                {[...upcoming, ...past].map((b) => (
                  <tr key={b.id}>
                    <td>{dateTime(b.start)}</td>
                    <td>{b.session}</td>
                    <td>{Date.parse(b.start) > Date.now() ? <span className="pill pill-lead">Upcoming</span> : <span className="pill pill-done">Past</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {upcoming.length > 0 && <p className="muted small-note"><Link href="/admin/bookings" className="a-link">Accept, reschedule or cancel on the Bookings page</Link></p>}
      </div>

      <p className="muted small-note">
        Payments, contracts, sessions and tasks are matched to this client by name{client.business ? ", business name" : ""}{email ? " or email" : ""}.
        Use the same name when you record them.
      </p>

      <form action={removeClient} className="client-delete">
        <input type="hidden" name="id" value={client.id} />
        <input type="hidden" name="back" value="list" />
        <ConfirmButton message={`Delete ${client.name}? Their payments, contracts and sessions stay; only the client card is removed.`}>Delete client</ConfirmButton>
      </form>
    </>
  );
}
