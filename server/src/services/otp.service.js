import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { prisma } from '../db/prisma.js';
import { ApiError } from '../middleware/errorHandler.js';
import { normalizeIranPhone } from '../utils/phone.js';

export const createOtp = async ({ phone, purpose, userId = null }) => {
  const normalizedPhone = normalizeIranPhone(phone);
  const code = env.isDevelopment ? env.otpDevCode : String(Math.floor(100000 + Math.random() * 900000));
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + env.otpTtlMinutes * 60 * 1000);

  await prisma.otpCode.updateMany({
    where: { phone: normalizedPhone, purpose, consumedAt: null },
    data: { consumedAt: new Date() },
  });

  const otp = await prisma.otpCode.create({
    data: {
      phone: normalizedPhone,
      purpose,
      userId,
      codeHash,
      maxAttempts: env.otpMaxAttempts,
      expiresAt,
    },
  });

  console.log(`[DEV OTP] purpose=${purpose} phone=${normalizedPhone} code=${code}`);
  return { otp, devOtpCode: env.isDevelopment ? code : undefined };
};

export const verifyOtpCode = async ({ phone, purpose, otpCode }) => {
  const normalizedPhone = normalizeIranPhone(phone);
  const otp = await prisma.otpCode.findFirst({
    where: { phone: normalizedPhone, purpose, consumedAt: null },
    orderBy: { createdAt: 'desc' },
  });

  if (!otp) throw new ApiError(400, 'کد تأیید معتبر نیست. لطفاً کد جدید دریافت کنید.', 'OTP_NOT_FOUND');
  if (otp.expiresAt < new Date()) throw new ApiError(400, 'کد تأیید منقضی شده است.', 'OTP_EXPIRED');
  if (otp.attempts >= otp.maxAttempts) throw new ApiError(400, 'تعداد تلاش‌ها بیش از حد مجاز است.', 'OTP_TOO_MANY_ATTEMPTS');

  const ok = await bcrypt.compare(String(otpCode), otp.codeHash);
  if (!ok) {
    await prisma.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    throw new ApiError(400, 'کد وارد شده اشتباه است.', 'OTP_INVALID');
  }

  return prisma.otpCode.update({ where: { id: otp.id }, data: { consumedAt: new Date() } });
};
