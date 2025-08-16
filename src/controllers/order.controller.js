import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { createOrder, updateOrderStatus } from '../services/order.service.js';
import { getOrderWithItems, listOrders, findOrderById } from '../repositories/orderRepo.js';

export const createOrderSchema = z.object({
  body: z.object({
    items: z
      .array(z.object({ productId: z.string().uuid(), qty: z.number().int().positive() }))
      .min(1)
  })
});

export const listOrdersSchema = z.object({
  query: z.object({
    status: z.enum(['PENDING', 'PAID', 'CANCELLED', 'FULFILLED']).optional(),
    page: z.coerce.number().int().positive().default(1).optional(),
    limit: z.coerce.number().int().positive().max(100).default(20).optional()
  })
});

export const idParamSchema = z.object({
  params: z.object({ id: z.string().uuid() })
});

export const patchStatusSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({ status: z.enum(['PENDING', 'PAID', 'CANCELLED', 'FULFILLED']) })
});

export const createOrderHandler = async (req, res) => {
  const order = await createOrder(req.user.id, req.body.items);
  res.status(201).json(order);
};

export const listOrdersHandler = async (req, res) => {
  const orders = await listOrders({
    user: req.user,
    status: req.query.status,
    page: Number(req.query.page || 1),
    limit: Number(req.query.limit || 20)
  });
  res.json({ data: orders });
};

export const getOrderHandler = async (req, res) => {
  if (req.user.role !== 'admin') {
    const order = await findOrderById(req.params.id);
    if (!order || order.user_id !== req.user.id) {
      return res.status(404).json({ code: 'NOT_FOUND', message: 'Order not found' });
    }
  }
  const withItems = await getOrderWithItems(req.params.id);
  if (!withItems) return res.status(404).json({ code: 'NOT_FOUND', message: 'Order not found' });
  res.json(withItems);
};

export const patchStatusHandler = async (req, res) => {
  const updated = await updateOrderStatus(req.params.id, req.body.status);
  if (!updated) return res.status(404).json({ code: 'NOT_FOUND', message: 'Order not found' });
  res.json(updated);
};
