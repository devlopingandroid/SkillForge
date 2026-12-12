import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.mjs";
test("offline API boundary, limits and provider failures", async (t) => {
  const call = (path, env = {}) =>
    worker.fetch(
      new Request("https://localhost/" + path, {
        method: "POST",
        body: JSON.stringify({ tag: "scope", name: "private" }),
      }),
      env,
    );
  assert.equal((await call("health")).status, 200);
  for (const route of ["sync", "coach"])
    assert.equal((await call(route)).status, 503);
  const env = {
    GEMINI_KEY: "fixture",
    MODEL: "demo",
    LIMITER: { limit: () => ({ success: false }) },
  };
  assert.equal((await call("coach", env)).status, 429);
  env.LIMITER.limit = () => ({ success: true });
  const mock = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 429 }),
  );
  assert.equal((await call("coach", env)).status, 429);
  assert.ok(!mock.mock.calls[0].arguments[1].body.includes("private"));
  mock.mock.mockImplementation(async () => {
    throw Error();
  });
  assert.equal((await call("coach", env)).status, 503);
});
