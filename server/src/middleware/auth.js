import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../db/prisma.js';
import { serializeUser } from '../services/auth.service.js';

const ADMIN_ROLES = new Set(['ADMIN', 'SUPER_ADMIN']);

export const requireAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.[env.cookieName];
    if (!token) return res.status(401).json({ message: 'برای ادامه، ابتدا وارد حساب کاربری شوید.' });

    const payload = jwt.verify(token, env.jwtSecret);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { userDiscounts: { include: { discountCode: true } } },
    });

    if (!user || !user.phoneVerified) {
      return res.status(401).json({ message: 'نشست کاربری معتبر نیست.' });
    }

    req.user = user;
    req.safeUser = serializeUser(user);
    next();
  } catch {
    return res.status(401).json({ message: 'نشست کاربری منقضی یا نامعتبر است.' });
  }
};

export const requireAdmin = (req, res, next) => {
  if (!ADMIN_ROLES.has(req.user?.role) || req.user.adminActive === false) {
    return res.status(403).json({ message: 'دسترسی ادمین برای این عملیات لازم است.' });
  }
  next();
};

export const requireSuperAdmin = (req, res, next) => {
  if (req.user?.role !== 'SUPER_ADMIN' || req.user.adminActive === false) {
    return res.status(403).json({ message: 'فقط سوپر ادمین به این بخش دسترسی دارد.' });
  }
  next();
};

export const adminOnly = [requireAuth, requireAdmin];
export const superAdminOnly = [requireAuth, requireSuperAdmin];
