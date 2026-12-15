import { neon } from '@neondatabase/serverless';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { checkRepost } from './repost.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method not allowed'
    });
  }

  try {
    const secret = process.env.VK_APP_SECRET;
    const token = process.env.VK_SERVICE_TOKEN;

    if (!secret || !token) {
      return res.status(503).json({
        error: 'Service unavailable'
      });
    }

    const params = new URLSearchParams(
      req.body?.launchParams || ''
    );

    const signature = params.get('sign');

    const signed = new URLSearchParams(
      [...params.entries()]
        .filter(([key]) => key.startsWith('vk_'))
        .sort(([a], [b]) => a.localeCompare(b))
    );

    const expected = createHmac('sha256', secret)
      .update(signed.toString())
      .digest('base64url');

    if (
      !signature ||
      Buffer.byteLength(signature) !==
        Buffer.byteLength(expected) ||
      !timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expected)
      )
    ) {
      return res.status(403).json({
        error: 'Invalid VK signature'
      });
    }

    const userId = signed.get('vk_user_id');

    if (
      signed.get('vk_app_id') !== '54967541' ||
      !/^[1-9]\d{0,14}$/.test(userId || '')
    ) {
      return res.status(403).json({
        error: 'Invalid VK user'
      });
    }

    if (process.env.REGISTRATION_OPEN !== 'true') {
      return res.status(503).json({
        error: 'Registration closed'
      });
    }

    const sql = neon(process.env.DATABASE_URL);

    const existing = await sql`
      SELECT id FROM participants
      WHERE vk_user_id = ${userId}
    `;

    if (existing.length) {
      return res.json({
        status: 'registered',
        number: existing[0].id
      });
    }

    const vkParams = new URLSearchParams({
      group_id: 'gordeyvlog',
      user_id: userId,
      access_token: token,
      v: '5.199'
    });

    const response = await fetch(
      'https://api.vk.com/method/groups.isMember',
      { method: 'POST', body: vkParams }
    );

    const data = await response.json();

    if (data.error || !response.ok) {
      throw new Error('VK API unavailable');
    }

    if (data.response !== 1) {
      return res.status(403).json({
        error: 'Subscription required'
      });
    }

    if (!(await checkRepost(userId))) {
      return res.status(403).json({
        error: 'Repost required'
      });
    }

    const rows = await sql`
      INSERT INTO participants (vk_user_id)
      VALUES (${userId})
      ON CONFLICT (vk_user_id)
      DO UPDATE SET vk_user_id = EXCLUDED.vk_user_id
      RETURNING id
    `;

    return res.json({
      status: 'registered',
      number: rows[0].id
    });

  } catch {
    return res.status(500).json({
      error: 'Registration failed'
    });
  }
}