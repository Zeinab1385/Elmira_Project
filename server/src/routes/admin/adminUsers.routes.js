import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { prisma } from '../../db/prisma.js';
import { superAdminOnly } from '../../middleware/auth.js';
import { ApiError } from '../../middleware/errorHandler.js';
import { isValidIranMobile, normalizeIranPhone } from '../../utils/phone.js';

export const adminUsersRouter = Router();
adminUsersRouter.use(...superAdminOnly);

const serializeAdminUser = (user) => ({
  id: user.id,
  first_name: user.firstName,
  last_name: user.lastName,
  name: `${user.firstName} ${user.lastName}`.trim(),
  phone: user.phone,
  email: user.email || '',
  role: user.role,
  admin_active: user.adminActive,
  phone_verified: user.phoneVerified,
  created_at: user.createdAt,
  updated_at: user.updatedAt,
});

const ensureNotLastActiveSuperAdmin = async (targetId) => {
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw new ApiError(404, 'ادمین پیدا نشد.', 'ADMIN_NOT_FOUND');
  if (target.role !== 'SUPER_ADMIN' || target.adminActive === false) return target;
  const activeSuperAdmins = await prisma.user.count({ where: { role: 'SUPER_ADMIN', adminActive: true } });
  if (activeSuperAdmins <= 1) throw new ApiError(400, 'آخرین سوپر ادمین فعال را نمی‌توان تغییر داد.', 'LAST_SUPER_ADMIN');
  return target;
};

adminUsersRouter.get('/', async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } },
      orderBy: [{ role: 'desc' }, { createdAt: 'desc' }],
    });
    res.json({ admins: users.map(serializeAdminUser) });
  } catch (err) { next(err); }
});

adminUsersRouter.post('/', async (req, res, next) => {
  try {
    const phone = normalizeIranPhone(req.body.phone);
    if (!isValidIranMobile(phone)) throw new ApiError(400, 'شماره موبایل معتبر نیست.');
    if (!req.body.firstName || !req.body.lastName) throw new ApiError(400, 'نام و نام خانوادگی الزامی است.');
    if (!req.body.password || String(req.body.password).length < 6) throw new ApiError(400, 'رمز عبور باید حداقل ۶ کاراکتر باشد.');
    const role = req.body.role === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : 'ADMIN';
    const passwordHash = await bcrypt.hash(String(req.body.password), 10);

    const existing = await prisma.user.findUnique({ where: { phone } });
    const data = {
      firstName: String(req.body.firstName).trim(),
      lastName: String(req.body.lastName).trim(),
      email: req.body.email || null,
      passwordHash,
      phoneVerified: true,
      role,
      adminActive: true,
      approvalStatus: 'approved',
    };

    const user = existing
      ? await prisma.user.update({ where: { id: existing.id }, data })
      : await prisma.user.create({ data: { ...data, phone } });

    res.status(existing ? 200 : 201).json({ admin: serializeAdminUser(user) });
  } catch (err) { next(err); }
});

adminUsersRouter.patch('/:id/role', async (req, res, next) => {
  try {
    const role = req.body.role;
    if (!['CUSTOMER', 'ADMIN', 'SUPER_ADMIN'].includes(role)) throw new ApiError(400, 'نقش انتخاب‌شده معتبر نیست.');
    if (role !== 'SUPER_ADMIN') await ensureNotLastActiveSuperAdmin(req.params.id);
    const user = await prisma.user.update({ where: { id: req.params.id }, data: { role } });
    res.json({ admin: serializeAdminUser(user) });
  } catch (err) { next(err); }
});

adminUsersRouter.patch('/:id/activation', async (req, res, next) => {
  try {
    const adminActive = Boolean(req.body.adminActive ?? req.body.admin_active);
    if (!adminActive) await ensureNotLastActiveSuperAdmin(req.params.id);
    const user = await prisma.user.update({ where: { id: req.params.id }, data: { adminActive } });
    res.json({ admin: serializeAdminUser(user) });
  } catch (err) { next(err); }
});
