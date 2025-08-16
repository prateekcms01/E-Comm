import { pool } from '../config/db.js';

export const findUserByEmail = async (email) => {
  const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0] || null;
};

export const findUserById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0] || null;
};

export const createUser = async (user) => {
  await pool.execute(
    'INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [user.id, user.email, user.password_hash, user.role || 'customer']
  );
  return user;
};
