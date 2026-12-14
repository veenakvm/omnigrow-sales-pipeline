import { db, authed, LEADS } from "./_lib/common.js";
import seed from "../data/seed-leads.js";

// Loads the starter leads once, only when the pipeline is empty.
export default async function handler(req, res) {
  if (!authed(req, res)) return;
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Method not allowed." }); }
  try {
    const r = db();
    if ((await r.hlen(LEADS)) > 0) return res.status(409).json({ error: "The pipeline already has leads." });
    await r.hset(LEADS, Object.fromEntries(seed.map(({ id, ...lead }) => [id, lead])));
    return res.status(200).json({ added: seed.length });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Server error." });
  }
}
