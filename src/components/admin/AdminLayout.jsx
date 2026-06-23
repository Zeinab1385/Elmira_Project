import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, Percent, MessageSquareText, UsersRound, LogOut, Store, ShoppingBag } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/admin', label: 'داشبورد', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'محصولات', icon: Package },
  { to: '/admin/orders', label: 'سفارش‌ها', icon: ShoppingBag },
  { to: '/admin/discounts', label: 'کدهای تخفیف', icon: Percent },
  { to: '/admin/reviews', label: 'نظرات مشتریان', icon: MessageSquareText },
  { to: '/admin/admins', label: 'ادمین‌ها', icon: UsersRound, superOnly: true },
];

export default function AdminLayout() {
  const { user, isSuperAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-muted/30 text-foreground" dir="rtl">
      <aside className="fixed right-0 top-0 z-40 hidden h-screen w-72 border-l bg-background/95 p-5 shadow-xl backdrop-blur lg:block">
        <div className="mb-8 flex items-center gap-3 rounded-2xl bg-primary/10 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <p className="font-heading text-lg font-bold">پنل المیرا</p>
            <p className="text-xs text-muted-foreground">مدیریت فروشگاه</p>
          </div>
        </div>

        <nav className="space-y-2">
          {navItems.filter(item => !item.superOnly || isSuperAdmin).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => cn(
                'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition',
                isActive ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="lg:pr-72">
        <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
          <div className="flex min-h-20 flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div>
              <p className="text-sm text-muted-foreground">خوش آمدید</p>
              <h1 className="font-heading text-2xl font-bold">داشبورد مدیریت فروشگاه</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={isSuperAdmin ? 'default' : 'secondary'}>{isSuperAdmin ? 'Super Admin' : 'Admin'}</Badge>
              <div className="rounded-2xl border bg-card px-4 py-2 text-sm">
                {user?.firstName} {user?.lastName}
              </div>
              <Button variant="outline" onClick={handleLogout} className="gap-2">
                <LogOut className="h-4 w-4" />
                خروج
              </Button>
            </div>
          </div>
          <div className="flex gap-2 overflow-auto px-4 pb-4 lg:hidden">
            {navItems.filter(item => !item.superOnly || isSuperAdmin).map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => cn('whitespace-nowrap rounded-full border px-4 py-2 text-sm', isActive ? 'bg-primary text-primary-foreground' : 'bg-background')}>
                {item.label}
              </NavLink>
            ))}
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
