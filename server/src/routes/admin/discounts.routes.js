import { Router } from 'express';
import { prisma } from '../../db/prisma.js';
import { adminOnly } from '../../middleware/auth.js';
import { ApiError } from '../../middleware/errorHandler.js';

export const adminDiscountsRouter = Router();
adminDiscountsRouter.use(...adminOnly);

const serializeDiscount = (discount) => ({
  id: discount.id,
  code: discount.code,
  label: discount.label,
  type: discount.type,
  value: discount.value,
  account_type: discount.accountType,
  active: discount.active,
  starts_at: discount.startsAt,
  expires_at: discount.expiresAt,
  max_redemptions: discount.maxRedemptions,
  per_user_limit: discount.perUserLimit,
  redemption_count: discount._count?.redemptions ?? 0,
  created_at: discount.createdAt,
  updated_at: discount.updatedAt,
});

const nullableInt = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) throw new ApiError(400, 'عدد وارد شده معتبر نیست.');
  return Math.round(number);
};

const nullableDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new ApiError(400, 'تاریخ وارد شده معتبر نیست.');
  return date;
};

const discountDataFromBody = (body, partial = false) => {
  const data = {};
  if (!partial && !body.code) throw new ApiError(400, 'کد تخفیف الزامی است.');
  if (!partial && !body.label) throw new ApiError(400, 'عنوان تخفیف الزامی است.');
  if (!partial && !body.type) throw new ApiError(400, 'نوع تخفیف الزامی است.');

  if (body.code !== undefined) data.code = String(body.code).trim().toUpperCase();
  if (body.label !== undefined) data.label = String(body.label).trim();
  if (body.type !== undefined) {
    if (!['percent', 'fixed'].includes(body.type)) throw new ApiError(400, 'نوع تخفیف معتبر نیست.');
    data.type = body.type;
  }
  if (body.value !== undefined) {
    const value = Number(body.value);
    if (!Number.isFinite(value) || value <= 0) throw new ApiError(400, 'مقدار تخفیف معتبر نیست.');
    if ((data.type || body.type) === 'percent' && value > 100) throw new ApiError(400, 'درصد تخفیف نمی‌تواند بیشتر از ۱۰۰ باشد.');
    data.value = Math.round(value);
  } else if (!partial) {
    throw new ApiError(400, 'مقدار تخفیف الزامی است.');
  }

  if (body.accountType !== undefined || body.account_type !== undefined) {
    const accountType = body.accountType ?? body.account_type;
    data.accountType = accountType || null;
    if (data.accountType && !['regular', 'wholesale'].includes(data.accountType)) throw new ApiError(400, 'نوع حساب معتبر نیست.');
  }
  if (body.active !== undefined) data.active = Boolean(body.active);
  if (body.startsAt !== undefined || body.starts_at !== undefined) data.startsAt = nullableDate(body.startsAt ?? body.starts_at);
  if (body.expiresAt !== undefined || body.expires_at !== undefined) data.expiresAt = nullableDate(body.expiresAt ?? body.expires_at);
  if (body.maxRedemptions !== undefined || body.max_redemptions !== undefined) data.maxRedemptions = nullableInt(body.maxRedemptions ?? body.max_redemptions);
  if (body.perUserLimit !== undefined || body.per_user_limit !== undefined) data.perUserLimit = nullableInt(body.perUserLimit ?? body.per_user_limit);

  const startsAt = data.startsAt ?? (body.startsAt ? new Date(body.startsAt) : null);
  const expiresAt = data.expiresAt ?? (body.expiresAt ? new Date(body.expiresAt) : null);
  if (startsAt && expiresAt && expiresAt < startsAt) throw new ApiError(400, 'تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.');

  return data;
};

adminDiscountsRouter.get('/', async (req, res, next) => {
  try {
    const where = {};
    if (req.query.q) where.OR = [
      { code: { contains: String(req.query.q), mode: 'insensitive' } },
      { label: { contains: String(req.query.q), mode: 'insensitive' } },
    ];
    if (req.query.active === 'true') where.active = true;
    if (req.query.active === 'false') where.active = false;
    if (req.query.accountType) where.accountType = String(req.query.accountType);
    const discounts = await prisma.discountCode.findMany({
      where,
      include: { _count: { select: { redemptions: true } } },
      orderBy: { updatedAt: 'desc' },
    });
    res.json({ discounts: discounts.map(serializeDiscount) });
  } catch (err) { next(err); }
});

adminDiscountsRouter.get('/:id', async (req, res, next) => {
  try {
    const discount = await prisma.discountCode.findUnique({
      where: { id: req.params.id },
      include: { _count: { select: { redemptions: true } } },
    });
    if (!discount) throw new ApiError(404, 'کد تخفیف پیدا نشد.', 'DISCOUNT_NOT_FOUND');
    res.json({ discount: serializeDiscount(discount) });
  } catch (err) { next(err); }
});

adminDiscountsRouter.post('/', async (req, res, next) => {
  try {
    const discount = await prisma.discountCode.create({
      data: discountDataFromBody(req.body),
      include: { _count: { select: { redemptions: true } } },
    });
    res.status(201).json({ discount: serializeDiscount(discount) });
  } catch (err) { next(err); }
});

adminDiscountsRouter.patch('/:id', async (req, res, next) => {
  try {
    const discount = await prisma.discountCode.update({
      where: { id: req.params.id },
      data: discountDataFromBody(req.body, true),
      include: { _count: { select: { redemptions: true } } },
    });
    res.json({ discount: serializeDiscount(discount) });
  } catch (err) { next(err); }
});

adminDiscountsRouter.patch('/:id/toggle', async (req, res, next) => {
  try {
    const current = await prisma.discountCode.findUnique({ where: { id: req.params.id } });
    if (!current) throw new ApiError(404, 'کد تخفیف پیدا نشد.', 'DISCOUNT_NOT_FOUND');
    const discount = await prisma.discountCode.update({
      where: { id: req.params.id },
      data: { active: req.body.active === undefined ? !current.active : Boolean(req.body.active) },
      include: { _count: { select: { redemptions: true } } },
    });
    res.json({ discount: serializeDiscount(discount) });
  } catch (err) { next(err); }
});
