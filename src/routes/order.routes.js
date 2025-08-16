import { Router } from 'express';
import { authGuard, rbac } from '../middlewares/auth.js';
import { idempotency } from '../middlewares/idempotency.js';
import { validate } from '../middlewares/validate.js';
import {
  createOrderSchema,
  listOrdersSchema,
  idParamSchema,
  patchStatusSchema,
  createOrderHandler,
  listOrdersHandler,
  getOrderHandler,
  patchStatusHandler
} from '../controllers/order.controller.js';

const router = Router();

router.post(
  '/create-order',
  authGuard,
  idempotency,
  validate(createOrderSchema),
  createOrderHandler
);
router.get('/list-orders', authGuard, validate(listOrdersSchema), listOrdersHandler);
router.get('/get-order/:id', authGuard, validate(idParamSchema), getOrderHandler);
router.patch(
  '/update-order/:id',
  authGuard,
  rbac(['admin']),
  validate(patchStatusSchema),
  patchStatusHandler
);

export default router;
