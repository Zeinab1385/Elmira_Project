import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { adminAuthApi } from '@/api/adminAuthApi';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { checkUserAuth } = useAuth();
  const [form, setForm] = useState({ phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminAuthApi.login(form);
      await checkUserAuth();
      navigate(searchParams.get('redirect') || '/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'ورود ادمین ناموفق بود.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_hsl(var(--primary)/0.18),_transparent_35%),linear-gradient(135deg,_hsl(var(--background)),_hsl(var(--muted)))] px-4 py-10" dir="rtl">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-5xl items-center justify-center">
        <Card className="w-full max-w-md rounded-3xl border-primary/10 shadow-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <CardTitle className="font-heading text-3xl">ورود ادمین</CardTitle>
            <CardDescription>ورود جداگانه مخصوص مدیران فروشگاه المیرا</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-5">
              {error && <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
              <div className="space-y-2">
                <Label>شماره موبایل</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="09120000000" dir="ltr" />
              </div>
              <div className="space-y-2">
                <Label>رمز عبور</Label>
                <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" dir="ltr" />
              </div>
              <Button disabled={loading} className="w-full rounded-2xl py-6 text-base">
                {loading ? 'در حال ورود...' : 'ورود به داشبورد'}
              </Button>
              <p className="text-center text-xs text-muted-foreground">ادمین اولیه لوکال: 09120000000 / Admin123456</p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
