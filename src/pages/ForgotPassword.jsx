import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Mail, ArrowLeft, Loader2 } from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';
import { authApi } from '@/api/authApi';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [devCode, setDevCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const startReset = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await authApi.passwordResetStart(phone);
      setPhone(result.phone);
      setDevCode(result.devOtpCode || '');
      setStep('otp');
    } catch (err) {
      setError(err.message || 'ارسال کد انجام نشد.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await authApi.passwordResetVerify({ phone, otpCode });
      navigate(`/reset-password?token=${encodeURIComponent(result.resetToken)}`);
    } catch (err) {
      setError(err.message || 'کد تأیید اشتباه است.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout icon={Mail} title="فراموشی رمز عبور" subtitle="برای تغییر رمز، شماره موبایل خود را تأیید کنید" footer={<Link to="/login" className="text-primary font-medium hover:underline"><ArrowLeft className="w-3 h-3 inline ml-1 rotate-180" />بازگشت به ورود</Link>}>
      {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}

      {step === 'phone' ? (
        <form onSubmit={startReset} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="phone">شماره موبایل</Label>
            <Input id="phone" dir="ltr" type="tel" autoFocus placeholder="09123456789" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-12" required />
          </div>
          <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>{loading ? <><Loader2 className="w-4 h-4 ml-2 animate-spin" />در حال ارسال...</> : 'ارسال کد تأیید'}</Button>
        </form>
      ) : (
        <div className="space-y-4">
          {devCode && <div className="p-3 rounded-lg bg-secondary/20 text-secondary-foreground text-sm text-center">کد توسعه محلی: <strong dir="ltr">{devCode}</strong></div>}
          <div className="flex justify-center" dir="ltr">
            <InputOTP maxLength={6} value={otpCode} onChange={setOtpCode} autoFocus>
              <InputOTPGroup>{[0, 1, 2, 3, 4, 5].map(i => <InputOTPSlot key={i} index={i} />)}</InputOTPGroup>
            </InputOTP>
          </div>
          <Button className="w-full h-12 font-medium" onClick={verifyOtp} disabled={loading || otpCode.length < 6}>{loading ? 'در حال بررسی...' : 'تأیید کد'}</Button>
        </div>
      )}
    </AuthLayout>
  );
}
