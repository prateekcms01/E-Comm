import { pool } from '../config/db.js';

export const createProduct = async (p) => {
  await pool.execute(
    'INSERT INTO products (id, title, description, price_aed, stock, is_active) VALUES (?, ?, ?, ?, ?, ?)',
    [p.id, p.title, p.description || null, p.price_aed, p.stock ?? 0, p.is_active ?? true]
  );
  return p;
};

// export const listProducts = async ({ page = 1, limit = 20, search = '' }) => {
//   const offset = (page - 1) * limit;
//   const like = `%${search}%`;
//   const [rows] = await pool.execute(
//     'SELECT * FROM products WHERE (title LIKE ? OR description LIKE ?) AND is_active = TRUE ORDER BY created_at DESC LIMIT ? OFFSET ?',
//     [like, like, Number(limit), Number(offset)]
//   );
//   const [[{ count }]] = await pool.query(
//     'SELECT COUNT(*) as count FROM products WHERE (title LIKE ? OR description LIKE ?) AND is_active = TRUE',
//     [like, like]
//   );
//   return { rows, total: count };
// };

export const listProducts = async ({ page = 1, limit = 20, search = '' }) => {
  const offset = (page - 1) * limit;
  const like = `%${search}%`;

  // Ensure numbers are proper integers
  const limitInt = parseInt(limit, 10);
  const offsetInt = parseInt(offset, 10);

  const [rows] = await pool.execute(
    `SELECT * 
     FROM products 
     WHERE (title LIKE ? OR description LIKE ?) 
       AND is_active = TRUE 
     ORDER BY created_at DESC 
     LIMIT ${limitInt} OFFSET ${offsetInt}`, // embed them directly
    [like, like]
  );

  const [[{ count }]] = await pool.query(
    `SELECT COUNT(*) as count 
     FROM products 
     WHERE (title LIKE ? OR description LIKE ?) 
       AND is_active = TRUE`,
    [like, like]
  );

  return { rows, total: count };
};

export const getProduct = async (id) => {
  const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [id]);
  return rows[0] || null;
};

export const updateProduct = async (id, patch) => {
  const fields = [];
  const values = [];
  for (const [k, v] of Object.entries(patch)) {
    fields.push(`${k} = ?`);
    values.push(v);
  }
  if (!fields.length) return getProduct(id);
  values.push(id);
  await pool.execute(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`, values);
  return getProduct(id);
};

export const deleteProduct = async (id) => {
  const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [id]);

  if (result.affectedRows > 0) {
    return { success: true, message: 'Product deleted successfully' };
  } else {
    return { success: false, message: 'Product not found or already deleted' };
  }
};
