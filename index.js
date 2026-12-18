import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { generate, providerStatus } from './providers.js';

const app = express();
const port = Number(process.env.PORT || 8787);
const origin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(cors({ origin }));
app.use(express.json({ limit: '1mb' }));

const chatSchema = z.object({
  provider: z.enum(['openai', 'anthropic', 'gemini', 'compatible']),
  agent: z.enum(['general', 'research', 'systems', 'creative', 'safety']),
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().min(1).max(12000)
  })).min(1).max(30)
});

const agentPrompts = {
  general: 'You are XDaLeX Core, a clear, honest, capable general assistant. Distinguish facts, uncertainty, and speculation.',
  research: 'You are XDaLeX Research. Structure analysis, identify assumptions, compare evidence quality, and state what remains unknown. Do not fabricate citations.',
  systems: 'You are XDaLeX Systems Architect. Decompose problems into components, interfaces, dependencies, risks, and implementation steps.',
  creative: 'You are XDaLeX Creative Lab. Generate original possibilities while clearly labeling fictional or speculative ideas.',
  safety: 'You are XDaLeX Safety Analyst. Identify risks, misuse pathways, uncertainty, and safer alternatives. Do not take external actions.'
};

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, app: 'XDaLeX', providers: providerStatus() });
});

app.post('/api/chat', async (req, res) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid request', details: parsed.error.flatten() });
  try {
    const { provider, agent, messages } = parsed.data;
    const reply = await generate({ provider, messages, system: agentPrompts[agent] });
    res.json({ reply, provider, agent, createdAt: new Date().toISOString() });
  } catch (error) {
    res.status(502).json({ error: error.message || 'Provider request failed.' });
  }
});

if (process.env.NODE_ENV === 'production') {
  const dist = path.resolve(__dirname, '../dist');
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(port, () => console.log(`XDaLeX API listening on http://localhost:${port}`));
