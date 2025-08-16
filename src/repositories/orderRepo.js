import { pool } from '../config/db.js';

export const findOrderById = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM orders WHERE id = ?', [id]);
  return rows[0] || null;
};

// export const listOrders = async ({ user, status, page = 1, limit = 20 }) => {
//   const offset = (page - 1) * limit;
//   let where = [];
//   let params = [];
//   if (user && user.role !== 'admin') {
//     where.push('user_id = ?');
//     params.push(user.id);
//   }
//   if (status) {
//     where.push('status = ?');
//     params.push(status);
//   }
//   const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
//   const [rows] = await pool.execute(
//     `SELECT * FROM orders ${whereSql} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
//     params.concat([Number(limit), Number(offset)])
//   );
//   return rows;
// };

export const listOrders = async ({ user, status = '', page = 1, limit = 20 }) => {
  // Pagination calculations
  const offset = (page - 1) * limit;
  const limitInt = parseInt(limit, 10);
  const offsetInt = parseInt(offset, 10);

  // Build dynamic WHERE conditions
  const where = [];
  const params = [];

  if (user && user.role !== 'admin' && user.id) {
    where.push('user_id = ?');
    params.push(user.id);
  }

  if (status) {
    where.push('status = ?');
    params.push(status);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  // Main query
  const [rows] = await pool.execute(
    `SELECT * 
     FROM orders 
     ${whereSql}
     ORDER BY created_at DESC 
     LIMIT ${limitInt} OFFSET ${offsetInt}`,
    params
  );

  // Count query
  const [[{ count }]] = await pool.query(
    `SELECT COUNT(*) as count 
     FROM orders 
     ${whereSql}`,
    params
  );

  return { rows, total: count };
};

export const getOrderWithItems = async (id) => {
  const [orders] = await pool.execute('SELECT * FROM orders WHERE id = ?', [id]);
  if (!orders[0]) return null;
  const [items] = await pool.execute('SELECT * FROM order_items WHERE order_id = ?', [id]);
  return { ...orders[0], items };
};
