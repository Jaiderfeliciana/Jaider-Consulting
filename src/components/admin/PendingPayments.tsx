import ConfirmButton from "./ConfirmButton";
import { markPaymentPaid, removePayment } from "@/app/admin/actions";
import { paymentMethods, type Payment } from "@/lib/admin/data";
import { dayKey, money, shortDate } from "@/lib/admin/dates";

export const pendingTotal = (list: Payment[]) => list.reduce((s, p) => s + p.amount, 0);
export const isOverdue = (p: Payment, today = dayKey()) => !!p.due && p.due < today;

// Money still owed: due date (red when overdue), client, what for, amount, and "Mark as paid".
export default function PendingPayments({ list, showClient = true }: { list: Payment[]; showClient?: boolean }) {
  const today = dayKey();
  if (list.length === 0) return <p className="muted">Nothing pending: every recorded payment has come in.</p>;
  return (
    <div className="table-wrap">
      <table className="table pending-table">
        <thead>
          <tr><th>Due</th>{showClient && <th>Client</th>}<th>What for</th><th className="num">Amount</th><th>Received?</th><th /></tr>
        </thead>
        <tbody>
          {list.map((p) => {
            const late = isOverdue(p, today);
            return (
              <tr key={p.id} className={late ? "is-overdue" : undefined}>
                <td>
                  {p.due ? `${shortDate(p.due)} ${p.due.slice(0, 4)}` : "No date"}
                  {late && <span className="pill pill-overdue">Overdue</span>}
                  {p.due === today && <span className="pill pill-lead">Due today</span>}
                </td>
                {showClient && <td>{p.client || "—"}</td>}
                <td>{p.description || "—"}</td>
                <td className="num">{money(p.amount)}</td>
                <td>
                  <form action={markPaymentPaid} className="inline-form">
                    <input type="hidden" name="id" value={p.id} />
                    <select name="method" defaultValue="transfer" aria-label={`How ${money(p.amount)} was paid`}>
                      {paymentMethods.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                    </select>
                    <button type="submit" className="a-btn a-btn-accept">Mark as paid</button>
                  </form>
                </td>
                <td className="num">
                  <form action={removePayment}>
                    <input type="hidden" name="id" value={p.id} />
                    <ConfirmButton message={`Delete the pending payment of ${money(p.amount)}?`}>Delete</ConfirmButton>
                  </form>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
