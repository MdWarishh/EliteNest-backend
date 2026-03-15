// src/services/gemini.service.js  (Groq powered)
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

// ─── Models ────────────────────────────────────────────
const MODELS = [
  "llama-3.3-70b-versatile",  // best instruction following
  "llama-3.1-70b-versatile",  // fallback
  "llama-3.1-8b-instant",     // fast fallback
];

// ─── Cache ─────────────────────────────────────────────
const cache = new Map();
const CACHE_TTL = 10 * 60 * 1000;

const getCacheKey = (input, cfg) => {
  const str = typeof input === "string" ? input : JSON.stringify(input);
  return `${str.slice(0, 120)}_t${cfg?.temperature}`;
};

// ─── Core caller ───────────────────────────────────────
const _call = async (input, config = {}) => {
  const groq = getClient();

  // input = string (other controllers) OR messages array (chat)
  const messages = Array.isArray(input)
    ? input
    : [{ role: "user", content: input }];

  let lastError;
  for (const model of MODELS) {
    try {
      const completion = await groq.chat.completions.create({
        model,
        messages,
        temperature:  config.temperature    ?? 0.7,
        max_tokens:   config.maxOutputTokens ?? 800,
        top_p:        config.topP            ?? 0.9,
      });

      const text = completion.choices?.[0]?.message?.content ?? "";
      if (text) {
        console.log(`[Groq] ✓ ${model}`);
        return text;
      }
    } catch (err) {
      lastError = err;
      const status = err?.status ?? err?.error?.status;
      console.log(`[Groq] ${model} failed: ${status}`);
      if (status === 400) throw err;
      continue; // 429 ya kuch bhi — next model try karo
    }
  }
  throw lastError ?? new Error("All Groq models failed");
};

// ─── Public callGemini ─────────────────────────────────
export const callGemini = async (input, config = {}) => {
  // Chat (messages array) — cache mat karo, har conversation unique hai
  if (Array.isArray(input)) {
    return await _call(input, config);
  }

  // String prompts (tips, budget, palette) — cache karo repeat queries ke liye
  const cacheKey = getCacheKey(input, config);
  const cached   = cache.get(cacheKey);
  if (cached && Date.now() - cached.time < CACHE_TTL) {
    console.log("[Groq] Cache hit ✓");
    return cached.value;
  }

  const result = await _call(input, config);

  cache.set(cacheKey, { value: result, time: Date.now() });
  if (cache.size > 150) cache.delete(cache.keys().next().value);

  return result;
};

// ─── JSON Parser ───────────────────────────────────────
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