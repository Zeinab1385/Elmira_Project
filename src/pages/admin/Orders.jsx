import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarClock, CheckCircle2, Eye, PackageCheck, Search, Truck, XCircle } from 'lucide-react';
import { adminOrdersApi } from '@/api/adminOrdersApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const buckets = [
  { key: 'registered', label: 'سفارش‌های ثبت شده', icon: CalendarClock },
  { key: 'sent', label: 'سفارش‌های ارسال شده', icon: Truck },
  { key: 'rejected', label: 'سفارش‌های رد شده', icon: XCircle },
];

const statusLabel = {
  pending: 'ثبت شده',
  confirmed: 'تأیید شده',
  preparing: 'در حال آماده‌سازی',
  ready: 'آماده ارسال',
  delivered: 'ارسال شده',
  cancelled: 'رد شده',
};

const statusActions = [
  { status: 'confirmed', label: 'تأیید', activeClass: 'bg-emerald-600 text-white hover:bg-emerald-700 border-emerald-600' },
  { status: 'preparing', label: 'در حال آماده‌سازی', activeClass: 'bg-amber-500 text-white hover:bg-amber-600 border-amber-500' },
  { status: 'ready', label: 'آماده ارسال', activeClass: 'bg-sky-600 text-white hover:bg-sky-700 border-sky-600' },
  { status: 'delivered', label: 'ارسال شد', icon: PackageCheck, activeClass: 'bg-primary text-primary-foreground hover:bg-primary/90 border-primary' },
  { status: 'cancelled', label: 'رد سفارش', activeClass: 'bg-destructive text-destructive-foreground hover:bg-destructive/90 border-destructive' },
];

const money = (value) => `${Number(value || 0).toLocaleString('fa-IR')} تومان`;
const dateTime = (value) => value ? new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';

function DetailRow({ label, value }) {
  return <div className="rounded-2xl border bg-muted/30 p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-medium">{value || '—'}</p></div>;
}

export default function AdminOrders() {
  const qc = useQueryClient();
  const [bucket, setBucket] = useState('registered');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);
  const [optimisticStatus, setOptimisticStatus] = useState(null);
  const { data, isLoading } = useQuery({ queryKey: ['admin-orders', bucket], queryFn: () => adminOrdersApi.list({ bucket }) });
  const counts = data?.counts || {};
  const orders = useMemo(() => (data?.orders || []).filter(order => `${order.order_number} ${order.customer_name} ${order.customer_phone}`.toLowerCase().includes(q.toLowerCase())), [data, q]);
  const currentStatus = optimisticStatus || selected?.status;
  const status = useMutation({
    mutationFn: ({ id, status }) => adminOrdersApi.updateStatus(id, { status }),
    onMutate: ({ status }) => {
      setOptimisticStatus(status);
      setSelected(prev => prev ? { ...prev, status } : prev);
    },
    onSuccess: ({ order }) => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      setSelected(order);
      setOptimisticStatus(null);
    },
    onError: () => setOptimisticStatus(null),
  });
  const handleStatusChange = (nextStatus) => {
    if (!selected || currentStatus === nextStatus) return;
    status.mutate({ id: selected.id, status: nextStatus });
  };

  return <div className="space-y-6">
    <div>
      <h2 className="font-heading text-3xl font-bold">مدیریت سفارش‌ها</h2>
      <p className="text-muted-foreground">پیگیری سفارش‌های ثبت شده، ارسال شده و رد شده همراه با جزئیات کامل مشتری و هزینه‌ها</p>
    </div>

    <div className="grid gap-3 md:grid-cols-3">
      {buckets.map(item => <button key={item.key} onClick={() => setBucket(item.key)} className={`rounded-3xl border p-5 text-right shadow-sm transition hover:-translate-y-1 hover:shadow-xl ${bucket === item.key ? 'border-primary bg-primary text-primary-foreground' : 'bg-card'}`}>
        <div className="flex items-center justify-between"><item.icon className="h-6 w-6" /><span className="text-3xl font-bold">{counts[item.key] ?? 0}</span></div>
        <p className="mt-4 font-bold">{item.label}</p>
      </button>)}
    </div>

    <Card className="rounded-3xl shadow-lg"><CardContent className="p-6">
      <div className="mb-5 flex items-center gap-3"><Search className="h-4 w-4 text-muted-foreground" /><Input value={q} onChange={e => setQ(e.target.value)} placeholder="جستجو بر اساس شماره سفارش، نام یا موبایل..." /></div>
      <Table><TableHeader><TableRow><TableHead className="text-right">شماره سفارش</TableHead><TableHead className="text-right">زمان ثبت</TableHead><TableHead className="text-right">مشتری</TableHead><TableHead className="text-right">مبلغ</TableHead><TableHead className="text-right">وضعیت</TableHead><TableHead className="text-right">جزئیات</TableHead></TableRow></TableHeader><TableBody>
        {isLoading && <TableRow><TableCell colSpan={6}>در حال بارگذاری...</TableCell></TableRow>}
        {!isLoading && orders.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">سفارشی در این بخش نیست.</TableCell></TableRow>}
        {orders.map(order => <TableRow key={order.id}><TableCell dir="ltr" className="font-bold">{order.order_number}</TableCell><TableCell>{dateTime(order.created_at)}</TableCell><TableCell><b>{order.customer_name}</b><p className="text-xs text-muted-foreground" dir="ltr">{order.customer_phone}</p></TableCell><TableCell>{money(order.total_amount)}</TableCell><TableCell><Badge variant={order.status === 'cancelled' ? 'destructive' : order.status === 'delivered' ? 'default' : 'secondary'}>{statusLabel[order.status]}</Badge></TableCell><TableCell><Button size="sm" variant="outline" onClick={() => setSelected(order)} className="gap-2"><Eye className="h-4 w-4" /> مشاهده</Button></TableCell></TableRow>)}
      </TableBody></Table>
    </CardContent></Card>

    <Dialog open={!!selected} onOpenChange={(v) => !v && (setSelected(null), setOptimisticStatus(null))}><DialogContent dir="rtl" className="max-h-[92vh] max-w-5xl overflow-auto"><DialogHeader><DialogTitle>جزئیات سفارش {selected?.order_number}</DialogTitle></DialogHeader>{selected && <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-4"><DetailRow label="زمان ثبت" value={dateTime(selected.created_at)} /><DetailRow label="وضعیت" value={statusLabel[selected.status]} /><DetailRow label="آخرین بروزرسانی" value={dateTime(selected.updated_at)} /><DetailRow label="شماره سفارش" value={selected.order_number} /></div>

      <section><h3 className="mb-3 font-heading text-xl font-bold">اطلاعات کامل کاربر</h3><div className="grid gap-3 md:grid-cols-3"><DetailRow label="نام حساب" value={selected.customer?.name} /><DetailRow label="موبایل حساب" value={selected.customer?.phone} /><DetailRow label="ایمیل" value={selected.customer?.email} /><DetailRow label="نوع حساب" value={selected.customer?.account_type === 'wholesale' ? 'عمده' : 'عادی'} /><DetailRow label="وضعیت همکاری" value={selected.customer?.approval_status} /><DetailRow label="شهر" value={selected.customer?.city} /><DetailRow label="نام کسب‌وکار" value={selected.customer?.business_name} /><DetailRow label="نوع کسب‌وکار" value={selected.customer?.business_type} /><DetailRow label="آدرس کسب‌وکار" value={selected.customer?.business_address} /></div></section>

      <section><h3 className="mb-3 font-heading text-xl font-bold">جزئیات ارسال</h3><div className="grid gap-3 md:grid-cols-2"><DetailRow label="گیرنده" value={selected.customer_name} /><DetailRow label="موبایل گیرنده" value={selected.customer_phone} /><DetailRow label="ایمیل گیرنده" value={selected.customer_email} /><DetailRow label="تاریخ ارسال/تحویل" value={selected.delivery_date ? dateTime(selected.delivery_date) : 'ثبت نشده'} /><DetailRow label="بازه زمانی" value={selected.delivery_time_slot} /><DetailRow label="آدرس ارسال" value={selected.delivery_address} /></div>{selected.status === 'delivered' && <div className="mt-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm text-primary"><Truck className="ml-2 inline h-4 w-4" />این سفارش در وضعیت ارسال شده قرار دارد. جزئیات ارسال بالا قابل پیگیری است.</div>}</section>

      <section><h3 className="mb-3 font-heading text-xl font-bold">آیتم‌های سفارش</h3><div className="overflow-hidden rounded-2xl border"><Table><TableHeader><TableRow><TableHead className="text-right">محصول</TableHead><TableHead className="text-right">تعداد</TableHead><TableHead className="text-right">قیمت واحد</TableHead><TableHead className="text-right">جمع</TableHead></TableRow></TableHeader><TableBody>{selected.items?.map(item => <TableRow key={item.id}><TableCell><div className="flex items-center gap-3"><img src={item.product?.image_url || '/placeholder.svg'} className="h-12 w-12 rounded-xl object-cover" /><span>{item.product_name}</span></div></TableCell><TableCell>{item.quantity}</TableCell><TableCell>{money(item.price)}</TableCell><TableCell>{money(item.line_total)}</TableCell></TableRow>)}</TableBody></Table></div></section>

      <section><h3 className="mb-3 font-heading text-xl font-bold">جمع هزینه‌ها</h3><div className="grid gap-3 md:grid-cols-3"><DetailRow label="جمع کل کالاها" value={money(selected.subtotal_amount)} /><DetailRow label={`تخفیف ${selected.discount_code ? `(${selected.discount_code})` : ''}`} value={money(selected.discount_amount)} /><DetailRow label="مبلغ نهایی" value={money(selected.total_amount)} /></div>{selected.notes && <div className="mt-3 rounded-2xl border bg-muted/30 p-4"><p className="text-xs text-muted-foreground">یادداشت مشتری</p><p className="mt-1">{selected.notes}</p></div>}</section>

      <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
        {statusActions.map(action => {
          const Icon = action.icon;
          const isActive = currentStatus === action.status;
          return (
            <Button
              key={action.status}
              type="button"
              variant="outline"
              disabled={status.isPending && optimisticStatus === action.status}
              onClick={() => handleStatusChange(action.status)}
              className={`gap-2 rounded-2xl transition ${isActive ? action.activeClass : 'bg-background hover:bg-muted'}`}
            >
              {Icon && <Icon className="h-4 w-4" />}
              {action.label}
              {isActive && <CheckCircle2 className="h-4 w-4" />}
            </Button>
          );
        })}
      </div>
    </div>}</DialogContent></Dialog>
  </div>;
}
