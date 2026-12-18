const jsonHeaders = { 'content-type': 'application/json' };

async function readError(response) {
  const body = await response.text();
  try {
    const parsed = JSON.parse(body);
    return parsed.error?.message || parsed.message || body;
  } catch {
    return body || `HTTP ${response.status}`;
  }
}

export async function callOpenAI({ apiKey, model, messages, baseUrl = 'https://api.openai.com/v1' }) {
  const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { ...jsonHeaders, authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages, temperature: 0.7 })
  });
  if (!response.ok) throw new Error(`OpenAI-compatible provider: ${await readError(response)}`);
  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? '';
}

export async function callAnthropic({ apiKey, model, messages, system }) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      ...jsonHeaders,
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model, max_tokens: 1800, system,
      messages: messages.filter(m => m.role !== 'system')
    })
  });
  if (!response.ok) throw new Error(`Anthropic: ${await readError(response)}`);
  const data = await response.json();
  return (data.content || []).filter(x => x.type === 'text').map(x => x.text).join('\n');
}

export async function callGemini({ apiKey, model, messages, system }) {
  const contents = messages.filter(m => m.role !== 'system').map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system || 'You are a helpful assistant.' }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 1800 }
      })
    }
  );
  if (!response.ok) throw new Error(`Gemini: ${await readError(response)}`);
  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') ?? '';
}

export function providerStatus() {
  return {
    openai: Boolean(process.env.OPENAI_API_KEY),
    anthropic: Boolean(process.env.ANTHROPIC_API_KEY),
    gemini: Boolean(process.env.GEMINI_API_KEY),
    compatible: Boolean(process.env.OPENAI_COMPAT_BASE_URL && process.env.OPENAI_COMPAT_API_KEY)
  };
}

export async function generate({ provider, messages, system }) {
  if (provider === 'openai') {
    if (!process.env.OPENAI_API_KEY) throw new Error('OpenAI is not configured. Add OPENAI_API_KEY to .env.');
    return callOpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
      messages: [{ role: 'system', content: system }, ...messages]
    });
  }
  if (provider === 'anthropic') {
    if (!process.env.ANTHROPIC_API_KEY) throw new Error('Anthropic is not configured. Add ANTHROPIC_API_KEY to .env.');
    return callAnthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
      model: process.env.ANTHROPIC_MODEL || 'claude-3-5-haiku-latest',
      messages, system
    });
  }
  if (provider === 'gemini') {
    if (!process.env.GEMINI_API_KEY) throw new Error('Gemini is not configured. Add GEMINI_API_KEY to .env.');
    return callGemini({
      apiKey: process.env.GEMINI_API_KEY,
      model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
      messages, system
    });
  }
  if (provider === 'compatible') {
    if (!process.env.OPENAI_COMPAT_BASE_URL || !process.env.OPENAI_COMPAT_API_KEY) {
      throw new Error('Compatible provider is not configured. Set its base URL and API key in .env.');
    }
    return callOpenAI({
      apiKey: process.env.OPENAI_COMPAT_API_KEY,
      model: process.env.OPENAI_COMPAT_MODEL,
      baseUrl: process.env.OPENAI_COMPAT_BASE_URL,
      messages: [{ role: 'system', content: system }, ...messages]
    });
  }
  throw new Error('Unknown provider.');
}
