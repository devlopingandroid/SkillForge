// Local contract only. Never accept uploads until user authentication exists.
export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    const reply = (status, obj) => Response.json(obj, { status });
    if (path === "/health")
      return reply(200, {
        api: "ok",
        sync: false,
        coach: !!(env.GEMINI_KEY && env.MODEL && env.LIMITER),
      });
    if (req.method !== "POST") return reply(405, { error: "POST required" });
    if (path === "/sync")
      return reply(503, { error: "Keep changes on device" });
    if (path !== "/coach") return reply(404, { error: "Unknown route" });
    const fallback = (code) =>
      reply(code, { error: "Use the saved lesson and practice." });
    if (!env.GEMINI_KEY || !env.MODEL || !env.LIMITER) return fallback(503);
    try {
      const { success } = await env.LIMITER.limit({
        key: req.headers.get("CF-Connecting-IP") || "local",
      });
      if (!success) return fallback(429);
      const { tag } = await req.json().catch(() => ({}));
      const topics = new Map([
        ["references", "shared JavaScript references"],
        ["scope", "JavaScript block scope"],
        ["indices", "zero-based indices"],
        ["stack", "stack pop order"],
      ]);
      if (!topics.has(tag)) return fallback(400);
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" +
          encodeURIComponent(env.MODEL) +
          ":generateContent",
        {
          method: "POST",
          headers: {
            "x-goog-api-key": env.GEMINI_KEY,
            "Content-Type": "application/json",
          },
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text:
                      "Explain " +
                      topics.get(tag) +
                      " with a short example. Never assign scores.",
                  },
                ],
              },
            ],
            generationConfig: { maxOutputTokens: 350 },
          }),
        },
      );
      if (!response.ok) return fallback(response.status === 429 ? 429 : 502);
      const text = (await response.json()).candidates?.[0]?.content?.parts?.[0]
        ?.text;
      if (
        typeof text !== "string" ||
        !text.trim() ||
        text.includes(env.GEMINI_KEY)
      )
        return fallback(502);
      return reply(200, {
        message: text.slice(0, 1600),
        notice: "AI explanations may be incorrect.",
      });
    } catch {
      return fallback(503);
    }
  },
};
