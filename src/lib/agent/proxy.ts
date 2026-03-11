export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ProxyResponse {
  content: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

/**
 * Proxies a chat request to the OpenAI-compatible API.
 * Takes a decrypted API key and an array of messages.
 * Never logs or exposes the API key.
 */
export async function proxyLLMRequest(
  apiKey: string,
  messages: ChatMessage[],
  options?: {
    model?: string;
    temperature?: number;
    max_tokens?: number;
  }
): Promise<ProxyResponse> {
  const model = options?.model ?? "gpt-4o-mini";
  const temperature = options?.temperature ?? 0.7;
  const maxTokens = options?.max_tokens ?? 2048;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "Unknown error");

    // Never include the API key in error messages
    if (response.status === 401) {
      throw new Error(
        "Cle API invalide. Verifie ta cle dans les parametres de ton compte."
      );
    }
    if (response.status === 429) {
      throw new Error(
        "Limite de requetes atteinte. Reessaie dans quelques instants."
      );
    }
    if (response.status === 402) {
      throw new Error(
        "Credit API insuffisant. Verifie ton solde sur la plateforme OpenAI."
      );
    }

    throw new Error(
      `Erreur API LLM (${response.status}): ${errorBody.slice(0, 200)}`
    );
  }

  const data = await response.json();

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("Reponse vide du modele. Reessaie.");
  }

  return {
    content,
    usage: data.usage
      ? {
          prompt_tokens: data.usage.prompt_tokens,
          completion_tokens: data.usage.completion_tokens,
          total_tokens: data.usage.total_tokens,
        }
      : undefined,
  };
}
