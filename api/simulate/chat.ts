import type { ChatMessage } from '../../src/types.ts';
import { AiServiceError, generateLiveChatReply } from '../../server/aiService.ts';
import {
  checkRateLimit,
  cleanText,
  getClientIdentifier,
  validateBusinessIdea,
  validatePersonaSnapshot,
} from '../../server/validation.ts';

export default async function handler(
  req: {
    method?: string;
    headers: Record<string, string | string[] | undefined>;
    body?: Record<string, unknown>;
  },
  res: {
    setHeader: (name: string, value: string) => void;
    status: (code: number) => { json: (body: unknown) => void };
  }
) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const limit = checkRateLimit(getClientIdentifier(req.headers));
  res.setHeader('X-RateLimit-Remaining', String(limit.remaining));
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSeconds));
    res.status(429).json({
      error: `Batas penggunaan AI Live tercapai. Silakan tunggu ${limit.retryAfterSeconds} detik atau lanjutkan dengan Mode Demo.`,
    });
    return;
  }
  try {
    const { idea, error } = validateBusinessIdea(req.body?.idea);
    if (!idea || error) {
      res.status(400).json({ error: error || 'Data ide bisnis tidak valid.' });
      return;
    }
    const persona = validatePersonaSnapshot(req.body?.persona);
    if (!persona) {
      res.status(400).json({ error: 'Data persona tidak valid.' });
      return;
    }
    const userMessage = cleanText(req.body?.userMessage, 600);
    if (userMessage.length < 2) {
      res.status(400).json({ error: 'Pesan terlalu pendek.' });
      return;
    }
    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const history: Array<Pick<ChatMessage, 'role' | 'text'>> = rawHistory
      .slice(-10)
      .map((item: unknown): Pick<ChatMessage, 'role' | 'text'> => {
        const m = (item || {}) as Record<string, unknown>;
        return {
          role: m.role === 'persona' ? 'persona' : 'user',
          text: cleanText(m.text, 600),
        };
      })
      .filter((m: Pick<ChatMessage, 'role' | 'text'>) => m.text.length > 0);

    const result = await generateLiveChatReply({ idea, persona, history, userMessage });
    res.status(200).json(result);
  } catch (err) {
    const status = err instanceof AiServiceError ? err.status : 500;
    const message = err instanceof AiServiceError ? err.message : 'Terjadi kesalahan server.';
    res.status(status).json({ error: message });
  }
}

