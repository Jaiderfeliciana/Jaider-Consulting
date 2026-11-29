"use client";

import { startTransition, useActionState } from "react";
import { updateClient } from "@/app/admin/actions";
import { adminConfig } from "@/lib/admin/config";
import { contactTopics } from "@/content/site";
import type { Client } from "@/lib/admin/data";

// Every field of a client, editable. Submitted without a page reload, so typed text is never lost.
export default function ClientDetailsForm({ client }: { client: Client }) {
  const [state, action, pending] = useActionState(updateClient, { error: "", saved: false });
  const services = contactTopics.includes(client.service) || !client.service ? contactTopics : [client.service, ...contactTopics];

  return (
    <form
      className="a-form client-form"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="id" value={client.id} />
      <label>Name<input name="name" defaultValue={client.name} required /></label>
      <label>Business<input name="business" defaultValue={client.business} placeholder="Business name" /></label>
      <label>WhatsApp or email<input name="contact" defaultValue={client.contact} placeholder="+297 ... or name@email.com" /></label>
      <label>Website / social media<input name="links" defaultValue={client.links} placeholder="website.aw, @instagram" /></label>
      <label>Service
        <select name="service" defaultValue={client.service || contactTopics[0]}>
          {services.map((t) => <option key={t}>{t}</option>)}
        </select>
      </label>
      <label>Status
        <select name="status" defaultValue={client.status}>
          {adminConfig.clientStatuses.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label className="span-2">Notes<textarea name="notes" rows={5} defaultValue={client.notes} placeholder="What they need, budget, next step…" /></label>
      <div className="span-2 client-form-foot">
        <p className={state.error ? "form-error" : "form-ok"} role="status">
          {state.error || (state.saved && !pending ? "Saved." : "")}
        </p>
        <button type="submit" className="a-btn a-btn-primary" disabled={pending}>{pending ? "Saving…" : "Save changes"}</button>
      </div>
    </form>
  );
}
