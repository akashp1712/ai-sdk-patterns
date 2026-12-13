import assert from "node:assert/strict";
import { test } from "node:test";
import { POST as chat } from "../app/api/chat/route";
import { POST as generate } from "../app/api/generate/route";
import { proxy } from "../proxy";

test("disabled routes reject even with credentials, before parsing or provider I/O", async (t) => {
  // Replace the test process environment wholesale. Never inspect developer secrets.
  const original = process.env;
  t.after(() => { process.env = original; });
  process.env = {
    NODE_ENV: "test",
    AI_GATEWAY_API_KEY: "mock",
    ANTHROPIC_API_KEY: "mock",
    OPENAI_API_KEY: "mock",
    GOOGLE_GENERATIVE_AI_API_KEY: "mock",
  };
  const fetch = t.mock.method(globalThis, "fetch", () => assert.fail("unexpected network call"));
  const request = new Request("http://localhost/", { method: "POST", body: "invalid" });
  const json = t.mock.method(request, "json", () => assert.fail("unexpected body read"));

  for (const flag of [undefined, "false", "1", "TRUE", "true "]) {
    if (flag !== undefined) process.env.ENABLE_AI_ROUTES = flag;
    assert.equal(proxy().status, 503);
    for (const post of [chat, generate]) {
      const response = await post(request);
      assert.equal(response.status, 503);
      assert.match((await response.json()).error, /disabled/);
    }
  }
  assert.equal(json.mock.callCount(), 0);
  assert.equal(fetch.mock.callCount(), 0);
});
