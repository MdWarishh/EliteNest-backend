// src/services/groq.service.js
import Groq from "groq-sdk";

let client = null;
const getClient = () => {
  if (!client) {
    const key = process.env.GROQ_API_KEY;
    if (!key) throw new Error("GROQ_API_KEY not set in .env");
    client = new Groq({ apiKey: key });
  }
  return client;
};

// ─── In-Memory Cache ───────────────────────────────────
const cache = new Map();
const CACHE_TTL = 10 * 60 * 1000; // 10 min

const getCacheKey = (prompt, cfg) =>
  `${prompt.slice(0, 120)}_t${cfg?.temperature}_m${cfg?.maxTokens}`;

// ─── Models (fallback order) ───────────────────────────
const MODELS = [
  "llama-3.3-70b-versatile",   // best quality
  "llama-3.1-8b-instant",      // fast fallback
  "mixtral-8x7b-32768",        // alternative
];

// ─── Core caller ──────────────────────────────────────
const _call = async (prompt, config = {}) => {
  const groq = getClient();
  let lastError;

  for (const model of MODELS) {
    try {
      const completion = await groq.chat.completions.create({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature:  config.temperature  ?? 0.7,
        max_tokens:   config.maxOutputTokens ?? 800,
        top_p:        config.topP         ?? 0.9,
      });

      const text = completion.choices?.[0]?.message?.content ?? "";
      if (text) {
        console.log(`[Groq] ✓ ${model}`);
        return text;
      }
    } catch (err) {
      lastError = err;
      const status = err?.status ?? err?.error?.status;
      console.log(`[Groq] ${model} failed: ${status} — ${err?.message?.slice(0,80)}`);

      // 429 = rate limit, try next model
      if (status === 429) { continue; }
      // 400 = bad request, throw immediately
      if (status === 400) { throw err; }
      // other errors — try next model
      continue;
    }
  }
  throw lastError ?? new Error("All Groq models failed");
};

// ─── Public callGemini (same name — controllers nahi badlne) ──
export const callGemini = async (prompt, config = {}) => {
  // Cache check
  const cacheKey = getCacheKey(prompt, config);
  const cached   = cache.get(cacheKey);
  if (cached && Date.now() - cached.time < CACHE_TTL) {
    console.log("[Groq] Cache hit ✓");
    return cached.value;
  }

  const result = await _call(prompt, config);

  // Cache save
  cache.set(cacheKey, { value: result, time: Date.now() });
  if (cache.size > 150) cache.delete(cache.keys().next().value);

  return result;
};

// ─── JSON Parser (same as before) ─────────────────────
export const parseJSON = (text, type = "object") => {
  const clean   = text.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
  const pattern = type === "array" ? /\[[\s\S]*\]/ : /\{[\s\S]*\}/;
  const match   = clean.match(pattern);
  if (!match) return null;
  try {
    return JSON.parse(match[0]);
  } catch {
    try {
      return JSON.parse(match[0].replace(/,\s*([}\]])/g, "$1"));
    } catch { return null; }
  }
};