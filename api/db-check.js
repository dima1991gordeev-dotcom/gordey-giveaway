import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  try {
    const sql = neon(process.env.DATABASE_URL);
    await sql`SELECT 1`;

    return res.status(200).json({
      status: 'ok',
      database: 'connected'
    });
  } catch {
    return res.status(500).json({
      status: 'error',
      database: 'connection_failed'
    });
  }
}