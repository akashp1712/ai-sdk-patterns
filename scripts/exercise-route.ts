import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { simulateReadableStream } from "ai";
import { MockLanguageModelV3, MockProviderV3 } from "ai/test";


const requests = {
  "human-in-the-loop": "Draft a sample email",
  "text-to-sql": "Count employees",
  "multi-step-agent": "Calculate 42 * 17",
  "generative-ui": "Show a weather card for Tokyo",
  "tool-calling": "Calculate 42 * 17",
  "rag-pipeline": "What does streamText return?",
};

type Lab = keyof typeof requests;
const arithmetic = { left: 42, operator: "*", right: 17 };
const tools = {
  "generative-ui": { name: "showWeather", input: { city: "Tokyo", temp: 21, condition: "cloudy" } },
  "tool-calling": { name: "calculator", input: arithmetic },
  "multi-step-agent": { name: "calculate", input: arithmetic },
  "text-to-sql": { name: "executeSql", input: { query: "SELECT count(*) AS total FROM employees" } },
  "human-in-the-loop": { name: "sendEmail", input: { to: "team@example.org", subject: "Test", body: "Test" } },
};

function provider(lab: Lab) {
  let first = true;
  return new MockLanguageModelV3({
    doStream: async () => {
      const call = first && lab !== "rag-pipeline" ? tools[lab] : undefined;
      first = false;
      return {
        stream: simulateReadableStream({
          chunks: [
            ...(call ? [{
              type: "tool-call" as const,
              toolCallId: "sample",
              toolName: call.name,
              input: JSON.stringify(call.input),
            }] : [
              { type: "text-start" as const, id: "t" },
              { type: "text-delta" as const, id: "t", delta: "mock answer" },
              { type: "text-end" as const, id: "t" },
            ]),
            {
              type: "finish",
              finishReason: { unified: call ? "tool-calls" : "stop", raw: undefined },
              usage: {
                inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
                outputTokens: { total: 1, text: 1, reasoning: undefined },
              },
            },
          ],
        }),
      };
    },
  });
}

// Run in the extracted project so its own @/* paths resolve in tsx.
globalThis.fetch = async () => assert.fail("network disabled");
const [, , id, route] = process.argv;
const api = route.slice(3, -"/route.ts".length);
const model = provider(id as Lab);
globalThis.AI_SDK_DEFAULT_PROVIDER = new MockProviderV3({ languageModels: { "test/mock": model } });
const { POST } = await import(pathToFileURL(resolve(route)).href);
const response: Response = await POST(new Request(`http://localhost${api}`, {
  method: "POST",
  body: JSON.stringify({
    messages: [{ id: "u", role: "user", parts: [{ type: "text", text: requests[id as Lab] }] }],
  }),
}));
assert.equal(response.status, 200);
const stream = await response.text();
assert.doesNotMatch(stream, /"type":"(tool-output-error|error)"/);
const calls = model.doStreamCalls;
assert.equal(calls.length, ["tool-calling", "text-to-sql", "multi-step-agent"].includes(id) ? 2 : 1);
assert.ok(JSON.stringify(calls[0].prompt).includes(requests[id as Lab]));
if (id === "generative-ui") {
  assert.match(stream, /"type":"tool-output-available".*"city":"Tokyo"/);
} else if (id === "human-in-the-loop") {
  assert.match(stream, /"type":"tool-approval-request"/);
  assert.doesNotMatch(stream, /"type":"tool-output-available"/);
} else if (id === "text-to-sql") {
  assert.match(stream, /"total":12/);
  assert.match(JSON.stringify(calls[1].prompt), /total/);
} else if (id === "tool-calling" || id === "multi-step-agent") {
  assert.match(stream, /"result":714/);
  assert.match(JSON.stringify(calls[1].prompt), /714/);
} else {
  assert.match(JSON.stringify(calls[0].prompt), /Document 1.*toUIMessageStreamResponse/);
  assert.match(stream, /mock answer/);
}
