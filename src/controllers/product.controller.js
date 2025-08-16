import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { createProduct, deleteProduct, getProduct, listProducts, updateProduct } from '../repositories/productRepo.js';

export const createProductSchema = z.object({
  body: z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    price_aed: z.number().int().nonnegative(),
    stock: z.number().int().nonnegative().default(0),
    is_active: z.boolean().default(true)
  })
});

export const listProductsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1).optional(),
    limit: z.coerce.number().int().positive().max(100).default(20).optional(),
    search: z.string().default('').optional()
  })
});

export const idParamSchema = z.object({
  params: z.object({ id: z.string().uuid() })
});

export const patchProductSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z
    .object({
      title: z.string().min(1).optional(),
      description: z.string().optional(),
      price_aed: z.number().int().nonnegative().optional(),
      stock: z.number().int().nonnegative().optional(),
      is_active: z.boolean().optional()
    })
    .refine((data) => Object.keys(data).length > 0, 'At least one field must be provided')
});

export const createProductHandler = async (req, res) => {
  const id = uuidv4();
  const product = await createProduct({ id, ...req.body });
  res.status(201).json(product);
};

export const listProductsHandler = async (req, res) => {
  const { page = 1, limit = 20, search = '' } = req.query;
  const result = await listProducts({ page: Number(page), limit: Number(limit), search });
  res.json({ data: result.rows, total: result.total, page: Number(page), limit: Number(limit) });
};

export const getProductHandler = async (req, res) => {
  const p = await getProduct(req.params.id);
  if (!p) return res.status(404).json({ code: 'NOT_FOUND', message: 'Product not found' });
  res.json(p);
};

export const patchProductHandler = async (req, res) => {
  const existed = await getProduct(req.params.id);
  if (!existed) return res.status(404).json({ code: 'NOT_FOUND', message: 'Product not found' });
  const updated = await updateProduct(req.params.id, req.body);
  res.json(updated);
};

export const deleteProductHandler = async (req, res) => {
  const existed = await getProduct(req.params.id);
  if (!existed) return res.status(404).json({ code: 'NOT_FOUND', message: 'Product not found' });
  await deleteProduct(req.params.id);
  res.status(204).end();
};
