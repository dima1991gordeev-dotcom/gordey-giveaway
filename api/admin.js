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

    const after = String(req.query.after || '0');
    const search = String(req.query.search || '');

    if (!/^\d{1,18}$/.test(after) ||
        (search && !/^\d{1,18}$/.test(search))) {
      return res.status(400).json({
        error: 'Invalid parameters'
      });
    }

    const counts = await sql`
      SELECT COUNT(*) AS total FROM participants
    `;

    const participants = search
      ? await sql`
          SELECT id, vk_user_id, created_at
          FROM participants
          WHERE id = ${search}
             OR vk_user_id = ${search}
          ORDER BY id ASC
        `
      : await sql`
          SELECT id, vk_user_id, created_at
          FROM participants
          WHERE id > ${after}
          ORDER BY id ASC
          LIMIT 501
        `;

    const hasMore = participants.length > 500;
    const rows = participants.slice(0, 500);

    return res.json({
      status: 'ok',
      total: Number(counts[0].total),
      participants: rows,
      hasMore,
      nextCursor: hasMore
        ? String(rows[rows.length - 1].id)
        : null
    });

  } catch {
    return res.status(500).json({
      error: 'Database error'
    });
  }
}
