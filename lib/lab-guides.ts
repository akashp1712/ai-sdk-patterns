export const labGuides = {
  "generative-ui": {
    use: "Use a card when a value needs a clear label and unit. A sentence is simpler for open-ended advice.",
    flow: "The model proposes weather or stock fields. Zod checks the shape, the tool returns the fields, and React maps the completed result to a fixed card. All values are fictional.",
    try: "Ask “Show a weather card for Tokyo.” Look for Tokyo, a temperature in °C and a condition. The values may vary.",
    recover: "Text only? Check that the model supports tools and name the card in your request. Keep untrusted text out of executable markup. A valid number still needs a real data source before anyone relies on it.",
  },
  "rag-pipeline": {
    use: "Use retrieval when a small set of documents should determine the answer. For exact IDs, use a direct lookup. For synonyms, consider semantic embeddings.",
    flow: "The server turns five sample documents into sets of English words longer than three characters. Cosine similarity ranks matches. The model receives up to three excerpts and the chat history. Indexing uses no embedding API.",
    try: "Ask “What does streamText return?” The matching passage mentions toUIMessageStreamResponse. Check that the answer cites the passage, then try an unrelated term like “quasar”.",
    recover: "No matches? Try the exact term in the document. Check the retrieved text before trusting a citation. Filter by access rights before ranking private data and treat excerpts as untrusted. More excerpts cost more input tokens.",
  },
  "tool-calling": {
    use: "Use a tool when the answer needs a calculation or a lookup. If the operation is already known, call the function directly.",
    flow: "The model chooses a tool. Zod validates the arguments, the server runs a fixed function and the next model step can explain its result. The loop stops after at most five steps. Weather is simulated.",
    try: "Ask “Use the calculator to multiply 42 by 17.” Look for 714 in the calculator result. Try dividing by zero to see the tool’s error if the model calls it.",
    recover: "If the tool repeats, inspect the arguments and narrow its description. Each step can incur another model charge. Keep calculations restricted to known operations and require approval before adding tools with side effects.",
  },
};

// Streaming Chat also ships the shared Gateway helper and a complete app.
export function hasStandaloneApp(id: string) {
  return id === "streaming-chat" || isGuidedLab(id);
}

export type GuidedLab = keyof typeof labGuides;
export function isGuidedLab(id: string): id is GuidedLab {
  return Object.hasOwn(labGuides, id);
}
