import { prisma } from '../db/prisma.js';
import { ApiError } from '../middleware/errorHandler.js';

export const calculateDiscountAmount = (subtotal, discount) => {
  if (!discount || subtotal <= 0) return 0;
  if (discount.type === 'percent') return Math.round((subtotal * discount.value) / 100);
  if (discount.type === 'fixed') return Math.min(subtotal, discount.value);
  return 0;
};

export const validateDiscountForUser = async ({ code, user, subtotal }) => {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) return { discount: null, discountAmount: 0 };

  const discount = await prisma.discountCode.findUnique({ where: { code: normalized } });
  if (!discount || !discount.active) throw new ApiError(400, 'کد تخفیف معتبر نیست.', 'INVALID_DISCOUNT');
  if (discount.expiresAt && discount.expiresAt < new Date()) throw new ApiError(400, 'کد تخفیف منقضی شده است.', 'DISCOUNT_EXPIRED');
  if (discount.accountType && discount.accountType !== user.accountType) throw new ApiError(400, 'این کد تخفیف برای نوع حساب شما فعال نیست.', 'DISCOUNT_ACCOUNT_MISMATCH');

  const assigned = await prisma.userDiscount.findFirst({ where: { userId: user.id, discountCodeId: discount.id } });
  const isGlobalCode = ['CAKE50'].includes(discount.code);
  if (!assigned && !isGlobalCode) throw new ApiError(400, 'این کد تخفیف برای حساب شما فعال نشده است.', 'DISCOUNT_NOT_ASSIGNED');

  return { discount, discountAmount: calculateDiscountAmount(subtotal, discount) };
};

export const serializeDiscount = (discount) => discount ? ({
  code: discount.code,
  label: discount.label,
  type: discount.type,
  value: discount.value,
  accountType: discount.accountType,
}) : null;
