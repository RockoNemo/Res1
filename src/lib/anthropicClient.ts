export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export class AnthropicApiError extends Error {}

export async function sendChatMessage({
  apiKey,
  model,
  system,
  messages,
  maxTokens = 700,
}: {
  apiKey: string;
  model: string;
  system: string;
  messages: ChatTurn[];
  maxTokens?: number;
}): Promise<string> {
  if (!apiKey.trim()) {
    throw new AnthropicApiError('No Anthropic API key set. Add one in Settings → AI Player Setup.');
  }

  let res: Response;
  try {
    res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey.trim(),
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        system,
        messages,
      }),
    });
  } catch {
    throw new AnthropicApiError('Could not reach the Anthropic API. Check your network connection.');
  }

  if (!res.ok) {
    let detail = '';
    try {
      const body = await res.json();
      detail = body?.error?.message ?? '';
    } catch {
      // ignore parse failure
    }
    if (res.status === 401) throw new AnthropicApiError('Anthropic rejected the API key (401). Double-check the key in Settings.');
    throw new AnthropicApiError(`Anthropic API error ${res.status}${detail ? `: ${detail}` : ''}`);
  }

  const data = await res.json();
  const text = data?.content?.map((block: { type: string; text?: string }) => (block.type === 'text' ? block.text : '')).join('') ?? '';
  if (!text.trim()) throw new AnthropicApiError('The API returned an empty response.');
  return text.trim();
}
