import { pool } from '../config/db.js';

// Basic idempotency: reject duplicate key from same user within 5s
export const idempotency = async (req, res, next) => {
  const key = req.headers['idempotency-key'];
  if (!key) return res.status(400).json({ code: 'IDEMPOTENCY_REQUIRED', message: 'Idempotency-Key header is required' });
  if (!req.user?.id) return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Login required' });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute(
      'SELECT id, created_at FROM idempotency_keys WHERE key_value = ? AND user_id = ? FOR UPDATE',
      [key, req.user.id]
    );
    const now = new Date();
    if (rows.length > 0) {
      const created = new Date(rows[0].created_at);
      const diff = (now - created) / 1000;
      await conn.rollback();
      if (diff <= 5) {
        return res.status(409).json({ code: 'DUPLICATE_REQUEST', message: 'Duplicate request within 5s window' });
      }
    } else {
      await conn.execute('INSERT INTO idempotency_keys (key_value, user_id) VALUES (?, ?)', [key, req.user.id]);
      await conn.commit();
    }
    next();
  } catch (e) {
    await conn.rollback();
    next(e);
  } finally {
    conn.release();
  }
};
