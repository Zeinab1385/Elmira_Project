import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, Loader2, AlertTriangle } from 'lucide-react';
import AuthLayout from '@/components/AuthLayout';
import { authApi } from '@/api/authApi';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get('token');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('رمز عبور و تکرار آن یکسان نیستند.');
      return;
    }
    setLoading(true);
    try {
      await authApi.passwordResetComplete({ resetToken, newPassword });
      navigate('/login');
    } catch (err) {
      setError(err.message || 'تغییر رمز انجام نشد.');
    } finally {
      setLoading(false);
    }
  };

  if (!resetToken) {
    return (
      <AuthLayout icon={AlertTriangle} title="لینک تغییر رمز نامعتبر است" subtitle="برای تغییر رمز، دوباره درخواست کد بدهید" footer={<Link to="/forgot-password" className="text-primary font-medium hover:underline">درخواست کد جدید</Link>}>
        <p className="text-sm text-foreground text-center">نشست تغییر رمز کامل نیست یا منقضی شده است.</p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={Lock} title="رمز عبور جدید" subtitle="رمز جدید حساب خود را وارد کنید">
      {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="password">رمز جدید</Label>
          <Input id="password" type="password" autoComplete="new-password" autoFocus value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="h-12" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">تکرار رمز جدید</Label>
          <Input id="confirm" type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="h-12" required />
        </div>
        <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>{loading ? <><Loader2 className="w-4 h-4 ml-2 animate-spin" />در حال ذخیره...</> : 'ذخیره رمز جدید'}</Button>
      </form>
    </AuthLayout>
  );
}
