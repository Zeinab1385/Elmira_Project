import { Router } from 'express';
import {
  checkPhone,
  clearAuthCookie,
  completePasswordReset,
  login,
  registerStart,
  registerVerify,
  serializeUser,
  setAuthCookie,
  startPasswordReset,
  verifyPasswordReset,
} from '../services/auth.service.js';
import { createOtp } from '../services/otp.service.js';
import { requireAuth } from '../middleware/auth.js';
import { prisma } from '../db/prisma.js';
import { normalizeIranPhone } from '../utils/phone.js';

export const authRouter = Router();

authRouter.post('/check-phone', async (req, res, next) => {
  try {
    res.json(await checkPhone(req.body.phone));
  } catch (err) { next(err); }
});

authRouter.post('/register/start', async (req, res, next) => {
  try {
    res.json(await registerStart(req.body));
  } catch (err) { next(err); }
});

authRouter.post('/register/verify', async (req, res, next) => {
  try {
    const user = await registerVerify(req.body);
    setAuthCookie(res, user.id);
    res.json({ user: serializeUser(user) });
  } catch (err) { next(err); }
});

authRouter.post('/otp/resend', async (req, res, next) => {
  try {
    const phone = normalizeIranPhone(req.body.phone);
    const user = await prisma.user.findUnique({ where: { phone } });
    const result = await createOtp({ phone, purpose: req.body.purpose || 'register', userId: user?.id || null });
    res.json({ ok: true, phone, devOtpCode: result.devOtpCode });
  } catch (err) { next(err); }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const user = await login(req.body);
    setAuthCookie(res, user.id);
    res.json({ user: serializeUser(user) });
  } catch (err) { next(err); }
});

authRouter.get('/me', requireAuth, async (req, res) => {
  res.json({ user: req.safeUser });
});

authRouter.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

authRouter.post('/password-reset/start', async (req, res, next) => {
  try { res.json(await startPasswordReset(req.body.phone)); } catch (err) { next(err); }
});

authRouter.post('/password-reset/verify', async (req, res, next) => {
  try { res.json(await verifyPasswordReset(req.body)); } catch (err) { next(err); }
});

authRouter.post('/password-reset/complete', async (req, res, next) => {
  try { res.json(await completePasswordReset(req.body)); } catch (err) { next(err); }
});
