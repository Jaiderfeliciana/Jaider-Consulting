import "server-only";
import type { Agreement, Client, Payment, Task } from "./data";
import type { Booking } from "./cal";

// Payments, contracts, sessions and tasks store a client's name (or email) as text rather than a link
// to the client, so they are matched here by name, business name or email.

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

export const emailOf = (contact: string) => contact.match(/[^\s,;]+@[^\s,;]+\.[a-z]{2,}/i)?.[0].toLowerCase() ?? "";
export const phoneOf = (contact: string) => {
  // Leave out the email address, so digits in it never end up in the phone number.
  const digits = contact.replace(/[^\s,;]+@[^\s,;]+/g, "").replace(/[^\d+]/g, "");
  return digits.replace(/\D/g, "").length >= 7 ? digits : "";
};

// WhatsApp link for a phone number; 7-digit Aruba numbers get the +297 country code.
export const waHref = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits.length === 7 ? `297${digits}` : digits}`;
};
// "+2975550101" or "5550101" → "+297 555 0101"; other numbers are shown as typed.
export const prettyPhone = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  const local = d.length === 7 ? d : d.length === 10 && d.startsWith("297") ? d.slice(3) : "";
  return local ? `+297 ${local.slice(0, 3)} ${local.slice(3)}` : phone;
};
export const telHrefOf = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return `tel:+${digits.length === 7 ? `297${digits}` : digits}`;
};

// The text used in the "Client" field when recording a payment for this client.
export const paymentLabel = (c: Client) => (c.business ? `${c.name} — ${c.business}` : c.name);

export function paymentsFor(c: Client, payments: Payment[]) {
  const name = norm(c.name), business = norm(c.business);
  return payments.filter((p) => {
    const who = norm(p.client);
    return who !== "" && (who.startsWith(name) || (business !== "" && who.includes(business)));
  });
}

export function agreementsFor(c: Client, agreements: Agreement[]) {
  const name = norm(c.name), business = norm(c.business), email = emailOf(c.contact);
  return agreements.filter((a) =>
    norm(a.fullName) === name || (email !== "" && norm(a.email) === email) || (business !== "" && norm(a.company) === business));
}

export function bookingsFor(c: Client, bookings: Booking[]) {
  const name = norm(c.name), email = emailOf(c.contact);
  return bookings.filter((b) => (email !== "" && norm(b.email) === email) || norm(b.name) === name);
}

export function tasksFor(c: Client, tasks: Task[]) {
  const name = norm(c.name), business = norm(c.business);
  return tasks.filter((t) => {
    const title = norm(t.title);
    return title.includes(name) || (business !== "" && title.includes(business));
  });
}

export const totalOf = (payments: Payment[]) => payments.reduce((s, p) => s + p.amount, 0);
