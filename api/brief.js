import { db, authed, body, BRIEF, DEFAULT_BRIEF } from "./_lib/common.js";

export default async function handler(req, res) {
  if (!authed(req, res)) return;
  try {
    const r = db();
    if (req.method === "GET") return res.status(200).json({ text: (await r.get(BRIEF)) || DEFAULT_BRIEF });
    if (req.method === "PUT") {
      const { text } = await body(req);
      if (typeof text !== "string" || !text.trim()) return res.status(400).json({ error: "Brief is empty." });
      await r.set(BRIEF, text.slice(0, 8000));
      return res.status(200).json({ ok: true });
    }
    res.setHeader("Allow", "GET, PUT");
    return res.status(405).json({ error: "Method not allowed." });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Server error." });
  }
}
