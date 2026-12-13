import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { simulateReadableStream } from "ai";
import { MockLanguageModelV3, MockProviderV3 } from "ai/test";
import type { GuidedLab } from "../lib/lab-guides";

const requests = {
  "generative-ui": "Show a weather card for Tokyo",
  "tool-calling": "Calculate 42 * 17",
  "rag-pipeline": "What does streamText return?",
};

function provider(lab: GuidedLab) {
  const card = lab === "generative-ui";
  let first = true;
  return new MockLanguageModelV3({
    doStream: async () => {
      const call = first && lab !== "rag-pipeline";
      first = false;
      return {
        stream: simulateReadableStream({
          chunks: [
            ...(call ? [{
              type: "tool-call" as const,
              toolCallId: "sample",
              toolName: card ? "showWeather" : "calculator",
              input: JSON.stringify(card
                ? { city: "Tokyo", temp: 21, condition: "cloudy" }
                : { left: 42, operator: "*", right: 17 }),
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
const model = provider(id as GuidedLab);
globalThis.AI_SDK_DEFAULT_PROVIDER = new MockProviderV3({ languageModels: { "test/mock": model } });
const { POST } = await import(pathToFileURL(resolve(route)).href);
const response: Response = await POST(new Request(`http://localhost${api}`, {
  method: "POST",
  body: JSON.stringify({
    messages: [{ id: "u", role: "user", parts: [{ type: "text", text: requests[id as GuidedLab] }] }],
  }),
}));
assert.equal(response.status, 200);
const stream = await response.text();
assert.doesNotMatch(stream, /"type":"(tool-output-error|error)"/);
const calls = model.doStreamCalls;
assert.equal(calls.length, id === "tool-calling" ? 2 : 1);
assert.ok(JSON.stringify(calls[0].prompt).includes(requests[id as GuidedLab]));
if (id === "generative-ui") {
  assert.match(stream, /"type":"tool-output-available".*"city":"Tokyo"/);
} else if (id === "tool-calling") {
  assert.match(stream, /"result":714/);
  assert.match(JSON.stringify(calls[1].prompt), /714/);
} else {
  assert.match(JSON.stringify(calls[0].prompt), /Document 1.*toUIMessageStreamResponse/);
  assert.match(stream, /mock answer/);
}
