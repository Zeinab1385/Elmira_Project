import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Package, Percent, MessageSquareText, UsersRound, Sparkles, ShoppingBag } from 'lucide-react';
import { adminOrdersApi } from '@/api/adminOrdersApi';
import { adminProductsApi } from '@/api/adminProductsApi';
import { adminDiscountsApi } from '@/api/adminDiscountsApi';
import { adminReviewsApi } from '@/api/adminReviewsApi';
import { adminUsersApi } from '@/api/adminUsersApi';
import { useAuth } from '@/lib/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const StatCard = ({ title, value, description, icon: Icon, to }) => {
  const content = (
    <Card className="group h-full overflow-hidden rounded-3xl border-0 shadow-xl transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/10">
      <CardContent className="relative p-6">
        <div className="absolute -left-8 -top-8 h-28 w-28 rounded-full bg-primary/10 transition group-hover:scale-125" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="mt-2 text-4xl font-bold">{value}</p>
            <p className="mt-2 text-xs text-muted-foreground">{description}</p>
          </div>
          <div className="rounded-2xl bg-primary/10 p-3 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground"><Icon className="h-6 w-6" /></div>
        </div>
      </CardContent>
    </Card>
  );

  return to ? <Link to={to} className="block h-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-3xl">{content}</Link> : content;
};

export default function AdminDashboard() {
  const { isSuperAdmin } = useAuth();
  const orders = useQuery({ queryKey: ['admin-orders', 'registered'], queryFn: () => adminOrdersApi.list({ bucket: 'registered' }) });
  const products = useQuery({ queryKey: ['admin-products'], queryFn: () => adminProductsApi.list() });
  const discounts = useQuery({ queryKey: ['admin-discounts'], queryFn: () => adminDiscountsApi.list() });
  const reviews = useQuery({ queryKey: ['admin-reviews'], queryFn: () => adminReviewsApi.list() });
  const admins = useQuery({ queryKey: ['admin-users'], queryFn: () => adminUsersApi.list(), enabled: isSuperAdmin });

  const orderCounts = orders.data?.counts || {};
  const productList = products.data?.products || [];
  const discountList = discounts.data?.discounts || [];
  const reviewList = reviews.data?.reviews || [];
  const adminList = admins.data?.admins || [];

  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] bg-gradient-to-l from-primary to-primary/70 p-8 text-primary-foreground shadow-2xl shadow-primary/20">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm opacity-90"><Sparkles className="h-4 w-4" /> مرکز فرمان فروشگاه</p>
            <h2 className="font-heading text-3xl font-bold">همه چیز آماده مدیریت حرفه‌ای فروشگاه است</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 opacity-90">محصولات، کدهای تخفیف، پاسخ به مشتریان و دسترسی ادمین‌ها را از همین پنل کنترل کن.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard to="/admin/orders" title="سفارش‌ها" value={orderCounts.all ?? 0} description={`${orderCounts.registered ?? 0} سفارش ثبت‌شده`} icon={ShoppingBag} />
        <StatCard to="/admin/products" title="محصولات" value={productList.length} description={`${productList.filter(p => p.is_available).length} محصول فعال`} icon={Package} />
        <StatCard to="/admin/discounts" title="کدهای تخفیف" value={discountList.length} description={`${discountList.filter(d => d.active).length} کد فعال`} icon={Percent} />
        <StatCard to="/admin/reviews" title="نظرات" value={reviewList.length} description={`${reviewList.filter(r => r.status === 'pending').length} نظر در انتظار بررسی`} icon={MessageSquareText} />
        <StatCard to={isSuperAdmin ? '/admin/admins' : undefined} title="ادمین‌ها" value={isSuperAdmin ? adminList.length : '—'} description={isSuperAdmin ? 'مدیریت توسط سوپر ادمین' : 'فقط برای سوپر ادمین'} icon={UsersRound} />
      </div>

      <Card className="rounded-3xl shadow-lg">
        <CardHeader>
          <CardTitle>اولویت‌های امروز</CardTitle>
          <CardDescription>چند اقدام پیشنهادی برای مدیریت بهتر فروشگاه</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          <Link to="/admin/reviews" className="rounded-2xl border bg-muted/40 p-4 transition hover:border-primary hover:bg-primary/5">نظرات بدون پاسخ: <b>{reviewList.filter(r => !r.replies?.length).length}</b></Link>
          <Link to="/admin/products" className="rounded-2xl border bg-muted/40 p-4 transition hover:border-primary hover:bg-primary/5">محصولات غیرفعال: <b>{productList.filter(p => !p.is_available).length}</b></Link>
          <Link to="/admin/discounts" className="rounded-2xl border bg-muted/40 p-4 transition hover:border-primary hover:bg-primary/5">تخفیف‌های خاموش: <b>{discountList.filter(d => !d.active).length}</b></Link>
        </CardContent>
      </Card>
    </div>
  );
}
