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

module.exports = { mint, verify, readBody };
