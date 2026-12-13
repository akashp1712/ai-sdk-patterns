/** Both the proxy and each hosted POST handler must opt in explicitly. */
export function rejectDisabledAI() {
  if (process.env.ENABLE_AI_ROUTES === "true") return null;

  return Response.json(
    { error: "AI routes are disabled on this deployment. Download the pattern and run it locally with your own API key." },
    { status: 503 },
  );
}
