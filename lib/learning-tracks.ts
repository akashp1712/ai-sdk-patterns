import type { LearningTrack } from "./learning-types";
import { fundamentalsTrack } from "./fundamentals-track";

const TOOL_LOOP_CODE = `import { streamText, tool, stepCountIs } from "ai";
import { z } from "zod";
import { getModel } from "@/lib/model";

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: getModel(),
    messages,
    tools: {
      weather: tool({
        description: "Get the current weather for a location",
        inputSchema: z.object({
          location: z.string().describe("City name"),
        }),
        execute: async ({ location }) => ({
          location,
          temperature: "22°C",
          condition: "clear",
        }),
      }),
    },
    stopWhen: stepCountIs(5),
  });

  return result.toUIMessageStreamResponse();
}`;

const TOOL_GOOD_CODE = `import { tool } from "ai";
import { z } from "zod";

const getWeather = tool({
  description: "Get the current weather for a city. Use when the user asks about temperature or conditions.",
  inputSchema: z.object({
    city: z.string().describe("City name, e.g. Berlin"),
    units: z.enum(["celsius", "fahrenheit"]).describe("Temperature units"),
  }),
  execute: async ({ city, units }) => {
    return { city, units, tempC: 18, condition: "cloudy" };
  },
});`;

const SLIDING_CODE = `const KEEP = 20;

function trimMessages(messages: { role: string; content: string }[]) {
  const system = messages.filter((m) => m.role === "system");
  const rest = messages.filter((m) => m.role !== "system");
  return [...system, ...rest.slice(-KEEP)];
}`;

const FACTS_CODE = `type Fact = { key: string; value: string };

const facts: Fact[] = [
  { key: "city", value: "Berlin" },
  { key: "plan", value: "Pro" },
];

function factsBlock(facts: Fact[]) {
  return facts.map((f) => "- " + f.key + ": " + f.value).join("\\n");
}

// Inject factsBlock(facts) into the system prompt on the next turn.`;

export const learningTracks: LearningTrack[] = [
  fundamentalsTrack,
  {
    id: "agents",
    title: "The loop",
    description:
      "An agent is that model, calling your code, until it can answer. You'll write the tools and the stop condition.",
    difficulty: "intermediate",
    days: [
      {
        dayNumber: 1,
        id: "day-1",
        title: "Agent loops",
        summary:
          "You'll learn how agents call tools in a loop until they have enough information to answer — the pattern behind every production agent.",
        estimatedMinutes: 34,
        topics: [
          {
            number: "01",
            id: "what-is-agent-loop",
            title: "What is an agent loop?",
            summary:
              "An agent loop lets the model call tools repeatedly until it can produce a final answer.",
            badges: ["theory"],
            resourceCount: 1,
            estimatedMinutes: 18,
            relatedPatternIds: ["tool-calling", "multi-step-agent"],
            sections: [
              {
                id: "hook",
                title: "After this topic",
                paragraphs: [
                  "You will be able to explain an agent without waving at “autonomy”: it is the same next-token model, allowed to request your functions, looking at the results, and repeating until it can write a final answer — or until you stop it.",
                  "If someone asks “is the agent thinking?”, you will have a precise answer: it is choosing tokens. Some of those tokens happen to be “call this tool with these arguments.”",
                ],
              },
              {
                id: "problem",
                title: "Why a single completion is not enough",
                lead: "A chat model only sees the messages you send. It cannot fetch weather, read your database, or charge a card — unless you run that code and put the result on the thread.",
                callout:
                  "An agent is not a new kind of model. It is the same model, plus tools you wrote, plus a loop you cap.",
                paragraphs: [
                  "A chat model only sees the messages you send. It cannot fetch the weather, read your database, or charge a card. If the user asks “what’s the weather in Berlin and Paris, then tell me which is warmer?”, a model with no tools will guess two temperatures. That is the Day 1 failure mode again: likely text, not live data.",
                  "Giving it one tool call is still not enough. It may need Berlin, then Paris, then a sentence that compares them. That is two calls plus a final answer — three model steps. One generateText with no loop cannot do that. You would have to orchestrate it by hand.",
                  "An agent is that orchestration, handed back to the model: “here are tools you may call; call them until you can answer.” You still write the tools. You still cap the loop. The model chooses when to call and what to say at the end.",
                ],
                diagramId: "single-vs-loop",
              },
              {
                id: "concept",
                title: "The loop, step by step",
                paragraphs: [
                  "Start with the same messages array you already know. On each step the model either (a) emits tool calls — a name plus JSON arguments — or (b) emits a normal assistant message and we are done.",
                  "If it is (a), your server runs execute for each call. The results are appended to the thread (as tool messages). Then you call the model again, with that richer list. It can call more tools, or it can answer.",
                  "In AI SDK v6 you do not write that while-loop yourself for the common case. streamText (or generateText) plus a tools map plus stopWhen: stepCountIs(n) is the loop. n is a budget: how many model steps you will pay for before you cut it off. Without a cap, a confused model can call tools until the bill hurts.",
                ],
                diagramId: "agent-loop",
                listItems: [
                  "The model sees the thread (and tool definitions)",
                  "It either writes a final answer or requests tool calls",
                  "Your execute functions run on the server — the model never sees that code",
                  "Results go back on the thread",
                  "Repeat until an answer, or until stopWhen fires",
                ],
              },
              {
                id: "not",
                title: "What this is not",
                paragraphs: [
                  "It is not a separate kind of neural net. Same next-token model as Day 1. Tools are how you put truth into the thread.",
                  "It is not the model running JavaScript. execute is your function. If that function deletes a row, you deleted a row. Guard destructive tools (human-in-the-loop) when that matters.",
                  "It is not infinite memory. Every tool result is more tokens in the next step. Long agent runs are a context problem — that is the next chapter.",
                  "It is not “autonomous” in the sci-fi sense. It stops when you say so. A missing stopWhen is a production incident, not a feature.",
                ],
              },
              {
                id: "next",
                title: "What you will write next",
                paragraphs: [
                  "The following topic is the Route Handler: streamText, a weather tool with a Zod schema, stopWhen: stepCountIs(5), toUIMessageStreamResponse(). Same delivery as streaming chat. The new part is the tools map.",
                ],
              },
            ],
          },
          {
            number: "02",
            id: "tool-loop-route",
            title: "The tool loop in a route",
            summary:
              "Match the Tool Calling lab: streamText, Zod tool schemas, and stopWhen in one API route.",
            badges: ["theory", "lab", "practice"],
            resourceCount: 3,
            estimatedMinutes: 16,
            relatedPatternIds: ["tool-calling", "multi-step-agent"],
            sections: [
              {
                id: "hook",
                title: "After this topic",
                paragraphs: [
                  "You will have a Route Handler that is the Tool Calling lab: streamText, a Zod tool, a step cap, the same UI stream as chat. You will know what the model sees (the schema) and what it never sees (execute).",
                ],
              },
              {
                id: "code",
                title: "Route handler",
                lead: "Same stream as chat — the new part is the tools map and a step cap.",
                paragraphs: [
                  "This is the same pattern as the Tool Calling lab. inputSchema uses Zod directly — the SDK validates arguments before execute runs. If the model invents a field, you never hit your function with garbage (or you fail closed — better than a wrong city in production).",
                  "stopWhen: stepCountIs(5) allows up to five model steps (tool rounds plus the final answer). Tune n to the task: weather-and-compare might need three; a research agent might need more, with a higher bill.",
                  "toUIMessageStreamResponse() is the same last line as streaming chat. Tool calls show up as parts on the assistant message. The client does not need a second API.",
                ],
                diagramId: "agent-loop",
                codeBlocks: [
                  {
                    filename: "app/api/chat/route.ts",
                    code: TOOL_LOOP_CODE,
                    walkthrough: [
                      {
                        title: "tools is a map of functions the model may call",
                        body: "Each tool has a description (when to use it), inputSchema (arguments), and execute (your code). The model never sees execute — only the schema.",
                      },
                      {
                        title: "stopWhen caps the loop",
                        body: "stepCountIs(5) allows up to five model steps. Without a cap, a confused model can call tools forever and run up cost.",
                      },
                      {
                        title: "Same stream as Day 3 chat",
                        body: "toUIMessageStreamResponse() still feeds useChat. Tool calls appear as parts on the message, not as a separate API.",
                      },
                    ],
                  },
                ],
              },
              {
                id: "what-runs",
                title: "What runs on which machine",
                paragraphs: [
                  "The model, in a datacenter, emits a tool name and JSON arguments. Your Route Handler, on Vercel, runs execute. The browser never runs the tool. That split is the same as the chat key: side effects belong on the server.",
                  "Weather in this snippet is fake data so the lesson does not need a third-party key. In a product, execute hits your API, your database, or a vendor. Same shape. Real consequences.",
                ],
              },
              {
                id: "tradeoffs",
                title: "Trade-offs",
                paragraphs: [
                  "Too few steps and the task stops mid-way (one city, no comparison). Too many and a stuck model burns tokens. Start small, log steps, raise n when you see real multi-call tasks.",
                  "Use generateText with tools when you are debugging — you get the full step list in one object. Use streamText for the chat UI.",
                  "When the same agent must run from a route, a cron, and a job, look at ToolLoopAgent in the official agents docs. For this lesson, one Route Handler is the right size.",
                ],
                listItems: [
                  "Cap the loop (stopWhen) — always",
                  "Descriptions and schemas decide whether tools get called correctly (next day)",
                  "Destructive execute belongs behind approval",
                ],
              },
              {
                id: "further",
                title: "Further reading",
                paragraphs: [
                  "The official Building Agents guide covers ToolLoopAgent when you want a shared agent object across routes and jobs. The catalog Tool Calling lab is this route with a UI.",
                ],
              },
            ],
          },
        ],
        curatedResources: [
          {
            title: "Lab: Tool Calling",
            href: "/patterns/tool-calling",
            type: "lab",
          },
          {
            title: "Lab: Multi-Step Agent",
            href: "/patterns/multi-step-agent",
            type: "lab",
          },
          {
            title: "AI SDK — Building Agents",
            href: "https://ai-sdk.dev/docs/agents/building-agents",
            type: "docs",
          },
        ],
      },
      {
        dayNumber: 2,
        id: "day-2",
        title: "Tool design",
        summary:
          "You'll learn how tool schemas and descriptions determine whether agents succeed or hallucinate calls.",
        estimatedMinutes: 18,
        topics: [
          {
            number: "01",
            id: "tool-schemas",
            title: "Tool schemas that models follow",
            summary:
              "The model reads tool descriptions and Zod schemas to decide when and how to call your functions.",
            badges: ["theory", "lab"],
            resourceCount: 2,
            estimatedMinutes: 16,
            relatedPatternIds: ["tool-calling", "generative-ui"],
            sections: [
              {
                id: "hook",
                title: "After this topic",
                paragraphs: [
                  "You will treat the tool description and Zod fields as the entire interface the model has. You will write names, when-to-use sentences, and .describe() examples as if you were documenting an API for a very fast intern who cannot see your TypeScript.",
                ],
              },
              {
                id: "problem",
                title: "The model cannot see your code",
                lead: "Name, description, and inputSchema are public to the model. execute is invisible until after it picks a tool.",
                callout:
                  "Wrong tool selection is usually a writing problem, not a model problem.",
                paragraphs: [
                  "The model does not read your TypeScript. It reads a name, a description, and a JSON schema derived from Zod. That is the entire interface. If the description is “search” and the field is q, the model will guess — and guessing is how you get { q: \"weather\" } instead of { city: \"Berlin\" }.",
                  "Name the action (getWeather, searchDocs, createTicket). Say when to use it in description. Put an example in the field .describe(). The system prompt can mention tools; it should not be the only place the contract lives.",
                  "This is structured output, aimed at a function call instead of a profile object. Same idea: a schema is a constraint. A vague name is a suggestion.",
                ],
              },
              {
                id: "practice",
                title: "What works",
                paragraphs: [
                  "Compare this to a tool named search with no field descriptions. The model has to invent argument names. You then either reject the call or run execute with the wrong shape. Both are worse than a sentence of description.",
                  "execute is invisible to the model. It runs on your server after validation. Side effects (charges, emails, deletes) are your responsibility. If the action cannot be undone, pause for a human — the next topic.",
                ],
                diagramId: "tool-schema",
                listItems: [
                  "Name tools after the action: getWeather, searchDocs, createTicket",
                  "Describe when to use the tool in description, not only in the system prompt",
                  "Use .describe() on every Zod field the model must fill — with an example",
                  "Keep the tool list short. Ten overlapping tools is how you get the wrong one.",
                ],
                codeBlocks: [
                  {
                    filename: "tools/weather.ts",
                    code: TOOL_GOOD_CODE,
                    walkthrough: [
                      {
                        title: "description is the routing hint",
                        body: "The model chooses this tool because the description matches “weather in Berlin”, not because you named the file weather.ts.",
                      },
                      {
                        title: ".describe() on every field",
                        body: "city vs location vs q — the model only knows what you write here. Examples in the description reduce invalid args.",
                      },
                      {
                        title: "execute is invisible to the model",
                        body: "It runs on your server after the call is validated. Keep side effects (charges, emails) behind extra approval if needed.",
                      },
                    ],
                  },
                ],
              },
              {
                id: "tradeoffs",
                title: "Trade-offs",
                paragraphs: [
                  "A long description costs tokens on every step — the tool list is part of the prompt. Be specific, not encyclopedic.",
                  "Overlapping tools (“search” and “lookup” and “find”) make the model dither. Prefer fewer, sharper tools over a kitchen sink.",
                  "For repeated validation failures, inspect redacted field names and error types. Never log raw arguments that may contain private data.",
                  "In the Generative UI lab, a weather tool returns validated fields to a React card. The schema checks that temperature is a number. It cannot tell you whether that temperature is real.",
                ],
              },
            ],
          },
        ],
        curatedResources: [
          {
            title: "Lab: Tool Calling",
            href: "/patterns/tool-calling",
            type: "lab",
          },
          {
            title: "AI SDK — tool()",
            href: "https://ai-sdk.dev/docs/reference/ai-sdk-core/tool",
            type: "docs",
          },
        ],
      },
      {
        dayNumber: 3,
        id: "day-3",
        title: "Multi-step agents",
        summary:
          "You'll learn stopWhen, step limits, and human-in-the-loop patterns for longer tasks.",
        estimatedMinutes: 18,
        topics: [
          {
            number: "01",
            id: "multi-step",
            title: "Controlling agent runs",
            summary:
              "Production agents need caps, approvals, and visibility into each step.",
            badges: ["theory", "lab"],
            resourceCount: 2,
            estimatedMinutes: 16,
            relatedPatternIds: ["multi-step-agent", "human-in-the-loop"],
            sections: [
              {
                id: "hook",
                title: "After this topic",
                paragraphs: [
                  "You will treat an agent run as something with a budget, a log, and a pause button — not a fire-and-forget loop. You will know when to cap steps, when to inspect them, and when execute must wait for a human.",
                ],
              },
              {
                id: "concept",
                title: "A budget, not a vibe",
                lead: "A production agent needs a budget, visibility into each step, and guardrails on destructive tools.",
                callout:
                  "stopWhen: stepCountIs(n) is not optional polish. It is the difference between a product and an unbounded bill.",
                paragraphs: [
                  "You already have a loop and a cap. Production adds two more questions: can the user see what the agent is doing, and can it do damage without asking?",
                  "stopWhen: stepCountIs(n) is the budget. Each model step — a tool round or the final answer — counts as one. Weather-and-compare might need three. A research agent that browses might need ten, with a higher bill and a higher chance of getting lost.",
                  "Without a cap, a confused model can call the same tool until you notice. That is not “autonomy.” That is a missing if.",
                ],
                diagramId: "step-cap",
              },
              {
                id: "see",
                title: "See the steps",
                paragraphs: [
                  "When you debug with generateText and tools, you get a steps array: which tool, which arguments, which result. Read it. “Why did it call getWeather twice?” is almost always sitting there in plain JSON.",
                  "In a streaming UI, tool calls arrive as parts on the assistant message. Show them. A spinner that hides the loop trains users to distrust the product. A line that says “Looking up Berlin…” is the agent being honest.",
                  "prepareStep (in the official agents docs) lets you change tools or messages between steps — for example, drop a tool after it has been used. You do not need it for the first agent. You need it when the tool list itself is a context problem.",
                ],
              },
              {
                id: "hitl",
                title: "Pause before the side effect",
                paragraphs: [
                  "For anything that sends an email, charges a card, or deletes a row, do not execute immediately. Pause, show the proposed call, require a click. That is the Human in the Loop lab — same stream, an extra round trip with the user.",
                  "Read-only tools (getWeather, searchDocs) can run on their own. Write tools (createTicket, refundCharge) wait. Split your map that way on purpose, not after the first angry customer.",
                  "The model still proposes the call. You still validate the schema. The new part is: execute is gated. The agent is not less useful. It is less dangerous.",
                ],
                diagramId: "hitl-pause",
              },
              {
                id: "tradeoffs",
                title: "Trade-offs",
                paragraphs: [
                  "A tight cap fails closed: the user sees an incomplete answer. A loose cap fails expensive. Prefer fail closed, then raise n when logs show real multi-step work.",
                  "Approving every tool call is friction. Approving none is how refunds go out at 3am. Draw the line at irreversible.",
                  "When the same agent must run from a route, a cron, and a job, ToolLoopAgent is the shared object. For a chat window, the Route Handler you already have is enough.",
                ],
              },
            ],
          },
        ],
        curatedResources: [
          {
            title: "Lab: Multi-Step Agent",
            href: "/patterns/multi-step-agent",
            type: "lab",
          },
          {
            title: "Lab: Human in the Loop",
            href: "/patterns/human-in-the-loop",
            type: "lab",
          },
        ],
      },
    ],
  },
  {
    id: "context",
    title: "Context",
    description:
      "The model only sees what you send it. You'll decide what stays in the window when the chat gets long.",
    difficulty: "intermediate",
    days: [
      {
        dayNumber: 1,
        id: "day-1",
        title: "Context windows",
        summary:
          "You'll learn why context limits break long chats and the strategies teams use in production.",
        estimatedMinutes: 32,
        topics: [
          {
            number: "01",
            id: "context-window",
            title: "Why context windows matter",
            summary:
              "Models only see a finite amount of text — memory, cost, and quality all depend on how you manage it.",
            badges: ["theory"],
            resourceCount: 1,
            estimatedMinutes: 16,
            relatedPatternIds: ["mastra-memory"],
            sections: [
              {
                id: "hook",
                title: "After this topic",
                paragraphs: [
                  "You will stop saying “the agent forgot.” You will say: we overflowed the array. You will know what fills the window, why tool results eat it alive, and why a 128k model is not a free pass to dump everything.",
                ],
              },
              {
                id: "problem",
                title: "The window is the whole world",
                lead: "The model only sees what you send. That list has a maximum size — measured in tokens, not messages.",
                callout:
                  "A “128k context” model can see on the order of a hundred thousand tokens of prompt plus completion. Your system prompt, the whole thread, every tool result, every retrieved chunk, and the reply all share that budget.",
                paragraphs: [
                  "Day 1: the model only sees what you send. That list has a maximum size — the context window — measured in tokens, not messages. When you go over, providers truncate, error, or silently drop the beginning. In product language that is “the agent forgot”. In engineering language you overflowed the array.",
                  "Cost tracks the same number: more tokens in, more money, even if the user only said “ok”. A long system prompt is a tax on every turn. A 40kb tool result from your database is a tax on the next model step.",
                  "Context engineering is the unglamorous work of choosing what stays: recent turns verbatim, a summary of the rest, retrieved docs, tool outputs that still matter. There is no perfect policy. There is a budget and a user who notices when the ticket title from hour one is gone.",
                ],
                diagramId: "context-window",
              },
              {
                id: "what-fills",
                title: "What actually fills the window",
                paragraphs: [
                  "People think of “the chat”. In an agent the tool results are often the bulk — a JSON payload from your database can dwarf the user sentence that triggered it. RAG chunks are the same: ten documents in the prompt is a choice, not a default.",
                  "Leave room for the reply. If you fill 120k of a 128k window, the model has almost no room to write. Cap what you send well below the advertised maximum.",
                  "The next topic is the simplest policy that works: keep the system prompt, keep the last N turns, drop the rest. Then you add summarization when N is not enough.",
                ],
                listItems: [
                  "System prompt — every turn, whether you needed it or not",
                  "Thread — user and assistant messages you kept",
                  "Tool results — often the largest slice in an agent",
                  "Retrieved docs — RAG chunks you chose to include",
                  "The completion — the reply still has to fit",
                ],
              },
              {
                id: "tradeoffs",
                title: "Bigger windows are not a strategy",
                paragraphs: [
                  "A larger window lets you be sloppy longer. It does not make the model better at finding the one fact in the middle of 80k tokens. Attention dilutes. Cost does not.",
                  "Prefer a small, relevant prompt over a huge, complete one. That sentence is the rest of this chapter.",
                ],
              },
            ],
          },
          {
            number: "02",
            id: "sliding-window",
            title: "Sliding and token-based strategies",
            summary:
              "Drop oldest messages or trim by token count before each model call.",
            badges: ["theory", "lab"],
            resourceCount: 2,
            estimatedMinutes: 14,
            relatedPatternIds: ["mastra-memory"],
            sections: [
              {
                id: "hook",
                title: "After this topic",
                paragraphs: [
                  "You will have a function you can draw: keep the system prompt, keep the last N turns, drop the oldest. You will know that what you drop, the model cannot remember — and that a token budget is the same idea with a meter.",
                ],
              },
              {
                id: "strategies",
                title: "Keep what still fits",
                lead: "Start with a sliding window. It is one function. You can draw it. Add a token meter when N is no longer enough.",
                paragraphs: [
                  "Start with a sliding window. Keep system, keep the last N user/assistant turns, drop the oldest. Users notice only when a fact they stated at the start is gone — then you add a summary of what you dropped, instead of deleting it blindly.",
                  "Token budgets are the same idea with a meter: drop or compress until you are under a number you chose (well below the model’s max, because the reply needs room too).",
                  "Do not slice the whole array. If you do, you drop the system prompt — the rules. Filter system out, slice the rest, put system back in front.",
                ],
                diagramId: "sliding-window",
                listItems: [
                  "Sliding window — keep last N messages",
                  "Token budget — drop oldest when over a threshold you chose",
                  "Summarization — compress old thread before dropping (next topic)",
                  "Hybrid — summarize + keep recent verbatim",
                ],
                codeBlocks: [
                  {
                    filename: "trim-messages.ts",
                    code: SLIDING_CODE,
                    walkthrough: [
                      {
                        title: "Keep the system prompt",
                        body: "If you slice the whole array, you drop the rules. Filter system out, slice the rest, put system back in front.",
                      },
                      {
                        title: "KEEP is a knob",
                        body: "20 turns is a starting point. Measure tokens if replies get expensive or the model starts ignoring early facts.",
                      },
                    ],
                  },
                ],
              },
              {
                id: "tradeoffs",
                title: "What you drop is gone",
                paragraphs: [
                  "A sliding window is honest and lossy. The ticket title from hour one will vanish. That is fine for casual chat. It is not fine for a support session that still needs the order id.",
                  "When lossiness hurts, do not raise KEEP until the window is huge. Summarize what you would have dropped. That is the next topic.",
                ],
              },
            ],
          },
        ],
        curatedResources: [
          {
            title: "Lab: Mastra Memory",
            href: "/patterns/mastra-memory",
            type: "lab",
          },
        ],
      },
      {
        dayNumber: 2,
        id: "day-2",
        title: "Summarization and observational memory",
        summary:
          "You'll learn when to summarize threads and how observational memory tracks facts across turns.",
        estimatedMinutes: 20,
        topics: [
          {
            number: "01",
            id: "summarization",
            title: "Summarization techniques",
            summary:
              "Compress older context instead of deleting it blindly.",
            badges: ["theory", "lab"],
            resourceCount: 2,
            estimatedMinutes: 16,
            relatedPatternIds: ["mastra-observational-memory"],
            sections: [
              {
                id: "hook",
                title: "After this topic",
                paragraphs: [
                  "You will know when to spend a second model call to keep a fact that a sliding window would drop — and when to extract that fact into a small store instead of hoping a paragraph of summary mentioned it.",
                ],
              },
              {
                id: "concept",
                title: "When to summarize",
                lead: "Summarization is a second model call that buys you continuity when the sliding window would drop facts.",
                callout:
                  "Do not summarize every message. Run a cheaper model, or a dedicated step, when you cross a token threshold.",
                paragraphs: [
                  "Summarize when the thread is long but the user still needs continuity — a support ticket, a coding session, research that spans an afternoon. The summary is another model call: you spend tokens now to save tokens later, and to keep the one fact that would have fallen off the sliding window.",
                  "Summaries lie by omission. Keep recent turns verbatim so the last instruction is not a paraphrase. The hybrid is the product: a short block of “what happened earlier” plus the last N messages word-for-word.",
                  "A cheaper, faster model is enough for the summary. Save the strong model for the turn the user is looking at.",
                ],
                diagramId: "summarize-window",
              },
              {
                id: "observe",
                title: "Facts, not vibes",
                paragraphs: [
                  "Observational memory is a structured cousin of summarization. Instead of a paragraph that might mention the city, you extract facts (“user’s city is Berlin”, “plan is Pro”) into a small store, and inject them on later turns.",
                  "The extract step is generateText + Output.object — you already know that call. The store can be a row in Postgres or a JSON column on the conversation. The inject step is a few lines in the system prompt. None of this lives inside the model.",
                  "Use facts for durable, small, true things. Use a summary for narrative (“we tried restarting, then rolled back”). Use the sliding window for the last thing the user said. Mix them; do not pick a religion.",
                ],
                diagramId: "observe-facts",
                codeBlocks: [
                  {
                    filename: "facts.ts",
                    code: FACTS_CODE,
                    walkthrough: [
                      {
                        title: "A fact is a key and a value",
                        body: "Not a paragraph. city = Berlin. plan = Pro. You can show these in a sidebar. You can test them.",
                      },
                      {
                        title: "Inject on the next turn",
                        body: "Put the block in the system prompt (or a dedicated system-style message). The model only has the fact if you send it.",
                      },
                    ],
                  },
                ],
              },
              {
                id: "tradeoffs",
                title: "Trade-offs",
                paragraphs: [
                  "Summarizing too often costs extra calls and can drift: the summary of a summary of a summary is how you lose the order id. Threshold, then summarize once, then keep recent verbatim.",
                  "Facts can go stale. If the user changes city, overwrite the fact. A store that never updates is a new way to “forget.”",
                  "This is the last topic in Context. Retrieval (coming next) is the same budget with documents you did not chat about — you go get them, then you decide what fits.",
                ],
              },
            ],
          },
        ],
        curatedResources: [
          {
            title: "Lab: Observational Memory",
            href: "/patterns/mastra-observational-memory",
            type: "lab",
          },
        ],
      },
    ],
  },
];
