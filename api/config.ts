import { getServerConfig } from '../server/aiService.ts';

export default function handler(
  req: { method?: string },
  res: { status: (code: number) => { json: (body: unknown) => void } }
) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  res.status(200).json(getServerConfig());
}

