import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BadgePercent, CalendarDays, LogOut, Package, Store, User, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/AuthContext';
import { ordersApi } from '@/api/ordersApi';

const accountTypeLabel = { regular: 'خریدار عادی', wholesale: 'خریدار عمده / فروشگاهی / سازمانی' };
const formatPersianDate = (date) => date ? new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date)) : '—';

export default function Account() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    let mounted = true;
    ordersApi.list()
      .then(data => { if (mounted) setOrders(data.orders || []); })
      .catch(() => { if (mounted) setOrders([]); })
      .finally(() => { if (mounted) setLoadingOrders(false); });
    return () => { mounted = false; };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen py-14 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-heading font-bold px-3 py-1 rounded-full mb-3"><User className="w-4 h-4" /> حساب کاربری</span>
            <h1 className="font-display text-4xl md:text-5xl font-bold">سلام {user.firstName} عزیز</h1>
            <p className="font-body text-muted-foreground mt-2">اینجا اطلاعات حساب، تخفیف‌ها و خریدهای قبلی شما نمایش داده می‌شود.</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="gap-2"><LogOut className="w-4 h-4" /> خروج از حساب</Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-card border border-border rounded-3xl p-6">
            <h2 className="font-display text-2xl mb-6">اطلاعات پروفایل</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Info label="نام کامل" value={`${user.firstName} ${user.lastName}`} />
              <Info label="شماره موبایل" value={user.phone} dir="ltr" />
              <Info label="نوع حساب" value={accountTypeLabel[user.accountType]} />
              <Info label="تاریخ عضویت" value={formatPersianDate(user.registeredAt)} icon={<CalendarDays className="w-4 h-4" />} />
            </div>
            {user.accountType === 'wholesale' && (
              <div className="mt-6 rounded-2xl bg-primary/5 border border-primary/20 p-5">
                <div className="flex items-center gap-2 mb-4"><Store className="w-5 h-5 text-primary" /><h3 className="font-heading font-bold">اطلاعات خریدار عمده</h3></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Info label="نام فروشگاه / سازمان" value={user.businessName || '—'} />
                  <Info label="نوع همکاری" value={user.businessType || '—'} />
                  <Info label="شهر" value={user.city || '—'} />
                  <Info label="وضعیت حساب" value={user.approvalStatus === 'pending' ? 'در حال بررسی' : 'تأیید شده'} />
                </div>
                {user.cooperationDescription && <p className="font-body text-sm text-muted-foreground mt-4 leading-relaxed">{user.cooperationDescription}</p>}
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-primary to-orange-500 text-white rounded-3xl p-6">
            <div className="flex items-center gap-2 mb-4"><BadgePercent className="w-5 h-5" /><h2 className="font-display text-2xl">تخفیف‌های شما</h2></div>
            <div className="space-y-3">
              {(user.specialDiscounts || []).map(discount => (
                <div key={discount.code} className="rounded-2xl bg-white/15 border border-white/20 p-4">
                  <p className="font-heading font-bold text-lg" dir="ltr">{discount.code}</p>
                  <p className="font-body text-sm text-white/80 mt-1">{discount.label}</p>
                </div>
              ))}
            </div>
            <Link to="/checkout" className="mt-5 inline-flex w-full justify-center rounded-full bg-white text-foreground px-5 py-3 font-heading font-bold hover:scale-[1.02] transition-transform">استفاده در خرید</Link>
          </div>
        </div>

        <div className="bg-card border border-border rounded-3xl p-6">
          <div className="flex items-center justify-between gap-4 mb-6"><div className="flex items-center gap-2"><Package className="w-5 h-5 text-primary" /><h2 className="font-display text-2xl">تاریخچه خرید</h2></div><Link to="/collection" className="text-primary font-heading text-sm hover:underline">خرید جدید</Link></div>
          {loadingOrders ? <p className="text-center py-12 text-muted-foreground">در حال دریافت سفارش‌ها...</p> : orders.length === 0 ? (
            <div className="py-16 text-center"><ShoppingBag className="w-12 h-12 text-muted-foreground mx-auto mb-4" /><p className="font-heading text-xl mb-2">هنوز سفارشی ثبت نکرده‌اید</p><p className="font-body text-muted-foreground mb-6">از فروشگاه المیرا محصول مورد علاقه‌تان را انتخاب کنید.</p><Link to="/collection" className="inline-flex rounded-full bg-primary text-primary-foreground px-6 py-3 font-heading font-bold">مشاهده محصولات</Link></div>
          ) : (
            <div className="space-y-4">
              {orders.map(order => (
                <div key={order.id} className="rounded-2xl border border-border p-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3"><div><p className="font-heading font-bold">سفارش {order.orderNumber || order.id.slice(-8)}</p><p className="font-body text-xs text-muted-foreground">{formatPersianDate(order.createdAt)}</p></div><span className="self-start rounded-full bg-secondary/20 text-secondary-foreground px-3 py-1 text-xs font-heading font-bold">در انتظار بررسی</span></div>
                  <p className="font-body text-sm text-muted-foreground mb-3">{order.items.map(item => `${item.product_name} × ${item.quantity}`).join('، ')}</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm"><Info label="جمع محصولات" value={`${order.subtotal_amount.toLocaleString('fa-IR')} تومان`} /><Info label="تخفیف" value={`${order.discount_amount.toLocaleString('fa-IR')} تومان`} /><Info label="مبلغ نهایی" value={`${order.total_amount.toLocaleString('fa-IR')} تومان`} /></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Info({ label, value, icon, dir }) {
  return <div className="rounded-2xl bg-muted/50 p-4"><p className="font-body text-xs text-muted-foreground mb-1 flex items-center gap-1">{icon}{label}</p><p className="font-heading font-bold text-sm" dir={dir}>{value || '—'}</p></div>;
}
