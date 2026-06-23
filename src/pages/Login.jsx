import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LogIn, Phone, Lock, Loader2 } from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';
import { useAuth } from '@/lib/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/account';
  const { checkPhone, loginLocalUser } = useAuth();
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCheckPhone = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const result = await checkPhone(phone);
      if (result.next === 'password') {
        setPhone(result.phone);
        setStep('password');
        setMessage('شماره شما پیدا شد. رمز عبور را وارد کنید.');
      } else if (result.next === 'verify_otp') {
        setMessage('این شماره ثبت شده اما هنوز تأیید نشده است. لطفاً دوباره ثبت‌نام را کامل کنید.');
      } else {
        setMessage('با این شماره حسابی وجود ندارد. می‌توانید ثبت‌نام کنید.');
        setStep('register');
      }
    } catch (err) {
      setError(err.message || 'بررسی شماره انجام نشد.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginLocalUser({ phone, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'ورود انجام نشد.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      icon={LogIn}
      title="ورود به حساب کاربری"
      subtitle="ابتدا شماره موبایل خود را وارد کنید"
      footer={<><span>حساب ندارید؟ </span><Link to={`/register?redirect=${encodeURIComponent(redirectTo)}`} className="text-primary font-medium hover:underline">ثبت‌نام کنید</Link></>}
    >
      {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
      {message && <div className="mb-4 p-3 rounded-lg bg-primary/10 text-primary text-sm">{message}</div>}

      {step === 'phone' && (
        <form onSubmit={handleCheckPhone} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="phone">شماره موبایل</Label>
            <div className="relative">
              <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
              <Input id="phone" dir="ltr" type="tel" autoComplete="tel" autoFocus placeholder="09123456789" value={phone} onChange={(e) => setPhone(e.target.value)} className="pr-10 h-12" required />
            </div>
          </div>
          <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
            {loading ? <><Loader2 className="w-4 h-4 ml-2 animate-spin" />در حال بررسی...</> : 'ادامه'}
          </Button>
        </form>
      )}

      {step === 'password' && (
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label>شماره موبایل</Label>
            <Input dir="ltr" value={phone} disabled className="h-12" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">رمز عبور</Label>
              <Link to="/forgot-password" className="text-xs text-primary hover:underline">فراموشی رمز؟</Link>
            </div>
            <div className="relative">
              <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
              <Input id="password" type="password" autoComplete="current-password" placeholder="رمز عبور" value={password} onChange={(e) => setPassword(e.target.value)} className="pr-10 h-12" required />
            </div>
          </div>
          <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
            {loading ? <><Loader2 className="w-4 h-4 ml-2 animate-spin" />در حال ورود...</> : 'ورود'}
          </Button>
          <button type="button" onClick={() => setStep('phone')} className="w-full text-sm text-muted-foreground hover:text-primary">تغییر شماره موبایل</button>
        </form>
      )}

      {step === 'register' && (
        <div className="space-y-4">
          <Link to={`/register?redirect=${encodeURIComponent(redirectTo)}`} className="flex items-center justify-center w-full h-12 rounded-xl bg-primary text-primary-foreground font-heading font-bold">
            ساخت حساب جدید
          </Link>
          <button type="button" onClick={() => setStep('phone')} className="w-full text-sm text-muted-foreground hover:text-primary">شماره دیگری وارد می‌کنم</button>
        </div>
      )}
    </AuthLayout>
  );
}
