// POST /api/chat  — the only place your Groq key is used. Visitors never see it.
// Website use: body {messages, mode, json, license}
// Public API (Pro/Premium customers): header "Authorization: Bearer nova_..." + body {messages}
const { verify, readBody } = require("../lib/license");

// Change models here any time. See https://console.groq.com/docs/models
const MODELS = {
  free: "llama-3.1-8b-instant",
  pro: "llama-3.3-70b-versatile",
  premium: "openai/gpt-oss-120b",
};
const WEB_MODELS = { free: "groq/compound-mini", pro: "groq/compound", premium: "groq/compound" };
const VISION_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct";
const MAX_TOKENS = { free: 1500, pro: 3000, premium: 6000 };

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: "Server is missing GROQ_API_KEY." });

  const body = readBody(req);
  const bearer = (req.headers.authorization || "").replace(/^Bearer\s+/i, "").trim();
  const lic = verify(bearer || body.license);

  if (bearer && !lic) return res.status(401).json({ error: "Invalid or expired API key." });
  if (bearer && !["pro", "premium", "owner"].includes(lic.plan)) {
    return res.status(403).json({ error: "The API is included in Pro and Premium plans." });
  }
  // The owner gets the best (Premium) models with extra room for long answers.
  const isOwner = lic?.plan === "owner";
  const plan = isOwner ? "premium" : (lic ? lic.plan : "free");

  let { messages, mode = "chat", json = false } = body;
  if (!Array.isArray(messages) || !messages.length) return res.status(400).json({ error: "messages must be a non-empty array." });
  messages = messages.slice(-30);

  let model = MODELS[plan] || MODELS.free;
  if (mode === "web") model = WEB_MODELS[plan];
  if (mode === "vision") model = VISION_MODEL;

  const payload = {
    model,
    messages,
    temperature: 0.6,
    max_completion_tokens: isOwner ? 8000 : MAX_TOKENS[plan],
  };
  if (json && mode !== "web") payload.response_format = { type: "json_object" };

  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
      body: JSON.stringify(payload),
    });
    const d = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: d.error?.message || "The AI service returned an error." });
    return res.json({ text: d.choices?.[0]?.message?.content || "", model, plan });
  } catch (e) {
    return res.status(502).json({ error: "Could not reach the AI service. Try again." });
  }
};
