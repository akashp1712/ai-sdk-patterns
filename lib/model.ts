import type { LanguageModel } from "ai";

/**
 * Normalize DEFAULT_MODEL to an AI Gateway model id (`provider/model`).
 * Accepts legacy `provider:model` for copied env vars.
 */
export function toGatewayModelId(id?: string): string {
  const raw = id ?? process.env.DEFAULT_MODEL ?? "anthropic/claude-sonnet-4-5";
  if (raw.includes("/")) return raw;
  const [provider, ...rest] = raw.split(":");
  return `${provider}/${rest.join(":")}`;
}

/** Provider-agnostic model via Vercel AI Gateway (OIDC on Vercel, or AI_GATEWAY_API_KEY locally). */
export function getModel(id?: string): LanguageModel {
  return toGatewayModelId(id) as LanguageModel;
}
