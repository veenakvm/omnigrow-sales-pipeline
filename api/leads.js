import { db, authed, body, LEADS } from "./_lib/common.js";

const FIELDS = ["company","segment","city","contact","decisionMaker","source","score","bestModule","pain","hook","stage","channel","lastContact","followups","next","notes","created","drafts"];
const clean = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => FIELDS.includes(k)));

export default async function handler(req, res) {
  if (!authed(req, res)) return;
  try {
    const r = db();
    if (req.method === "GET") {
      const all = (await r.hgetall(LEADS)) || {};
      return res.status(200).json(Object.entries(all).map(([id, v]) => ({ id, ...(typeof v === "string" ? JSON.parse(v) : v) })));
    }
    if (req.method === "POST") {
      // Create or update one lead. Updates merge into the saved lead.
      const b = await body(req);
      const id = String(b.id || "").replace(/[^a-z0-9-]/gi, "").slice(0, 80) ||
        (String(b.company || "lead").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) + "-" + Math.random().toString(36).slice(2, 7));
      const old = (await r.hget(LEADS, id)) || {};
      const lead = { ...(typeof old === "string" ? JSON.parse(old) : old), ...clean(b) };
      if (!lead.company) return res.status(400).json({ error: "Company is required." });
      lead.stage ||= "New";
      await r.hset(LEADS, { [id]: lead });
      return res.status(200).json({ id, ...lead });
    }
    if (req.method === "DELETE") {
      const id = String(req.query?.id || "");
      if (!id) return res.status(400).json({ error: "Missing id." });
      await r.hdel(LEADS, id);
      return res.status(200).json({ ok: true });
    }
    res.setHeader("Allow", "GET, POST, DELETE");
    return res.status(405).json({ error: "Method not allowed." });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Server error." });
  }
}
