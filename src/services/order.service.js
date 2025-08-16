import { pool } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export const createOrder = async (userId, items) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Re-fetch products and compute totals; check stock
    const productIds = items.map((i) => i.productId);
    if (!productIds.length) throw Object.assign(new Error('No items'), { status: 400, code: 'EMPTY_ORDER' });

    const [products] = await conn.query(
      `SELECT id, price_aed, stock FROM products WHERE id IN (${productIds.map(() => '?').join(',')}) FOR UPDATE`,
      productIds
    );

    const byId = new Map(products.map((p) => [p.id, p]));
    let total = 0;
    for (const item of items) {
      const p = byId.get(item.productId);
      if (!p) throw Object.assign(new Error('Product not found'), { status: 404, code: 'PRODUCT_NOT_FOUND' });
      if (p.stock < item.qty) throw Object.assign(new Error('Insufficient stock'), { status: 400, code: 'INSUFFICIENT_STOCK' });
    }

    const orderId = uuidv4();
    await conn.execute('INSERT INTO orders (id, user_id, status, total_fils) VALUES (?, ?, ?, ?)', [
      orderId,
      userId,
      'PENDING',
      0
    ]);

    for (const item of items) {
      const p = byId.get(item.productId);
      const unit = p.price_aed;
      const line = unit * item.qty;
      total += line;
      await conn.execute(
        'INSERT INTO order_items (order_id, product_id, qty, unit_price_fils, line_total_fils) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.productId, item.qty, unit, line]
      );
      // decrement stock on PENDING
      await conn.execute('UPDATE products SET stock = stock - ? WHERE id = ?', [item.qty, item.productId]);
    }

    await conn.execute('UPDATE orders SET total_fils = ? WHERE id = ?', [total, orderId]);
    await conn.commit();

    return { id: orderId, total_fils: total, status: 'PENDING' };
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
};

export const updateOrderStatus = async (orderId, status) => {
  const allowed = ['PENDING', 'PAID', 'CANCELLED', 'FULFILLED'];
  if (!allowed.includes(status)) {
    const err = new Error('Invalid status');
    err.status = 400;
    err.code = 'INVALID_STATUS';
    throw err;
  }
  await pool.execute('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
  const [rows] = await pool.execute('SELECT * FROM orders WHERE id = ?', [orderId]);
  return rows[0] || null;
};
