import { verifyAccessToken } from '../utils/jwt.js';

export const authGuard = (req, res, next) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Missing token' });
  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.id, role: payload.role, email: payload.email };
    next();
  } catch (e) {
    return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Invalid or expired token' });
  }
};

export const rbac = (roles = []) => (req, res, next) => {
  if (!roles.length) return next();
  if (!req.user) return res.status(401).json({ code: 'UNAUTHORIZED', message: 'Login required' });
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ code: 'FORBIDDEN', message: 'Insufficient permissions' });
  }
  next();
};
