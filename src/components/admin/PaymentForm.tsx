"use client";

import { useState } from "react";
import { addPayment } from "@/app/admin/actions";
import { paymentMethods } from "@/lib/admin/paymentMethods";

// Add a payment: received now, or pending (not paid yet, with a due date).
// Used on Finance & Payments and on each client's profile (where the client is filled in).
export default function PaymentForm({
  today,
  clientNames = [],
  fixedClient,
  descriptionHint = "Website design — deposit",
}: {
  today: string;
  clientNames?: string[];
  fixedClient?: string;
  descriptionHint?: string;
}) {
  const [status, setStatus] = useState<"received" | "pending">("received");
  const pending = status === "pending";

  return (
    <form action={addPayment} className="a-form a-form-pay">
      {fixedClient ? (
        <input type="hidden" name="client" value={fixedClient} />
      ) : (
        <label>Client
          <input name="client" list="client-names" placeholder="Maria Croes" />
          <datalist id="client-names">{clientNames.map((n) => <option key={n} value={n} />)}</datalist>
        </label>
      )}
      <label>What for<input name="description" placeholder={descriptionHint} /></label>
      <label>Amount (USD)<input name="amount" inputMode="decimal" required placeholder="500" /></label>
      <label>Status
        <select name="status" value={status} onChange={(e) => setStatus(e.target.value as "received" | "pending")}>
          <option value="received">Received</option>
          <option value="pending">Pending (not paid yet)</option>
        </select>
      </label>
      <label>{pending ? "Due date" : "Date paid"}
        <input name="date" type="date" defaultValue={pending ? "" : today} required={!pending} key={status} />
      </label>
      {!pending && (
        <label>Paid by
          <select name="method" defaultValue="transfer">
            {paymentMethods.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </label>
      )}
      <button type="submit" className="a-btn a-btn-primary">{pending ? "Add pending payment" : "Add payment"}</button>
      {pending && <p className="muted pay-note span-2">Pending payments don&apos;t count as income until you tap <strong>Mark as paid</strong> in the pending list.</p>}
    </form>
  );
}
