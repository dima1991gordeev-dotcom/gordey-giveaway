import { neon } from '@neondatabase/serverless';
import { timingSafeEqual } from 'node:crypto';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    return res.status(405).json({
      error: 'Method not allowed'
    });
  }

  const secret = process.env.ADMIN_SECRET;
  const auth = req.headers.authorization || '';

  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(auth);

  if (
    !secret ||
    received.length !== expected.length ||
    !timingSafeEqual(received, expected)
  ) {
    return res.status(403).json({
      error: 'Access denied'
    });
  }

  try {
    const sql = neon(process.env.DATABASE_URL);

    const counts = await sql`
      SELECT COUNT(*) AS total FROM participants
    `;

    const participants = await sql`
      SELECT id, vk_user_id, created_at
      FROM participants
      ORDER BY id ASC
      LIMIT 1000
    `;

    return res.json({
      status: 'ok',
      total: Number(counts[0].total),
      participants
    });

  } catch {
    return res.status(500).json({
      error: 'Database error'
    });
  }
}