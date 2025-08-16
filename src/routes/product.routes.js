import { Router } from 'express';
import { authGuard, rbac } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  createProductSchema,
  listProductsSchema,
  idParamSchema,
  patchProductSchema,
  createProductHandler,
  listProductsHandler,
  getProductHandler,
  patchProductHandler,
  deleteProductHandler
} from '../controllers/product.controller.js';

const router = Router();

router.post(
  '/create-product',
  authGuard,
  rbac(['admin']),
  validate(createProductSchema),
  createProductHandler
);
router.get('/list-products', validate(listProductsSchema), listProductsHandler);
router.get('/get-product/:id', validate(idParamSchema), getProductHandler);
router.patch(
  '/update-product/:id',
  authGuard,
  rbac(['admin']),
  validate(patchProductSchema),
  patchProductHandler
);
router.delete(
  '/delete-product/:id',
  authGuard,
  rbac(['admin']),
  validate(idParamSchema),
  deleteProductHandler
);

export default router;
