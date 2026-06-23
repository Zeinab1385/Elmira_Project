import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { UserPlus, Mail, Lock, Loader2, Store, User } from 'lucide-react';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import AuthLayout from '@/components/AuthLayout';
import { useAuth } from '@/lib/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/account';
  const { registerLocalUser, verifyOtp, resendOtp, lastOtpCode } = useAuth();

  const [form, setForm] = useState({
    accountType: 'regular',
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    businessName: '',
    businessType: 'فروشگاه',
    city: '',
    businessAddress: '',
    cooperationDescription: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('رمز عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('رمز عبور و تکرار آن یکسان نیستند.');
      return;
    }
    if (form.accountType === 'wholesale' && !form.businessName.trim()) {
      setError('برای حساب عمده، نام فروشگاه یا سازمان را وارد کنید.');
      return;
    }

    setLoading(true);
    try {
      await registerLocalUser(form);
      setShowOtp(true);
    } catch (err) {
      setError(err.message || 'ثبت‌نام انجام نشد.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setError('');
    setLoading(true);
    try {
      await verifyOtp({ phone: form.phone, otpCode });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'کد تأیید اشتباه است.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    try {
      await resendOtp(form.phone);
    } catch (err) {
      setError(err.message || 'ارسال دوباره کد انجام نشد.');
    }
  };

  if (showOtp) {
    return (
      <AuthLayout icon={Mail} title="تأیید شماره موبایل" subtitle={`کد تأیید برای ${form.phone} ارسال شد`}>
        {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
        <div className="mb-4 p-3 rounded-lg bg-secondary/20 text-secondary-foreground text-sm text-center">
          کد نمونه پیامک در نسخه دمو: <strong dir="ltr">{lastOtpCode || '123456'}</strong>
        </div>
        <div className="flex justify-center mb-6" dir="ltr">
          <InputOTP maxLength={6} value={otpCode} onChange={setOtpCode} autoFocus autoComplete="one-time-code">
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>
        <Button className="w-full h-12 font-medium" onClick={handleVerify} disabled={loading || otpCode.length < 6}>
          {loading ? <><Loader2 className="w-4 h-4 ml-2 animate-spin" />در حال تأیید...</> : 'تأیید و ورود'}
        </Button>
        <p className="text-center text-sm text-muted-foreground mt-4">
          کد را دریافت نکردید؟{' '}
          <button onClick={handleResend} className="text-primary font-medium hover:underline">ارسال دوباره</button>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={UserPlus}
      title="ساخت حساب کاربری"
      subtitle="برای خرید، ابتدا نوع حساب و اطلاعات خود را وارد کنید"
      footer={<><span>قبلاً حساب دارید؟ </span><Link to={`/login?redirect=${encodeURIComponent(redirectTo)}`} className="text-primary font-medium hover:underline">ورود</Link></>}
    >
      {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => update('accountType', 'regular')} className={`p-4 rounded-xl border text-right transition-all ${form.accountType === 'regular' ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50'}`}>
            <User className="w-5 h-5 mb-2" />
            <p className="font-heading font-bold text-sm">خریدار عادی</p>
            <p className="text-xs text-muted-foreground mt-1">خرید روزانه و شخصی</p>
          </button>
          <button type="button" onClick={() => update('accountType', 'wholesale')} className={`p-4 rounded-xl border text-right transition-all ${form.accountType === 'wholesale' ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50'}`}>
            <Store className="w-5 h-5 mb-2" />
            <p className="font-heading font-bold text-sm">عمده / فروشگاهی</p>
            <p className="text-xs text-muted-foreground mt-1">فروشگاه، پخش، سازمان</p>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-2"><Label>نام</Label><Input value={form.firstName} onChange={e => update('firstName', e.target.value)} required /></div>
          <div className="space-y-2"><Label>نام خانوادگی</Label><Input value={form.lastName} onChange={e => update('lastName', e.target.value)} required /></div>
        </div>
        <div className="space-y-2"><Label>شماره موبایل</Label><Input dir="ltr" placeholder="09123456789" value={form.phone} onChange={e => update('phone', e.target.value)} required /></div>
        <div className="space-y-2"><Label>ایمیل اختیاری</Label><Input dir="ltr" type="email" value={form.email} onChange={e => update('email', e.target.value)} /></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-2"><Label>رمز عبور</Label><Input type="password" value={form.password} onChange={e => update('password', e.target.value)} required /></div>
          <div className="space-y-2"><Label>تکرار رمز عبور</Label><Input type="password" value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} required /></div>
        </div>

        {form.accountType === 'wholesale' && (
          <div className="space-y-3 rounded-2xl border border-border p-4 bg-muted/40">
            <div className="space-y-2"><Label>نام فروشگاه / سازمان</Label><Input value={form.businessName} onChange={e => update('businessName', e.target.value)} /></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-2"><Label>نوع همکاری</Label><Input value={form.businessType} onChange={e => update('businessType', e.target.value)} placeholder="فروشگاه، پخش، سازمان" /></div>
              <div className="space-y-2"><Label>شهر</Label><Input value={form.city} onChange={e => update('city', e.target.value)} /></div>
            </div>
            <div className="space-y-2"><Label>آدرس یا محدوده فعالیت</Label><Input value={form.businessAddress} onChange={e => update('businessAddress', e.target.value)} /></div>
            <div className="space-y-2"><Label>توضیحات همکاری</Label><Textarea value={form.cooperationDescription} onChange={e => update('cooperationDescription', e.target.value)} rows={3} placeholder="مثلاً حجم خرید، نوع فروشگاه یا توضیح کوتاه" /></div>
          </div>
        )}

        <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
          {loading ? <><Loader2 className="w-4 h-4 ml-2 animate-spin" />در حال ارسال کد...</> : 'ارسال کد تأیید'}
        </Button>
      </form>
    </AuthLayout>
  );
}
