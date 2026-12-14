import { Redis } from "@upstash/redis";
import { timingSafeEqual } from "node:crypto";

let redis;
export function db() {
  if (!redis) {
    const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!url || !token) throw new Error("Database not connected. Add Upstash Redis to the Vercel project.");
    redis = new Redis({ url, token });
  }
  return redis;
}

// Every API call must send the app password in the x-app-password header.
export function authed(req, res) {
  const want = process.env.APP_PASSWORD || "";
  const got = String(req.headers["x-app-password"] || "");
  const a = Buffer.from(got), b = Buffer.from(want);
  if (!want || a.length !== b.length || !timingSafeEqual(a, b)) {
    res.status(401).json({ error: want ? "Wrong password." : "APP_PASSWORD is not set on the server." });
    return false;
  }
  return true;
}

export async function body(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  let s = "";
  for await (const c of req) s += c;
  return s ? JSON.parse(s) : {};
}

export const LEADS = "omnigrow:leads";
export const BRIEF = "omnigrow:brief";

export const DEFAULT_BRIEF = `OmniGrow (omnigrowcom.in): one platform for business growth. Lead generation, lead management, CRM, AI workflow automation, finance suite (invoices, payments, expenses).
Promise: replace 4-5 separate tools with one, so owners stop losing leads and money between apps.
Segments and pains:
1. Healthcare clinics (20-50 new patients a week): missed enquiries, no reminders, no-shows, patients not returning, manual billing.
2. Skin and aesthetic clinics: Instagram/WhatsApp enquiries lost, multi-session packages not tracked, no follow-up after first visit.
3. Real estate agents: portal and ad leads scattered, slow callback, site visits not followed up, commissions in Excel.
4. Insurance agents: renewals missed, manual reminders, no record of each client's policies.
5. Loan agents (DSAs): documents over WhatsApp, file status unclear, payouts tracked by hand.
Region: India, metros first, then fast-growing cities. Best targets: growing businesses with weak digital support.
Pricing: not set yet (do not mention prices).
Demo: 15-minute demo. Demo link: not set yet.
Sender: [Your name], OmniGrow
Tone: friendly, short, no hype, Indian English.
Never: discounts, guarantees, invented results or customer names, medical claims, features we do not have.`;
