import { Router } from 'express';
import { validate } from '../middlewares/validate.js';
import { authGuard } from '../middlewares/auth.js';
import {
  register,
  login,
  me,
  refresh,
  validateLogin,
  validateRegister
} from '../controllers/auth.controller.js';

const router = Router();

router.post('/register', validate(validateRegister), register);
router.post('/login', validate(validateLogin), login);
router.post('/refresh', refresh);
router.get('/me', authGuard, me);

export default router;
