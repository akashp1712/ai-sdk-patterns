import type { LearningTrack } from "./learning-types";

const TOKEN_TOY_CODE = `// Illustration only — not how you call a model.
// The model always asks: "what token comes next?"

let soFar = "The cat";
soFar += " sat";   // next token
soFar += " on";    // next token
soFar += " the";   // next token
soFar += " mat";   // next token
// soFar === "The cat sat on the mat"`;

const RAW_API_JSON = `{
  "model": "gpt-4.1-mini",
  "messages": [
    { "role": "user", "content": "Name one TypeScript feature." }
  ]
}

// Typical JSON back (simplified):
{
  "choices": [
    { "message": { "role": "assistant", "content": "Static typing." } }
  ],
  "usage": { "input_tokens": 18, "output_tokens": 4 }
}`;

const GET_MODEL_CODE = `import type { LanguageModel } from "ai";

export function getModel(id?: string): LanguageModel {
  const raw = id ?? process.env.DEFAULT_MODEL ?? "anthropic/claude-sonnet-4-5";
  const gatewayId = raw.includes("/") ? raw : raw.replace(":", "/");
  return gatewayId as LanguageModel;
}

// generateText({ model: getModel(), … })
// DEFAULT_MODEL=anthropic/claude-sonnet-4-5 → anthropic/claude-sonnet-4-5 via AI Gateway`;

const THREAD_JSON = `[
  { "role": "system", "content": "You are a tutor. Short answers." },
  { "role": "user", "content": "What is a token?" },
  { "role": "assistant", "content": "A small chunk of text the model reads or writes." },
  { "role": "user", "content": "Who pays for tokens?" }
]
// Next assistant message = the chat response.`;

const USE_CHAT_CODE = `"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState } from "react";

export function Chat() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const busy = status !== "ready";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        sendMessage({ text: input });
        setInput("");
      }}
    >
      <input value={input} onChange={(e) => setInput(e.target.value)} disabled={busy} />
    </form>
  );
}`;

const BAD_JSON_CODE = `const { text } = await generateText({
  model: getModel(),
  prompt: "Return JSON with name and role. JSON only.",
});

const data = JSON.parse(text);
// Often throws: the model added markdown fences or a preface.`;

const EMBED_CODE = `import { embed } from "ai";

const { embedding } = await embed({
  model: "openai/text-embedding-3-small",
  value: "How do I stream with the AI SDK?",
});

// embedding is number[] — store it, then search by cosine similarity.`;

const GENERATE_TEXT_CODE = `import { generateText } from "ai";
import { getModel } from "@/lib/model";

const { text } = await generateText({
  model: getModel(),
  prompt: "Explain TypeScript in one sentence.",
});

console.log(text);`;

const GENERATE_CHAT_CODE = `import { generateText } from "ai";
import { getModel } from "@/lib/model";

const { text } = await generateText({
  model: getModel(),
  messages: [
    { role: "system", content: "You are a concise tutor. Short answers only." },
    { role: "user", content: "What is an LLM?" },
  ],
});`;

const STREAM_ROUTE_CODE = `import { streamText } from "ai";
import { getModel } from "@/lib/model";

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: getModel(),
    messages,
  });

  return result.toUIMessageStreamResponse();
}`;

const STRUCTURED_CODE = `import { generateText, Output } from "ai";
import { z } from "zod";
import { getModel } from "@/lib/model";

const profileSchema = z.object({
  name: z.string(),
  role: z.string(),
  skills: z.array(z.string()),
});

const { output } = await generateText({
  model: getModel(),
  output: Output.object({ schema: profileSchema }),
  prompt: "Generate a profile for a TypeScript AI engineer.",
});`;

export const fundamentalsTrack: LearningTrack = {
  id: "fundamentals",
  title: "The model",
  description:
    "A language model predicts the next token. This chapter is how you talk to one — in TypeScript, with the AI SDK.",
  difficulty: "beginner",
  days: [
    {
      dayNumber: 1,
      id: "day-1",
      title: "How AI apps work",
      summary:
        "You'll learn what an LLM is, how OpenAI-style APIs work, and why we use the Vercel AI SDK instead of raw HTTP.",
      estimatedMinutes: 48,
      topics: [
        {
          number: "01",
          id: "what-is-llm",
          title: "What is an LLM?",
          summary:
            "A large language model predicts the next chunk of text. It is not a database and it does not 'know' your app.",
          badges: ["theory"],
          resourceCount: 1,
          estimatedMinutes: 18,
          relatedPatternIds: [],
          sections: [
            {
              id: "hook",
              title: "After this topic",
              paragraphs: [
                "You will be able to explain, in your own words, what happens between a user pressing send and a reply appearing on screen — including what the model can see, what it cannot, and what you are paying for.",
                "If someone asks “does the AI know our customers?”, you will have a precise answer: only if you put that data in the request.",
              ],
            },
            {
              id: "start",
              title: "Start from zero",
              lead: "If you have never built with AI before, start here: an LLM is just a program that continues text.",
              paragraphs: [
                "An LLM is a program that writes text. That is the whole product, at the lowest level. You give it some text. It writes more text. ChatGPT, Claude, Gemini, and the model behind this course all do that one job.",
                "The name is just a description. Large: the file is huge, trained on a huge amount of writing. Language: it works on words, code, and other text. Model: it is a learned function, not a database of facts and not a set of if/else rules you wrote.",
                "You do not run this program on your laptop in a product. A company (OpenAI, Anthropic, Google, …) hosts it. Your server sends them the text so far. They send back the continuation. The next two topics are how that request looks, and why we wrap it in the AI SDK instead of raw HTTP.",
              ],
            },
            {
              id: "definition",
              title: "The only operation: next token",
              callout:
                "A token is a small chunk of text — sometimes a word, sometimes part of a word, sometimes punctuation. An LLM’s only job at runtime is: given the tokens so far, pick the next one.",
              paragraphs: [
                "When you type a question into a chat box, it feels like the model “answers”. Internally it does not retrieve a stored answer. It looks at every token you sent — the question, any system instructions, any previous turns — and asks one question: what token is most likely to come next?",
                "Then it asks again, with that new token now part of the input. Then again. The reply you read is that sequence, decoded back into characters. It stops when it emits a stop token, or when you cap the length.",
                "This is why a long answer takes longer than a short one: the model cannot skip ahead. Token two cannot be chosen until token one exists. Streaming (Day 3) is just showing you those tokens as they are born, instead of waiting for the last one.",
                "It is also why the model can sound sure and still be wrong. “Likely English” is not the same as “true”. Your job as an engineer is to constrain the guessing — with the prompt, with tools, with a schema, with checks — so the likely text is also useful text.",
              ],
              diagramId: "llm-call",
              listItems: [
                "Prompt — everything you send in: instructions, the user question, chat history, maybe retrieved documents",
                "Token — the unit the model reads and writes (not the same as a word)",
                "Completion — the tokens it writes back; decoded, that is the reply",
                "Context window — the maximum number of tokens it can see at once. Overflow and it forgets the beginning. We go deep on this in Context.",
              ],
            },
            {
              id: "tokens",
              title: "Tokens, slowly",
              paragraphs: [
                "English is not what the model sees. A tokenizer splits your string into a list of integers. Each integer is a token id. “Hello” might be one token. “TypeScript” might be one or two. A space, a newline, and `{` are tokens too. Code is often more tokens than the same idea in prose, which is why dumping a whole file into a prompt is expensive.",
                "You will never write the loop below in an app. It exists to make the idea physical: the model extends a string one chunk at a time. The provider runs the real loop on GPUs. You send a prompt and read a completion.",
                "Billing is almost always: tokens in plus tokens out, times the model’s price. A long system prompt costs you on every call, even if the user only said “hi”. A long reply costs more than “OK”. That is not a footnote. It is the unit of every production decision later — how much history to keep, whether to retrieve documents, when to summarize.",
              ],
              codeBlocks: [
                {
                  filename: "tokens-idea.ts",
                  code: TOKEN_TOY_CODE,
                  walkthrough: [
                    {
                      title: "This is the idea, not an API",
                      body: "There is no npm function called nextToken in your app. generateText and streamText are the APIs. Underneath, the provider is doing this loop.",
                    },
                    {
                      title: "Tokens are not words",
                      body: "“TypeScript” might be one token or two, depending on the tokenizer. That is why token count ≠ word count, and why cost calculators ask for tokens.",
                    },
                    {
                      title: "The past is the only input",
                      body: "Each new token is chosen from everything already in the string — prompt plus tokens written so far. The model has no separate scratchpad unless you put one in the text (a later pattern: tool results, retrieved docs).",
                    },
                  ],
                },
              ],
            },
            {
              id: "mental-model",
              title: "A mental model that survives contact with production",
              paragraphs: [
                "Treat the model as a very fast autocomplete that has read a lot of public text. It is extraordinarily good at continuing the kind of writing it has seen: answers, code, emails, JSON that looks like JSON. It is not looking at your Postgres. It did not attend yesterday’s standup. It cannot hit an HTTP API unless you give it a tool and run that tool yourself.",
                "Statelessness follows from the same idea. Each HTTP call is a fresh one. If you want a conversation, you send the previous messages again. If you omit a turn, that turn never happened as far as the model is concerned. “Memory” in a chat app is your array, your database, or your summary — not a session living inside the model.",
                "Your product therefore has three jobs, and only three: gather the right text (instructions, history, maybe documents or tool results), call the model on the server, and show or store what came back. The rest of this course is those three jobs, done carefully, in TypeScript.",
              ],
              diagramId: "three-jobs",
            },
            {
              id: "train-vs-call",
              title: "You are not training a model",
              paragraphs: [
                "Training is the expensive, one-time (or rare) process that produced the weights: billions of parameters nudged so that “predict the next token” works on a huge corpus. You will not do that in this course. Almost nobody building a product does.",
                "Inference is the cheap-per-call process: load those weights, feed them your tokens, sample the next ones. That is what you buy from a provider. Fine-tuning exists, and it is a later, optional lever. For everything in this track, the model is a black box with a prompt in and tokens out.",
                "That split is freeing. You do not need a GPU cluster. You do need to get good at what goes into the box, and at not trusting the output blindly.",
              ],
              diagramId: "train-vs-infer",
            },
            {
              id: "control",
              title: "What you actually control",
              paragraphs: [
                "You pick the model (a snapshot with a name — we will use a Gateway id like anthropic/claude-sonnet-4-5). You pick the text it sees. You cap how many tokens it may write. You can ask it to be more or less random (temperature). You can stop it early. You can require a JSON shape. You can let it call your functions.",
                "You do not control the internal “thoughts”. Chain-of-thought you see in a product is still tokens — text the model was asked to write before the answer. Useful, sometimes. Not a debugger for the weights.",
                "The practical rule: if it is not in the request, the model does not have it. That one sentence explains most “the AI forgot” bugs, most hallucinated prices, and most leaking of secrets (because someone put the secret in the prompt).",
              ],
              diagramId: "request-world",
            },
            {
              id: "not",
              title: "What it is not",
              paragraphs: [
                "It is not your database. Yesterday’s orders exist only if you query them and put the rows in the prompt, or expose a tool that does.",
                "It is not a search engine. It cannot browse your docs unless you retrieve chunks first (RAG — a later chapter) or give it a search tool.",
                "It is not a source of truth. It will invent APIs, package names, and citations that look real. For facts that must be right, you fetch them in code and then ask the model to write in terms of that data.",
                "It is not your auth layer. Never put the provider API key in the browser. The model call belongs on the server. The next topic is that HTTP call.",
              ],
            },
            {
              id: "tradeoffs",
              title: "Trade-offs you will keep meeting",
              paragraphs: [
                "A bigger, slower model is usually better at hard instructions and long context. A smaller, cheaper model is enough for classification, routing, and short copy. There is no single right model — there is a budget and a failure mode.",
                "More context (history, docs, tool output) often helps until it does not: you pay for every token, and past a point the model dilutes. Context engineering is the name for that problem. We will treat it as its own chapter.",
                "You do not need to memorize this list. You need the reflex: every extra token is cost and noise; every missing token is a fact the model will guess.",
              ],
            },
            {
              id: "stack",
              title: "Where this course is going",
              paragraphs: [
                "We stay on one stack so the code you copy is the code you ship: AI SDK v6, Next.js on Vercel (Fluid Compute — streaming does not need Edge), and Vercel AI Gateway for models. Keys stay on the server.",
                "First you will see the raw HTTP shape (next topic), then the SDK that hides it. Then a full reply, then a stream, then JSON you can trust, then embeddings. After that: the agent loop — the model calling your code until it can answer.",
                "eve exists for durable, filesystem-shaped agents (sessions, sandboxes, channels). We mention it when a Route Handler is the wrong shape. For these lessons, generateText / streamText plus getModel() is the layer.",
              ],
            },
          ],
        },
        {
          number: "02",
          id: "provider-apis",
          title: "OpenAI APIs and the others",
          summary:
            "Providers expose HTTP APIs. You send JSON, they return a completion. You pay per token.",
          badges: ["theory"],
          resourceCount: 1,
          estimatedMinutes: 14,
          relatedPatternIds: [],
          sections: [
            {
              id: "hook",
              title: "After this topic",
              paragraphs: [
                "You will be able to describe the network call behind “the app uses AI”: who holds the key, what JSON goes out, what comes back, and why you should not copy that JSON by hand for every vendor.",
              ],
            },
            {
              id: "api",
              title: "What an API is here",
              callout:
                "An API is a contract over the network. Your server sends HTTPS. The provider sends JSON back. An API key proves who is paying.",
              paragraphs: [
                "In the last topic the model was a function: tokens in, tokens out. In a product that function lives in someone else’s datacenter. You reach it the same way you reach Stripe or GitHub: an HTTPS request from your server.",
                "OpenAI, Anthropic, Google, and others each host models. Each publishes a REST API and an official SDK. The shapes rhyme: which model, a list of messages, optional knobs like temperature and max output tokens. The URLs, header names, and JSON field names do not rhyme. That mismatch is why people get stuck on “the OpenAI tutorial” when their key is for Anthropic.",
                "The request must leave from a server you control. If the browser held the provider key, anyone could copy it and spend your money. In Next.js that server is a Route Handler — a file like app/api/chat/route.ts that runs on Vercel, not in the user’s tab.",
              ],
              diagramId: "provider-api",
              listItems: [
                "Provider — the company hosting the model (OpenAI, Anthropic, Google, …)",
                "API key — a secret that authenticates the request and ties it to a bill",
                "Model id — which snapshot you want (a named GPT, Claude, Gemini, …)",
                "Usage — input tokens plus output tokens; that is the line item",
              ],
            },
            {
              id: "shape",
              title: "What the JSON looks like",
              paragraphs: [
                "You do not need to memorize this object. The AI SDK will build it. Seeing it once makes “call OpenAI” concrete: a POST, a messages array, a completion, a usage object. Anthropic and Google use different field names for the same idea. That is the entire reason the next topic exists.",
                "Read the request top to bottom. model picks the weights. messages is the entire world the model is allowed to see for this call. The response’s message is the new assistant turn. usage is how you were billed, even if you ignore it in code.",
              ],
              codeBlocks: [
                {
                  filename: "openai-shaped-request.json",
                  code: RAW_API_JSON,
                  walkthrough: [
                    {
                      title: "messages is the chat",
                      body: "A list of roles and content. Tomorrow we treat this as the real data model of a chat app. If a turn is not in this list, the model did not see it.",
                    },
                    {
                      title: "usage is the bill",
                      body: "input_tokens + output_tokens, each with a price. A long prompt costs even if the reply is “OK”. Output is usually priced higher than input.",
                    },
                    {
                      title: "This JSON is vendor-shaped",
                      body: "choices[0].message is OpenAI’s envelope. Anthropic uses content blocks. Do not parse this by hand in product code — that is what the SDK is for.",
                    },
                  ],
                },
              ],
            },
            {
              id: "gateway",
              title: "One key, many providers",
              paragraphs: [
                "You can take a key from OpenAI and call api.openai.com. You can take three keys and maintain three SDKs. On Vercel the default path is AI Gateway: one credential (OIDC on deploy, AI_GATEWAY_API_KEY locally), and a model id like openai/gpt-4.1-mini or anthropic/claude-sonnet-4-5. Gateway routes, bills, and can fail over.",
                "That does not change the physics of the last topic. Gateway still sends tokens to a hosted model and still charges for tokens. It changes how many vendor SDKs you import, and how painful it is to switch models.",
                "We will call models through getModel() in every lesson. It turns DEFAULT_MODEL into that Gateway string. You can still point at a single vendor later. The lesson code will not.",
              ],
              diagramId: "keys-on-server",
            },
            {
              id: "why-not-fetch",
              title: "Why we will not start with raw fetch",
              paragraphs: [
                "You could POST this JSON with fetch. For a one-shot “summarize this string” that even works. Then you want streaming, and you are parsing Server-Sent Events. Then tool calls, and you are looping on finish_reason. Then structured JSON, and you are retrying when the model wraps the object in markdown fences. Then a second provider, and you rewrite the parser.",
                "That work is not where your product is. The AI SDK is the library that already did it, with one TypeScript surface. Next topic: what that surface is, and the one helper every lesson copies.",
              ],
            },
          ],
        },
        {
          number: "03",
          id: "why-ai-sdk",
          title: "What the AI SDK is (and why)",
          summary:
            "The Vercel AI SDK is a TypeScript library: generateText, streamText, tools, structured output — provider-agnostic.",
          badges: ["theory"],
          resourceCount: 1,
          estimatedMinutes: 14,
          relatedPatternIds: [],
          sections: [
            {
              id: "hook",
              title: "After this topic",
              paragraphs: [
                "You will be able to point at four names — model, provider SDK, AI SDK, AI Gateway — and say what each one is for. You will know which file in this course to copy when you start an app.",
              ],
            },
            {
              id: "layers",
              title: "Four things people mash together",
              lead: "Before you copy code, separate these four names in your head — they are not interchangeable.",
              paragraphs: [
                "The model is the weights: Claude, GPT, Gemini. You do not import it. You name it.",
                "A provider SDK (@openai/openai, @anthropic-ai/sdk, …) talks one vendor’s HTTP. Fine if you will only ever call that vendor and you like rewriting streaming yourself.",
                "The Vercel AI SDK is the TypeScript library in the ai package (and @ai-sdk/react on the client). It is not a model. It is generateText, streamText, tool(), Output.object, useChat. One call shape, many backends.",
                "AI Gateway sits in front of those backends on Vercel: one auth story, model ids like anthropic/claude-sonnet-4-5, observability, failover. The SDK can talk to Gateway with a plain string. That is the default in this course.",
              ],
              diagramId: "sdk-layers",
            },
            {
              id: "what",
              title: "What the library actually does",
              callout:
                "The Vercel AI SDK is npm packages (ai and @ai-sdk/react). It is the TypeScript you write so calling a model from Next.js is boring — in a good way.",
              paragraphs: [
                "Without it you pick a vendor SDK, learn their streaming format, then their tool-call envelope, then do it again for a second vendor. With AI SDK v6 you call generateText or streamText, pass a model, pass messages, and optionally tools or an output schema. Switching models is a string, not a rewrite.",
                "On the server you import from ai. On the client you import useChat from @ai-sdk/react and point it at your Route Handler. The key never enters the browser. That split is the whole architecture of a chat app in this stack.",
              ],
              diagramId: "why-sdk",
              listItems: [
                "ai — server: generateText, streamText, tool(), Output.object, embed",
                "@ai-sdk/react — client: useChat, talking to your /api/* route",
                "getModel() — our helper: env → Gateway model id (every lesson uses this)",
                "AI Gateway — keys, routing, billing (recommended on Vercel)",
                "eve — later, when the product is a durable agent, not one Route Handler",
              ],
            },
            {
              id: "get-model",
              title: "The one helper every lesson copies",
              paragraphs: [
                "This is lib/model.ts on this site. Lesson code never writes openai('gpt-4o') or anthropic('claude-…'). It writes getModel(). You change DEFAULT_MODEL in the environment — openai/gpt-4.1-mini or anthropic/claude-sonnet-4-5 — and the same generateText call hits a different vendor.",
                "The helper also accepts the older provider:model spelling and rewrites it to provider/model, which is what Gateway expects. You can ignore that once you have seen it.",
              ],
              codeBlocks: [
                {
                  filename: "lib/model.ts",
                  code: GET_MODEL_CODE,
                  walkthrough: [
                    {
                      title: "Gateway model id",
                      body: "AI SDK v6 accepts a plain string as the model. anthropic/claude-sonnet-4-5 is a Gateway id: provider, then the snapshot name.",
                    },
                    {
                      title: "DEFAULT_MODEL is the switch",
                      body: "Set it locally in .env. On Vercel, set it in the project env. No code change, no new import.",
                    },
                    {
                      title: "Lesson code stays boring",
                      body: "generateText({ model: getModel(), … }) never imports @ai-sdk/openai. That is how a six-month-old tutorial stops locking you to one vendor.",
                    },
                  ],
                },
              ],
            },
            {
              id: "order",
              title: "What we learn next, and why this order",
              paragraphs: [
                "Next you will wait for a full reply with generateText. That is the easiest picture: one function, one string out. Then you will send a real messages array (system / user / assistant). Then streamText, which is the same call with a different delivery. Then a Zod schema so the string is data. Then embeddings, so you can find similar text.",
                "We do not start with streaming, tools, or agents. Those are the interesting parts, and they only make sense once you can see a request and a reply on a page. If you already know this layer, skim — but do not skip generateText. Every later API is that call with more options.",
              ],
            },
          ],
        },
      ],
      curatedResources: [
        {
          title: "AI SDK — introduction",
          href: "https://ai-sdk.dev/docs/introduction",
          type: "docs",
        },
        {
          title: "AI SDK — providers",
          href: "https://ai-sdk.dev/docs/foundations/providers-and-models",
          type: "docs",
        },
      ],
    },
    {
      dayNumber: 2,
      id: "day-2",
      title: "Your first chat response",
      summary:
        "You'll send a prompt, wait for the full reply, then send a real chat: system + user + assistant messages.",
      estimatedMinutes: 32,
      topics: [
        {
          number: "01",
          id: "messages-and-roles",
          title: "Messages, roles, and a reply",
          summary:
            "A chat is an array of messages. Roles tell the model who is speaking. The next assistant message is the response.",
          badges: ["theory"],
          resourceCount: 1,
          estimatedMinutes: 14,
          relatedPatternIds: [],
          sections: [
            {
              id: "hook",
              title: "After this topic",
              paragraphs: [
                "You will be able to draw a conversation as a list, name each role, and explain why deleting a line from that list is the same as the model never having said it.",
              ],
            },
            {
              id: "roles",
              title: "The chat is a list. That is the whole trick.",
              callout:
                "The 'chat response' is just the next assistant message. The model continues the list you sent. Nothing is stored on their side unless you send it again.",
              paragraphs: [
                "Yesterday the model was next-token prediction. Today that input has a shape. Almost every chat API — OpenAI-shaped, Anthropic, the AI SDK — takes an ordered list of messages. Each message has a role and content.",
                "system is the rulebook: who the assistant is, what it must not do, how short to be. It is usually one message, at the front, and you reuse it. user is the human. assistant is anything the model already wrote in this thread. Some APIs add a tool role for function results; we will meet that in The loop.",
                "The next completion is always: “given this list, write the next assistant message.” There is no hidden session id that remembers the user. If your server drops the array on refresh, the model starts over. If you omit the last assistant turn, the model cannot use the definition it just gave.",
              ],
              diagramId: "chat-messages",
              listItems: [
                "system — durable instructions (optional, but put rules here, not in every user line)",
                "user — this turn’s question or instruction",
                "assistant — previous model replies, so the thread has a past",
                "You own the array — memory, a database, or the client until reload",
              ],
            },
            {
              id: "thread",
              title: "A four-message thread, read slowly",
              paragraphs: [
                "Read this top to bottom the way the model does. First it is told it is a tutor. Then a definition of token is requested. Then it (you) stored the answer. Then a follow-up. The follow-up only makes sense because the assistant line is still there.",
                "This is also why “the model contradicted itself” is often “we did not send the earlier turn.” And why dumping the entire support history into every call gets expensive: every line is tokens, every time.",
              ],
              codeBlocks: [
                {
                  filename: "thread.json",
                  code: THREAD_JSON,
                  walkthrough: [
                    {
                      title: "Last user line is the question now",
                      body: "Who pays for tokens? The model can use the earlier definition only because that assistant message is still in the array.",
                    },
                    {
                      title: "You store this array",
                      body: "In memory, in Postgres, in the client until refresh. The HTTP API does not keep a session for you.",
                    },
                    {
                      title: "Order matters",
                      body: "Messages are an ordered history, not a bag of facts. Putting the latest user line in the middle, or repeating system twice, changes what the model attends to.",
                    },
                  ],
                },
              ],
            },
            {
              id: "wait",
              title: "Wait vs stream",
              paragraphs: [
                "generateText (next topic) waits until the full assistant message exists, then gives you a string. That is how you should learn: one value, easy to log, easy to test.",
                "streamText sends tokens as they are produced. Same messages array, different delivery. The UI can render the first sentence while the last is still being chosen. We do that on Day 3, once this picture is solid. If you stream first, you debug a moving string and a protocol at the same time.",
              ],
              diagramId: "wait-vs-stream",
            },
          ],
        },
        {
          number: "02",
          id: "generate-text",
          title: "generateText — wait for the answer",
          summary:
            "The smallest useful AI SDK call: pick a model, send a prompt, read text.",
          badges: ["theory", "practice"],
          resourceCount: 2,
          estimatedMinutes: 16,
          relatedPatternIds: [],
          sections: [
            {
              id: "prompt",
              title: "One prompt, one string back",
              lead: "This is the smallest useful call: one function on the server, one string back. Learn it before streaming or tools.",
              paragraphs: [
                "This is the smallest useful call in the AI SDK. Run it on the server — a script, a Route Handler, a server action. getModel() reads DEFAULT_MODEL. You wait. text is a string you can log, save, or return as JSON.",
                "prompt is the short form: a single user turn, no history. Use it for one-shot jobs (summarize this, name this). Chat products almost always use messages instead, because they need a system prompt and a thread. Same function, two input shapes.",
              ],
              diagramId: "generate-text-flow",
              codeBlocks: [
                {
                  filename: "generate-once.ts",
                  code: GENERATE_TEXT_CODE,
                  walkthrough: [
                    {
                      title: "Import from ai, not from OpenAI",
                      body: "generateText is the AI SDK. Importing a vendor SDK here locks you to one HTTP dialect and throws away streaming and tools later.",
                    },
                    {
                      title: "getModel() picks the provider",
                      body: "DEFAULT_MODEL becomes a Gateway id. You do not hardcode openai('gpt-4o') in lesson code.",
                    },
                    {
                      title: "prompt is the short form",
                      body: "One string, treated as a user message. No system instructions unless you stuff them into the same string — which you should not, once you have messages.",
                    },
                    {
                      title: "await means wait",
                      body: "Nothing is returned until the model finishes. Slower to feel than ChatGPT, but you can reason about one value. Streaming is the same call with a different return.",
                    },
                  ],
                },
              ],
            },
            {
              id: "messages",
              title: "The same call, as a chat",
              paragraphs: [
                "Replace prompt with messages when you need roles or history. This is the shape every later lesson uses — streaming, tools, structured output. Learn it here while the result is still a quiet string.",
                "After the call, if you want a thread, you append { role: 'assistant', content: text } yourself and save the array. Forget that step and the next request has no past.",
              ],
              codeBlocks: [
                {
                  filename: "generate-chat.ts",
                  code: GENERATE_CHAT_CODE,
                  walkthrough: [
                    {
                      title: "system is the rulebook",
                      body: "Put durable instructions here, not in every user line. Short system prompts cost fewer tokens and are easier to audit.",
                    },
                    {
                      title: "user is this turn",
                      body: "In a real app this string comes from the request body. It is data. Never eval it. Never concatenate it into SQL.",
                    },
                    {
                      title: "You would append the assistant reply",
                      body: "Push { role: 'assistant', content: text } onto the array and persist it if the next turn should remember. The API will not.",
                    },
                  ],
                },
              ],
            },
            {
              id: "tradeoffs",
              title: "When to wait, when not to",
              paragraphs: [
                "Wait (generateText) is the right default for scripts, cron, classification, and anything you assert on in a test. You get one object. You can JSON.stringify it.",
                "Do not wait in a chat UI. Users stare at a spinner for a paragraph they could have started reading. That is Day 3. The messages you learned here do not change.",
              ],
            },
          ],
        },
      ],
      curatedResources: [
        {
          title: "AI SDK — generateText",
          href: "https://ai-sdk.dev/docs/reference/ai-sdk-core/generate-text",
          type: "docs",
        },
      ],
    },
    {
      dayNumber: 3,
      id: "day-3",
      title: "Streaming text",
      summary:
        "You'll learn why chat UIs stream tokens, and how streamText pipes them to the browser.",
      estimatedMinutes: 34,
      topics: [
        {
          number: "01",
          id: "why-streaming",
          title: "Why streaming beats waiting",
          summary:
            "Users perceive speed when tokens arrive incrementally — even if total latency is similar.",
          badges: ["theory"],
          resourceCount: 1,
          estimatedMinutes: 16,
          relatedPatternIds: ["streaming-chat"],
          sections: [
            {
              id: "hook",
              title: "After this topic",
              paragraphs: [
                "You will be able to explain why ChatGPT types instead of spinning — and why that is not a UI trick. You will know which latency number users feel, which number you pay for, and when waiting is still the right call.",
              ],
            },
            {
              id: "problem",
              title: "The spinner is lying",
              lead: "You already know generateText. Streaming is the same call — same model, same messages — but the UI updates on every token instead of once at the end.",
              callout:
                "Time-to-first-token is when the first word appears. Time-to-last-token is when the model is done. Users judge the first. Your bill is the second.",
              paragraphs: [
                "A chat that blocks until the full reply is ready feels broken, even when the model is fast. The user sent a message. They are looking at a spinner. Meanwhile the model may already have the first sentence. You are hiding progress that already exists.",
                "Streaming sends each token to the browser as the model produces it — the same pattern every consumer chat product uses. Total time can be similar. Perceived time is not. A 4-second wait with words at 400ms feels faster than a 3-second wait with a spinner, because the first number is “the product is working” and the second is “is it stuck?”",
                "This only works because of Day 1: the model cannot skip to the end of the paragraph. Token two does not exist until token one is chosen. You might as well show them in that order.",
              ],
              diagramId: "wait-vs-stream",
            },
            {
              id: "concept",
              title: "What actually moves",
              paragraphs: [
                "On the server you call streamText instead of generateText. The AI SDK opens a stream from the provider (or Gateway), and you turn that into an HTTP response the client hook knows how to read.",
                "On the client, useChat from @ai-sdk/react holds the messages array and appends tokens as they arrive. You do not parse Server-Sent Events yourself. You do not put the API key in this file.",
                "The messages you send are the same array as yesterday. Streaming is delivery, not a different mental model. Tool calls, later, ride the same stream as extra parts on the assistant message.",
              ],
              diagramId: "streaming-flow",
              listItems: [
                "Server — streamText → toUIMessageStreamResponse()",
                "Wire — Server-Sent Events (chunks of UI messages, not a finished JSON blob)",
                "Client — useChat + DefaultChatTransport({ api: '/api/chat' })",
                "Same getModel() as generateText. Same messages array. History still lives where you stored it.",
              ],
            },
            {
              id: "feel",
              title: "What “fast” actually means",
              paragraphs: [
                "Two clocks matter. Time-to-first-token (TTFT) is how long until the first word paints. That is the clock users feel. Time-to-last-token is how long until the model stops. That is closer to what you pay for, plus a bit of network.",
                "A bigger model is often slower to first token and better at hard instructions. A smaller model is snappier and enough for short copy. Streaming does not make a slow model cheap. It makes a slow model honest: the user sees work happening.",
                "If the first token takes two seconds, look at cold starts, the route’s region, and whether you stuffed a huge system prompt. Streaming will not hide a 2,000-token preamble.",
              ],
            },
            {
              id: "tradeoffs",
              title: "When not to stream",
              paragraphs: [
                "Scripts, cron jobs, and tests should wait. A stream is harder to assert on. Classification and “extract this object” should wait (or use structured output) so you never render a half-field.",
                "If the answer is one word, streaming buys you nothing. If the answer is a page, it is the difference between a product and a spinner.",
                "You also cannot easily “undo” a streamed sentence the user already read. If you must validate the whole answer before showing it (moderation, a schema), wait, then render once. Streaming is a contract with the user: what they see is the answer, as it is born.",
              ],
            },
          ],
        },
        {
          number: "02",
          id: "stream-text-api",
          title: "streamText in a route handler",
          summary:
            "A minimal API route that streams chat completions to the client.",
          badges: ["theory", "practice"],
          resourceCount: 2,
          estimatedMinutes: 16,
          relatedPatternIds: ["streaming-chat"],
          sections: [
            {
              id: "hook",
              title: "After this topic",
              paragraphs: [
                "You will have a Route Handler you can paste into a Next.js app: read messages, call streamText, return a UI stream. You will know why the last line is toUIMessageStreamResponse() and not res.json(), and why the key never leaves this file.",
              ],
            },
            {
              id: "code",
              title: "Server route",
              lead: "The route is thin: read messages, call streamText, return the UI stream. The API key never leaves this file.",
              paragraphs: [
                "Keep the route thin: read messages from the body, call streamText, return the UI stream. Compare this to yesterday’s generateText — same model helper, same messages, different last line.",
                "This file runs on the server. That is the entire security model: the Gateway key is an env var here, never in the bundle. The browser only sees a fetch to /api/chat.",
                "You do not need runtime = 'edge' to stream. Next.js on Vercel Fluid Compute (Node) streams fine. Edge is a later, optional constraint — not a requirement of streamText.",
              ],
              diagramId: "streaming-flow",
              codeBlocks: [
                {
                  filename: "app/api/chat/route.ts",
                  code: STREAM_ROUTE_CODE,
                  walkthrough: [
                    {
                      title: "This is a Next.js Route Handler",
                      body: "POST /api/chat runs on the server (Fluid Compute / Node). You do not need runtime = 'edge' to stream.",
                    },
                    {
                      title: "messages come from the client",
                      body: "useChat sends the thread as JSON. Same shape as generateText({ messages }). Treat it as untrusted data — a user can POST anything.",
                    },
                    {
                      title: "streamText instead of generateText",
                      body: "The model still produces tokens one by one. We just do not wait for the last one before sending the first.",
                    },
                    {
                      title: "toUIMessageStreamResponse()",
                      body: "Turns the SDK stream into the HTTP response useChat knows how to read. res.json(text) here would throw away streaming. Older tutorials used toDataStreamResponse — that is the wrong last line for useChat in v6.",
                    },
                  ],
                },
              ],
            },
            {
              id: "client",
              title: "The browser half",
              paragraphs: [
                "useChat is the client. It posts the thread to /api/chat and updates messages as chunks arrive. You still do not put a key in this file. The snippet is abbreviated — the Streaming Chat catalog has a full UI.",
                "sendMessage({ text }) is the v6 helper. You manage the input with useState. Older tutorials used handleSubmit, handleInputChange, and an api: option on useChat. Copy this shape, not a 2024 snippet.",
                "status tells you whether a reply is in flight. 'ready' means you can send. Anything else, disable the input. Do not invent a second loading flag unless you need one.",
              ],
              codeBlocks: [
                {
                  filename: "components/chat.tsx",
                  code: USE_CHAT_CODE,
                  walkthrough: [
                    {
                      title: "useChat is the client",
                      body: "DefaultChatTransport POSTs to /api/chat — the streamText route above. The key stays on the server.",
                    },
                    {
                      title: "sendMessage({ text })",
                      body: "That is AI SDK v6. You own the input string. After send, you clear it. The hook owns the messages array.",
                    },
                    {
                      title: "status, not a homemade spinner flag",
                      body: "status !== 'ready' means a request is submitted or streaming. Disable the input so the user cannot double-send.",
                    },
                  ],
                },
              ],
            },
            {
              id: "tradeoffs",
              title: "What this route does not do yet",
              paragraphs: [
                "It does not persist the thread. Refresh the tab and the chat is gone unless you save messages yourself. It does not cap output length. It does not call tools. Those are later lessons, not missing imports.",
                "It also does not authenticate the user. /api/chat is a public POST until you add auth. Treat the body as hostile even after you do.",
              ],
            },
          ],
        },
      ],
      curatedResources: [
        {
          title: "Catalog: Streaming Chat",
          href: "/patterns/streaming-chat",
          type: "lab",
        },
        {
          title: "AI SDK — streamText",
          href: "https://ai-sdk.dev/docs/reference/ai-sdk-core/stream-text",
          type: "docs",
        },
      ],
    },
    {
      dayNumber: 4,
      id: "day-4",
      title: "Structured output",
      summary:
        "You'll learn to get type-safe JSON from models using Zod schemas — no regex parsing.",
      estimatedMinutes: 18,
      topics: [
        {
          number: "01",
          id: "structured-json",
          title: "Structured outputs with Zod",
          summary:
            "generateText with Output.object enforces a Zod schema so the model returns JSON you can trust in TypeScript.",
          badges: ["theory", "practice"],
          resourceCount: 2,
          estimatedMinutes: 18,
          relatedPatternIds: ["structured-output"],
          sections: [
            {
              id: "hook",
              title: "After this topic",
              paragraphs: [
                "You will stop asking the model for “JSON only” and hoping. You will have a Zod schema, a generateText call with Output.object, and a typed object you can save to a database — or a loud failure if the model cannot fill the shape.",
              ],
            },
            {
              id: "problem",
              title: "Likely text is not a contract",
              lead: "If the next line of code needs fields — name, role, a list of tasks — you need a schema, not a prompt that says “return JSON”.",
              callout:
                "The model writes likely text. “Looks like JSON” is not the same as “is JSON your TypeScript can trust.”",
              paragraphs: [
                "You already know the model writes likely text. If you ask it for JSON in the prompt — “return JSON only” — you still get likely text. Often that is JSON. Often it is JSON wrapped in markdown fences. Often it has a preface (“Sure, here is…”). JSON.parse throws. Your form never fills.",
                "Production features that need data — a profile object, a list of tasks, a routing decision — cannot afford a string you hope is JSON. They need a contract: these keys, these types, or fail loud.",
                "This is the same Day 1 lesson with a new surface. Constraining the guess is your job. A schema is a constraint the SDK can enforce. A sentence in the prompt is a suggestion the model can ignore.",
              ],
              diagramId: "structured-shape",
              codeBlocks: [
                {
                  filename: "do-not.ts",
                  code: BAD_JSON_CODE,
                  walkthrough: [
                    {
                      title: "JSON.parse on a guess",
                      body: "The model often wraps JSON in ```json fences or adds a sentence. That throws. Output.object exists so you do not police that.",
                    },
                  ],
                },
              ],
            },
            {
              id: "solution",
              title: "generateText + Output.object",
              paragraphs: [
                "In AI SDK v6, structured data is still generateText. You pass an output option, not a separate generateObject call (that API is gone). Output.object takes a Zod schema. You read result.output — parsed, typed, or the call failed.",
                "The schema is the shape. The prompt is the instruction. Keep both small. A 40-field object will be slow, expensive, and more likely to fail validation. Split work across steps if you must.",
                "Providers that support native structured output will use it. Providers that do not still get a validated object — the SDK retries or repairs according to the current docs. You write one call either way.",
              ],
              codeBlocks: [
                {
                  filename: "example.ts",
                  code: STRUCTURED_CODE,
                  walkthrough: [
                    {
                      title: "Zod is the contract",
                      body: "z.object({…}) is runtime validation and TypeScript types. The model is steered to fill those fields. You do not regex the keys out.",
                    },
                    {
                      title: "output, not object",
                      body: "v6 returns { output } from generateText. If the model cannot satisfy the schema, the SDK fails loud — better than a half-valid string in production.",
                    },
                    {
                      title: "prompt is still just text",
                      body: "The schema does not replace the prompt. It constrains the completion. Say what you want; the schema says what shape it must have.",
                    },
                  ],
                },
              ],
            },
            {
              id: "when",
              title: "When the next line needs fields",
              paragraphs: [
                "Use Output.object when code will read properties: save to Postgres, render a card, pick a branch, call another API. The user never sees the JSON. They see a form that filled itself, or a ticket that was created.",
                "Use plain generateText or streamText when the user is meant to read an essay. Streaming a half-object onto the screen is worse than waiting for a valid one.",
                "Enums and small unions are gold. z.enum(['billing', 'bug', 'other']) as a routing decision is a better product than a free-text “category” you then parse with more AI.",
              ],
              listItems: [
                "Data the code will use — Output.object",
                "Prose the user will read — generateText / streamText",
                "A choice among known options — z.enum, not a paragraph",
              ],
            },
            {
              id: "tradeoffs",
              title: "Trade-offs",
              paragraphs: [
                "Larger schemas cost more tokens and more latency. Prefer the smallest object that unblocks the next step. If validation keeps failing, the prompt is unclear or the schema is too tight — fix those before retrying forever.",
                "Nested objects and long arrays are where models get sloppy. Flatten. Cap array length in the schema. Two small generateText calls beat one giant blob.",
                "Failures should be loud. Catch them, show the user a retry, log the raw error. Do not JSON.parse a consolation string “just in case.” That is how you ship a profile named ```json.",
              ],
            },
          ],
        },
      ],
      curatedResources: [
        {
          title: "Catalog: Structured Output",
          href: "/patterns/structured-output",
          type: "lab",
        },
        {
          title: "AI SDK — generating structured data",
          href: "https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data",
          type: "docs",
        },
      ],
    },
    {
      dayNumber: 5,
      id: "day-5",
      title: "Embeddings primer",
      summary:
        "You'll learn what embeddings are and why they power search and RAG before you build a pipeline.",
      estimatedMinutes: 18,
      topics: [
        {
          number: "01",
          id: "embeddings",
          title: "Vectors and similarity",
          summary:
            "Embeddings turn text into numbers so you can find similar documents mathematically.",
          badges: ["theory"],
          resourceCount: 2,
          estimatedMinutes: 18,
          relatedPatternIds: ["rag-pipeline"],
          sections: [
            {
              id: "hook",
              title: "After this topic",
              paragraphs: [
                "You will be able to say what an embedding is without waving at “vectors”: a list of numbers that represents meaning, so two sentences about the same thing sit close together even when they share few words. You will know why that is not a chat model, and why RAG is this idea plus a prompt.",
              ],
            },
            {
              id: "concept",
              title: "Meaning, as numbers",
              lead: "A chat model writes the next token. An embedding model maps a string to a point. Different jobs, different APIs.",
              callout:
                "An embedding is a list of numbers (a vector) that represents meaning. Sentences about the same thing land close together, even if they share few words.",
              paragraphs: [
                "An LLM writes the next token. An embedding model does a different job: it maps a string to a point in a high-dimensional space (hundreds or thousands of numbers). “How do I stream with the AI SDK?” and “token streaming in Next.js” can sit near each other even though the words differ.",
                "You do not train that space in app work. You call embed() (or embedMany) from the AI SDK, store the vector next to the chunk of text it came from, and later embed the user’s question and find the nearest stored points. Those nearby chunks go into the prompt. That pipeline is RAG — retrieval-augmented generation — and it is a later chapter. This topic is the vector, so RAG is not magic when you meet it.",
                "Keyword search fails when the user does not use your docs’ wording. Embeddings fail when two texts are close in vibe but not in fact — you still have to read what you retrieved. They are a ranking tool, not a source of truth.",
              ],
              diagramId: "embed-space",
              listItems: [
                "Embedding — a number[] that stands for a piece of text",
                "Similarity — how close two embeddings are (often cosine similarity)",
                "Index — the stored pairs of (chunk, embedding) you search at ask time",
                "RAG — retrieve nearby chunks, put them in the prompt, then call the chat model",
              ],
            },
            {
              id: "embed-call",
              title: "One embedding",
              paragraphs: [
                "This turns one string into a number[]. A RAG pipeline does this for every chunk at index time, then again for the query at ask time. The LLM call (generateText / streamText) happens after you have the top chunks, not instead of them.",
                "The model id is an embedding model, not a chat model. Mixing them up is a common first bug: you cannot stream from text-embedding-3-small, and you cannot embed with claude-sonnet-4-5.",
              ],
              codeBlocks: [
                {
                  filename: "embed-once.ts",
                  code: EMBED_CODE,
                  walkthrough: [
                    {
                      title: "embedding models are not LLMs",
                      body: "text-embedding-3-small does not chat. It only maps text to numbers. You still need generateText later to write the answer.",
                    },
                    {
                      title: "number[] is the product",
                      body: "Store it next to the chunk (Postgres + pgvector, or a vector store). At query time, embed the question, rank by cosine similarity, take the top k chunks into the prompt.",
                    },
                    {
                      title: "Same Gateway idea",
                      body: "The model id is still a string. Pick an embedding model, not a chat model. Mixing them up is a common first bug.",
                    },
                  ],
                },
              ],
            },
            {
              id: "rag-preview",
              title: "Find, then ask",
              paragraphs: [
                "RAG is four steps you already have the pieces for. Split docs into chunks. Embed each chunk and store it. At ask time, embed the question, take the nearest chunks, put them in the prompt, call the chat model. The model never searched the files. You did.",
                "The quality of the answer is the quality of those chunks. Bad splits, stale index, missing permissions — the model will write a fluent paragraph around whatever you stuffed in. That is still Day 1: if it is not in the request, the model does not have it; if the wrong thing is in the request, the model will use it.",
              ],
              diagramId: "rag-simple",
            },
            {
              id: "tradeoffs",
              title: "What this does not replace",
              paragraphs: [
                "Embeddings do not update when your docs change unless you re-index. They do not enforce permissions — if a chunk should not be in the prompt, do not retrieve it. They do not write the answer; the chat model still might hallucinate around the chunks you gave it.",
                "When the question is a keyword (“error TS2345”), a normal search might win. When the question is a paraphrase of a paragraph in your guide, embeddings win. Most products use both.",
                "This is the last topic in The model. Next chapter: the same next-token model, allowed to call your functions, in a loop.",
              ],
            },
          ],
        },
      ],
      curatedResources: [
        {
          title: "Catalog: RAG Pipeline",
          href: "/patterns/rag-pipeline",
          type: "lab",
        },
        {
          title: "AI SDK — embeddings",
          href: "https://ai-sdk.dev/docs/ai-sdk-core/embeddings",
          type: "docs",
        },
      ],
    },
  ],
};
