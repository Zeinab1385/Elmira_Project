import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db/prisma.js';
import { env } from '../config/env.js';
import { ApiError } from '../middleware/errorHandler.js';
import { isValidIranMobile, normalizeIranPhone } from '../utils/phone.js';
import { createOtp, verifyOtpCode } from './otp.service.js';

export const serializeUser = (user) => ({
  id: user.id,
  accountType: user.accountType,
  firstName: user.firstName,
  lastName: user.lastName,
  phone: user.phone,
  email: user.email || '',
  role: user.role || 'CUSTOMER',
  adminActive: user.adminActive ?? true,
  registeredAt: user.registeredAt,
  phoneVerified: user.phoneVerified,
  businessName: user.businessName || '',
  businessType: user.businessType || '',
  city: user.city || '',
  businessAddress: user.businessAddress || '',
  cooperationDescription: user.cooperationDescription || '',
  approvalStatus: user.approvalStatus,
  specialDiscounts: (user.userDiscounts || []).map(item => ({
    code: item.discountCode.code,
    label: item.discountCode.label,
    type: item.discountCode.type,
    value: item.discountCode.value,
    accountType: item.discountCode.accountType,
  })),
});

export const setAuthCookie = (res, userId) => {
  const token = jwt.sign({ userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookieSecure,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const clearAuthCookie = (res) => {
  res.clearCookie(env.cookieName, { httpOnly: true, sameSite: 'lax', secure: env.cookieSecure });
};

export const checkPhone = async (phone) => {
  const normalizedPhone = normalizeIranPhone(phone);
  if (!isValidIranMobile(normalizedPhone)) throw new ApiError(400, 'شماره موبایل معتبر نیست.', 'INVALID_PHONE');
  const user = await prisma.user.findUnique({ where: { phone: normalizedPhone } });
  if (!user) return { exists: false, next: 'register', phone: normalizedPhone };
  if (!user.phoneVerified) return { exists: true, next: 'verify_otp', phone: normalizedPhone };
  return { exists: true, next: 'password', phone: normalizedPhone };
};

export const registerStart = async (data) => {
  const phone = normalizeIranPhone(data.phone);
  if (!isValidIranMobile(phone)) throw new ApiError(400, 'شماره موبایل معتبر نیست.', 'INVALID_PHONE');
  if (!data.firstName || !data.lastName) throw new ApiError(400, 'نام و نام خانوادگی الزامی است.', 'INVALID_NAME');
  if (!data.password || data.password.length < 6) throw new ApiError(400, 'رمز عبور باید حداقل ۶ کاراکتر باشد.', 'INVALID_PASSWORD');

  const existing = await prisma.user.findUnique({ where: { phone } });
  if (existing?.phoneVerified) throw new ApiError(409, 'با این شماره قبلاً حساب کاربری ساخته شده است.', 'PHONE_EXISTS');

  const passwordHash = await bcrypt.hash(data.password, 10);
  const accountType = data.accountType === 'wholesale' ? 'wholesale' : 'regular';
  const userData = {
    accountType,
    firstName: data.firstName,
    lastName: data.lastName,
    phone,
    email: data.email || null,
    passwordHash,
    phoneVerified: false,
    businessName: accountType === 'wholesale' ? data.businessName || null : null,
    businessType: accountType === 'wholesale' ? data.businessType || null : null,
    city: accountType === 'wholesale' ? data.city || null : null,
    businessAddress: accountType === 'wholesale' ? data.businessAddress || null : null,
    cooperationDescription: accountType === 'wholesale' ? data.cooperationDescription || null : null,
    approvalStatus: accountType === 'wholesale' ? 'pending' : 'approved',
  };

  const user = existing
    ? await prisma.user.update({ where: { id: existing.id }, data: userData })
    : await prisma.user.create({ data: userData });

  const { devOtpCode } = await createOtp({ phone, purpose: 'register', userId: user.id });
  return { ok: true, phone, devOtpCode };
};

const assignDefaultDiscount = async (user) => {
  const code = user.accountType === 'wholesale' ? 'OMDE15' : 'ELMIRA10';
  const discount = await prisma.discountCode.findUnique({ where: { code } });
  if (!discount) return;
  await prisma.userDiscount.upsert({
    where: { userId_discountCodeId: { userId: user.id, discountCodeId: discount.id } },
    create: { userId: user.id, discountCodeId: discount.id },
    update: {},
  });
};

export const registerVerify = async ({ phone, otpCode }) => {
  const normalizedPhone = normalizeIranPhone(phone);
  await verifyOtpCode({ phone: normalizedPhone, purpose: 'register', otpCode });
  const user = await prisma.user.update({
    where: { phone: normalizedPhone },
    data: { phoneVerified: true },
  });
  await assignDefaultDiscount(user);
  return prisma.user.findUnique({
    where: { id: user.id },
    include: { userDiscounts: { include: { discountCode: true } } },
  });
};

export const login = async ({ phone, password }) => {
  const normalizedPhone = normalizeIranPhone(phone);
  const user = await prisma.user.findUnique({
    where: { phone: normalizedPhone },
    include: { userDiscounts: { include: { discountCode: true } } },
  });
  if (!user || !await bcrypt.compare(String(password || ''), user.passwordHash)) {
    throw new ApiError(401, 'شماره موبایل یا رمز عبور اشتباه است.', 'INVALID_CREDENTIALS');
  }
  if (!user.phoneVerified) throw new ApiError(403, 'شماره موبایل شما هنوز تأیید نشده است.', 'PHONE_NOT_VERIFIED');
  return user;
};

export const startPasswordReset = async (phone) => {
  const normalizedPhone = normalizeIranPhone(phone);
  const user = await prisma.user.findUnique({ where: { phone: normalizedPhone } });
  if (!user) throw new ApiError(404, 'کاربری با این شماره موبایل پیدا نشد.', 'USER_NOT_FOUND');
  const { devOtpCode } = await createOtp({ phone: normalizedPhone, purpose: 'reset_password', userId: user.id });
  return { ok: true, phone: normalizedPhone, devOtpCode };
};

export const verifyPasswordReset = async ({ phone, otpCode }) => {
  await verifyOtpCode({ phone, purpose: 'reset_password', otpCode });
  const resetToken = jwt.sign({ phone: normalizeIranPhone(phone), purpose: 'reset_password' }, env.jwtSecret, { expiresIn: '10m' });
  return { resetToken };
};

export const completePasswordReset = async ({ resetToken, newPassword }) => {
  if (!newPassword || newPassword.length < 6) throw new ApiError(400, 'رمز عبور جدید باید حداقل ۶ کاراکتر باشد.', 'INVALID_PASSWORD');
  let payload;
  try {
    payload = jwt.verify(resetToken, env.jwtSecret);
  } catch {
    throw new ApiError(400, 'نشست تغییر رمز معتبر نیست یا منقضی شده است.', 'INVALID_RESET_TOKEN');
  }
  if (payload.purpose !== 'reset_password') throw new ApiError(400, 'درخواست تغییر رمز معتبر نیست.', 'INVALID_RESET_TOKEN');
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { phone: payload.phone }, data: { passwordHash } });
  return { ok: true };
};
