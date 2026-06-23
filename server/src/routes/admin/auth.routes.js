import { Router } from 'express';
import { clearAuthCookie, login, serializeUser, setAuthCookie } from '../../services/auth.service.js';
import { requireAuth, requireAdmin } from '../../middleware/auth.js';
import { ApiError } from '../../middleware/errorHandler.js';

export const adminAuthRouter = Router();

adminAuthRouter.post('/login', async (req, res, next) => {
  try {
    const user = await login(req.body);
    if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role) || user.adminActive === false) {
      throw new ApiError(403, 'این حساب دسترسی ادمین ندارد.', 'ADMIN_ACCESS_REQUIRED');
    }
    setAuthCookie(res, user.id);
    res.json({ user: serializeUser(user) });
  } catch (err) { next(err); }
});

adminAuthRouter.get('/me', requireAuth, requireAdmin, (req, res) => {
  res.json({ user: req.safeUser });
});

adminAuthRouter.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});
