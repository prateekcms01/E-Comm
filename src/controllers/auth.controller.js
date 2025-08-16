import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { createUser, findUserByEmail, findUserById } from '../repositories/userRepo.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';

const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(['admin','customer']).optional()
  })
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6)
  })
});

export const validateRegister = registerSchema;
export const validateLogin = loginSchema;

export const register = async (req, res) => {
  const { email, password, role } = req.body;
  const existing = await findUserByEmail(email);
  if (existing) return res.status(409).json({ code: 'EMAIL_TAKEN', message: 'Email already registered' });
  const user = {
    id: uuidv4(),
    email,
    password_hash: await hashPassword(password),
    role: role || 'customer'
  };
  await createUser(user);
  return res.status(201).json({ id: user.id, email: user.email, role: user.role });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await findUserByEmail(email);
  if (!user) return res.status(401).json({ code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' });
  const ok = await comparePassword(password, user.password_hash);
  if (!ok) return res.status(401).json({ code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' });

  const access = signAccessToken({ id: user.id, email: user.email, role: user.role });
  const refresh = signRefreshToken({ id: user.id, email: user.email, role: user.role });
  res.json({ accessToken: access, refreshToken: refresh });
};

export const me = async (req, res) => {
  const user = await findUserById(req.user.id);
  if (!user) return res.status(404).json({ code: 'NOT_FOUND', message: 'User not found' });
  const { password_hash, ...safe } = user;
  res.json(safe);
};

export const refresh = async (req, res) => {
  const { token } = req.body || {};
  if (!token) return res.status(400).json({ code: 'BAD_REQUEST', message: 'token is required' });
  try {
    const payload = verifyRefreshToken(token);
    const access = signAccessToken({ id: payload.id, email: payload.email, role: payload.role });
    const refresh = signRefreshToken({ id: payload.id, email: payload.email, role: payload.role });
    res.json({ accessToken: access, refreshToken: refresh });
  } catch (e) {
    res.status(401).json({ code: 'UNAUTHORIZED', message: 'Invalid or expired refresh token' });
  }
};
