"use server";

import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { SESSION_COOKIE, SESSION_DAYS, createSessionValue } from "@/lib/admin/session";
import { adminConfig, type ClientStatus } from "@/lib/admin/config";
import { dayKey } from "@/lib/admin/dates";
import * as data from "@/lib/admin/data";
import * as cal from "@/lib/admin/cal";

const text = (form: FormData, key: string, max = 300) => String(form.get(key) ?? "").trim().slice(0, max);

// ---------- login ----------

export async function login(_prev: { error: string }, form: FormData) {
  if (!process.env.ADMIN_PASSWORD) return { error: "No admin password is set yet. Add ADMIN_PASSWORD in Vercel first." };
  const given = text(form, "password", 200);
  const hash = (s: string) => createHash("sha256").update(s).digest();
  // Each person has their own password; the one that matches decides who is logged in.
  let user: string | null = null;
  for (const u of adminConfig.users) {
    const expected = process.env[u.passwordEnv];
    if (expected && timingSafeEqual(hash(given), hash(expected)) && !user) user = u.id;
  }
  if (!user) {
    await new Promise((r) => setTimeout(r, 800)); // slow down password guessing
    return { error: "That password is not correct." };
  }
  (await cookies()).set(SESSION_COOKIE, await createSessionValue(user), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax",
    path: "/", maxAge: SESSION_DAYS * 86400,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

// ---------- clients ----------

const asStatus = (v: string): ClientStatus =>
  (adminConfig.clientStatuses as readonly string[]).includes(v) ? (v as ClientStatus) : "Lead";

export async function addClient(form: FormData) {
  await requireAdmin();
  const name = text(form, "name", 120);
  if (!name) return;
  await data.saveClient({
    id: randomUUID(),
    name,
    business: text(form, "business", 120),
    contact: text(form, "contact", 160),
    links: text(form, "links", 300),
    service: text(form, "service", 80),
    status: asStatus(text(form, "status")),
    notes: text(form, "notes", 1000),
    createdAt: new Date().toISOString(),
  });
  revalidatePath("/admin", "layout");
}

export async function setClientStatus(form: FormData) {
  await requireAdmin();
  const id = text(form, "id", 64);
  const client = (await data.getClients()).find((c) => c.id === id);
  if (!client) return;
  await data.saveClient({ ...client, status: asStatus(text(form, "status")) });
  revalidatePath("/admin", "layout");
}

// Saves every field of a client from the profile page.
export async function updateClient(_prev: { error: string; saved: boolean }, form: FormData) {
  await requireAdmin();
  const id = text(form, "id", 64);
  const client = (await data.getClients()).find((c) => c.id === id);
  if (!client) return { error: "This client no longer exists.", saved: false };
  const name = text(form, "name", 120);
  if (!name) return { error: "The client needs a name.", saved: false };
  await data.saveClient({
    ...client,
    name,
    business: text(form, "business", 120),
    contact: text(form, "contact", 160),
    links: text(form, "links", 300),
    service: text(form, "service", 80),
    status: asStatus(text(form, "status")),
    notes: text(form, "notes", 2000),
  });
  revalidatePath("/admin", "layout");
  return { error: "", saved: true };
}

export async function removeClient(form: FormData) {
  await requireAdmin();
  await data.deleteClient(text(form, "id", 64));
  revalidatePath("/admin", "layout");
  if (text(form, "back", 10) === "list") redirect("/admin/clients");
}

// ---------- payments ----------

export async function addPayment(form: FormData) {
  await requireAdmin();
  const amount = Math.round(Number(text(form, "amount", 20).replace(/[^0-9.]/g, "")) * 100) / 100;
  const given = /^\d{4}-\d{2}-\d{2}$/.test(text(form, "date", 10)) ? text(form, "date", 10) : "";
  if (!(amount > 0)) return;
  const base = { id: randomUUID(), client: text(form, "client", 120), description: text(form, "description", 200), amount, createdAt: new Date().toISOString() };
  if (text(form, "status", 20) === "pending") {
    // Not paid yet: the date is the due date (optional); it isn't income until marked as paid.
    await data.savePayment({ ...base, date: given || dayKey(), due: given, status: "pending" });
  } else {
    await data.savePayment({ ...base, date: given || dayKey(), method: text(form, "method", 20) === "cash" ? "cash" : "transfer" });
  }
  revalidatePath("/admin", "layout");
}

// A pending payment came in: it becomes a normal payment, dated today, with how it was paid.
export async function markPaymentPaid(form: FormData) {
  await requireAdmin();
  const payment = await data.getPayment(text(form, "id", 64));
  if (!payment || payment.status !== "pending") return;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(text(form, "date", 10)) ? text(form, "date", 10) : dayKey();
  const { status: _pending, ...rest } = payment;
  void _pending;
  await data.savePayment({ ...rest, date, method: text(form, "method", 20) === "cash" ? "cash" : "transfer" });
  revalidatePath("/admin", "layout");
}

export async function removePayment(form: FormData) {
  await requireAdmin();
  await data.deletePayment(text(form, "id", 64));
  revalidatePath("/admin", "layout");
}

// ---------- tasks ----------

export async function addTask(form: FormData) {
  await requireAdmin();
  const title = text(form, "title", 160);
  if (!title) return;
  const due = text(form, "due", 10);
  await data.saveTask({
    id: randomUUID(), title, due: /^\d{4}-\d{2}-\d{2}$/.test(due) ? due : "", done: false, createdAt: new Date().toISOString(),
  });
  revalidatePath("/admin", "layout");
}

// Adds many tasks at once: one per line, optionally "Task title | YYYY-MM-DD".
// Lines matching a task that is still open are skipped, so pasting a list twice doesn't duplicate it.
export async function addTasksBulk(_prev: { message: string }, form: FormData) {
  await requireAdmin();
  const fallbackDue = text(form, "due", 10);
  const open = new Set((await data.getTasks()).filter((t) => !t.done).map((t) => t.title.toLowerCase()));
  const now = new Date().toISOString();
  const tasks: data.Task[] = [];
  for (const line of String(form.get("lines") ?? "").split(/\r?\n/).slice(0, 300)) {
    const [rawTitle, rawDue = ""] = line.split("|");
    const title = rawTitle.trim().slice(0, 160);
    if (!title || open.has(title.toLowerCase())) continue;
    open.add(title.toLowerCase());
    const due = rawDue.trim() || fallbackDue;
    tasks.push({ id: randomUUID(), title, due: /^\d{4}-\d{2}-\d{2}$/.test(due) ? due : "", done: false, createdAt: now });
  }
  await data.saveTasks(tasks);
  revalidatePath("/admin", "layout");
  return { message: tasks.length ? `Added ${tasks.length} task${tasks.length === 1 ? "" : "s"}.` : "No new tasks to add." };
}

export async function toggleTask(form: FormData) {
  await requireAdmin();
  const id = text(form, "id", 64);
  const task = (await data.getTasks()).find((t) => t.id === id);
  if (!task) return;
  await data.saveTask({ ...task, done: !task.done });
  revalidatePath("/admin", "layout");
}

export async function removeTask(form: FormData) {
  await requireAdmin();
  await data.deleteTask(text(form, "id", 64));
  revalidatePath("/admin", "layout");
}

// ---------- agreements ----------

export async function countersignAgreement(_prev: { error: string }, form: FormData) {
  await requireAdmin();
  const id = text(form, "id", 64);
  const name = text(form, "name", 120);
  const signature = String(form.get("signature") ?? "");
  if (!name) return { error: "Enter your name as authorized representative." };
  if (!signature.startsWith("data:image/png;base64,") || signature.length < 1500 || signature.length > 400_000) {
    return { error: "Please sign inside the box." };
  }
  const found = await data.getAgreement(id);
  if (!found) return { error: "This agreement no longer exists." };
  await data.saveAgreement(
    { ...found.agreement, provider: { name, signedAt: new Date().toISOString() } },
    { who: "provider", image: signature },
  );
  revalidatePath("/admin", "layout");
  return { error: "" };
}

export async function removeAgreement(form: FormData) {
  await requireAdmin();
  await data.deleteAgreement(text(form, "id", 64));
  revalidatePath("/admin", "layout");
  redirect("/admin/agreements");
}

// ---------- bookings (Cal.com) ----------

export async function manageBooking(_prev: { error: string }, form: FormData): Promise<{ error: string }> {
  await requireAdmin();
  const uid = text(form, "id", 200);
  const what = text(form, "do", 20);
  const reason = text(form, "reason", 500);
  if (!uid) return { error: "That booking could not be found." };

  let result;
  if (what === "accept") {
    result = await cal.acceptBooking(uid);
  } else if (what === "cancel") {
    result = await cal.cancelBooking(uid, reason);
  } else if (what === "reschedule") {
    const start = text(form, "start", 60);
    if (!start || Number.isNaN(Date.parse(start))) return { error: "Pick a new time first." };
    if (Date.parse(start) < Date.now()) return { error: "The new time is in the past." };
    result = await cal.rescheduleBooking(uid, start, reason);
  } else {
    return { error: "Unknown action." };
  }
  if (!result.ok) return { error: result.error };
  revalidatePath("/admin", "layout");
  redirect(`/admin/bookings?done=${what}`);
}

export async function bookingSlots(slug: string, day: string) {
  await requireAdmin();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return { slots: [], error: "Pick a date." };
  if (!slug) return { slots: [], error: "This session type isn't linked to Cal.com, so enter a time yourself." };
  return cal.freeSlots(slug, day);
}

// ---------- reviews ----------

export async function setReviewStatus(form: FormData) {
  await requireAdmin();
  const review = await data.getReview(text(form, "id", 64));
  const status = text(form, "status", 10);
  if (!review || !["pending", "approved", "hidden"].includes(status)) return;
  await data.saveReview({ ...review, status: status as data.Review["status"] });
  revalidateTag("reviews", "max");
  revalidatePath("/");
  revalidatePath("/admin", "layout");
}

export async function removeReview(form: FormData) {
  await requireAdmin();
  await data.deleteReview(text(form, "id", 64));
  revalidateTag("reviews", "max");
  revalidatePath("/");
  revalidatePath("/admin", "layout");
}
