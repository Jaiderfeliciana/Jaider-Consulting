"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { isDbConfigured, saveReview, underLimit } from "@/lib/admin/data";

export type ReviewState = { error: string; done: boolean };

const field = (form: FormData, key: string, max: number) => String(form.get(key) ?? "").trim().slice(0, max);

export async function submitReview(_prev: ReviewState, form: FormData): Promise<ReviewState> {
  if (field(form, "website_url", 200)) return { error: "", done: true }; // filled only by spam bots
  if (!isDbConfigured()) return { error: "Reviews can't be sent right now. Please send your review to Jaider on WhatsApp.", done: false };

  const name = field(form, "name", 80);
  const business = field(form, "business", 100);
  const role = field(form, "role", 60);
  const text = field(form, "text", 1200);
  const rating = Number(field(form, "rating", 1));
  if (!name) return { error: "Please enter your name.", done: false };
  if (!(rating >= 1 && rating <= 5)) return { error: "Please choose a star rating.", done: false };
  if (text.length < 20) return { error: "Please write a few sentences about working with us.", done: false };
  if (form.get("consent") !== "on") return { error: "Please confirm that we may show your review on our website.", done: false };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  if (!(await underLimit(`review:${ip}`, 3))) return { error: "Too many reviews were sent from this connection. Please try again later.", done: false };

  await saveReview({ id: randomUUID(), name, business, role, rating, text, status: "pending", createdAt: new Date().toISOString() });
  return { error: "", done: true };
}
