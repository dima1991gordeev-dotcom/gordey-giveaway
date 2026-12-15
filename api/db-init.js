import { neon } from '@neondatabase/serverless';
import { timingSafeEqual } from 'node:crypto';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const secret = process.env.DB_INIT_SECRET;
  const auth = req.headers.authorization || '';

  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(auth);

  if (
    !secret ||
    received.length !== expected.length ||
    !timingSafeEqual(received, expected)
  ) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const sql = neon(process.env.DATABASE_URL);

    await sql`
      CREATE TABLE IF NOT EXISTS participants (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        vk_user_id BIGINT NOT NULL UNIQUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    return res.status(200).json({
      status: 'ok',
      table: 'participants'
    });
  } catch {
    return res.status(500).json({
      error: 'Database initialization failed'
    });
  }
}