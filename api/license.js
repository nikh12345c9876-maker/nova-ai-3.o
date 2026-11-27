// POST /api/license
//   {action:"ping"}                                   -> checks the server is set up
//   {action:"verify", code}                           -> checks a customer's unlock code
//   {action:"mint", adminToken, plan, days, name}     -> owner creates a code after payment
// ---- unlock-code helpers (built in, no lib folder needed) ----
// Signed unlock codes / API keys. Format: nova_<payload>.<signature>
// The payload holds the plan, expiry and customer name; the signature uses LICENSE_SECRET.
const crypto = require("crypto");

const b64 = (buf) => Buffer.from(buf).toString("base64url");

function secret() {
  const s = process.env.LICENSE_SECRET;
  if (!s || s.length < 16) throw new Error("LICENSE_SECRET is missing or too short (use 16+ characters).");
  return s;
}

function sign(payload) {
  return b64(crypto.createHmac("sha256", secret()).update(payload).digest());
}

function mint({ plan, days = 30, name = "" }) {
  if (!["pro", "premium", "owner"].includes(plan)) throw new Error("Plan must be pro or premium.");
  const data = { p: plan, e: Date.now() + Number(days) * 86400000, n: String(name).slice(0, 40) };
  const payload = b64(JSON.stringify(data));
  return `nova_${payload}.${sign(payload)}`;
}

function verify(code) {
  try {
    if (typeof code !== "string" || !code.startsWith("nova_")) return null;
    const [payload, sig] = code.slice(5).split(".");
    if (!payload || !sig) return null;
    const good = Buffer.from(sign(payload));
    const given = Buffer.from(sig);
    if (good.length !== given.length || !crypto.timingSafeEqual(good, given)) return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (!data.e || data.e < Date.now()) return null;
    return { plan: data.p, exp: data.e, name: data.n || "" };
  } catch {
    return null;
  }
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  try { return JSON.parse(req.body || "{}"); } catch { return {}; }
}
// ---------------------------------------------------------------

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  const body = readBody(req);

  if (body.action === "ping") {
    return res.json({
      ok: true,
      groqKey: Boolean(process.env.GROQ_API_KEY),
      licenseSecret: Boolean(process.env.LICENSE_SECRET),
      admin: Boolean(process.env.ADMIN_TOKEN),
    });
  }

  if (body.action === "verify") {
    const lic = verify(body.code);
    if (!lic) return res.status(400).json({ ok: false, error: "This code is not valid or has expired." });
    return res.json({ ok: true, ...lic });
  }

  // Owner pass: every plan free for life (100 years), unlimited chats. Needs ADMIN_TOKEN.
  if (body.action === "owner") {
    if (!process.env.ADMIN_TOKEN || body.adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({ error: "Wrong admin password." });
    }
    try {
      const code = mint({ plan: "owner", days: 36500, name: "Owner" });
      return res.json({ ok: true, code, plan: "owner", exp: verify(code).exp });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  }

  if (body.action === "mint") {
    if (body.plan === "owner") return res.status(400).json({ error: "Plan must be pro or premium." });
    if (!process.env.ADMIN_TOKEN || body.adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(401).json({ error: "Wrong admin password." });
    }
    try {
      const code = mint({ plan: body.plan, days: body.days || 30, name: body.name || "" });
      return res.json({ ok: true, code });
    } catch (e) {
      return res.status(400).json({ error: e.message });
    }
  }

  return res.status(400).json({ error: "Unknown action." });
};
