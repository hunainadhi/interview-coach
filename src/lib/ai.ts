import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import OpenAI from "openai";

function getProvider() {
  return createOpenAICompatible({
    name: "minimax",
    baseURL: "https://api.minimax.io/v1",
    apiKey: process.env.MINIMAX_API_KEY!,
  });
}

export function getModel() {
  return getProvider()("MiniMax-M3");
}

let _client: OpenAI | null = null;

export function getMinimaxClient() {
  if (!_client) {
    _client = new OpenAI({
      apiKey: process.env.MINIMAX_API_KEY!,
      baseURL: "https://api.minimax.io/v1",
    });
  }
  return _client;
}
