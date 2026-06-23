import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/lib/AuthContext';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { discountsApi } from '@/api/discountsApi';
import { ordersApi } from '@/api/ordersApi';

const TIME_SLOTS = ['۹ تا ۱۱', '۱۱ تا ۱۳', '۱۳ تا ۱۵', '۱۵ تا ۱۷', '۱۷ تا ۱۹'];

export default function Checkout() {
  const { items, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [error, setError] = useState('');
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(null);
  const [discountError, setDiscountError] = useState('');
  const [form, setForm] = useState({
    customer_name: user ? `${user.firstName} ${user.lastName}` : '',
    customer_email: user?.email || '',
    customer_phone: user?.phone || '',
    delivery_address: '',
    delivery_date: '',
    notes: '',
  });

  const discountAmount = appliedDiscount?.discountAmount || 0;
  const finalAmount = Math.max(0, totalAmount - discountAmount);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleApplyDiscount = async () => {
    setDiscountError('');
    try {
      const result = await discountsApi.validate({ code: discountCode, subtotal: totalAmount });
      setAppliedDiscount({ ...result.discount, discountAmount: result.discountAmount });
    } catch (err) {
      setAppliedDiscount(null);
      setDiscountError(err.message || 'کد تخفیف معتبر نیست یا برای حساب شما فعال نشده است.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      await ordersApi.create({
        ...form,
        delivery_time_slot: selectedSlot,
        discount_code: appliedDiscount?.code || '',
        items: items.map(({ product, quantity }) => ({
          product_id: product.id,
          quantity,
        })),
      });
      setIsSuccess(true);
      clearCart();
    } catch (err) {
      setError(err.message || 'ثبت سفارش انجام نشد.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-32 pb-24 px-6">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center mx-auto mb-6">
            <Check className="w-7 h-7 text-secondary" />
          </div>
          <h1 className="font-display text-4xl mb-4">سفارش ثبت شد</h1>
          <p className="font-body text-muted-foreground leading-relaxed mb-8">سفارش شما ثبت شد و در بخش حساب کاربری قابل مشاهده است.</p>
          <div className="flex justify-center gap-3">
            <Link to="/account" className="inline-flex rounded-full bg-primary text-primary-foreground px-5 py-3 font-heading font-bold">حساب کاربری</Link>
            <Link to="/" className="inline-flex rounded-full border border-border px-5 py-3 font-heading font-bold">خانه</Link>
          </div>
        </motion.div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-32 pb-24 px-6">
        <div className="text-center">
          <h1 className="font-display text-3xl mb-4">سبد خرید شما خالی است</h1>
          <Link to="/collection" className="font-body text-sm text-primary hover:underline tracking-widest uppercase">مشاهده محصولات</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 min-h-screen">
      <div className="max-w-5xl mx-auto px-6">
        <Link to="/collection" className="inline-flex items-center gap-2 font-body text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors mb-12">
          <ArrowLeft className="w-4 h-4 rotate-180" /> ادامه خرید
        </Link>

        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="font-display text-4xl md:text-5xl font-light mb-16">تکمیل سفارش</motion.h1>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-16">
            <motion.div className="md:col-span-7 space-y-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <div>
                <h2 className="font-body text-xs tracking-[0.3em] uppercase text-muted-foreground mb-6">اطلاعات تماس</h2>
                <div className="space-y-4">
                  <Input placeholder="نام و نام خانوادگی" value={form.customer_name} onChange={e => handleChange('customer_name', e.target.value)} required className="h-12 bg-transparent border-border font-body text-sm rounded-sm focus:ring-primary" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input type="email" placeholder="ایمیل" value={form.customer_email} onChange={e => handleChange('customer_email', e.target.value)} className="h-12 bg-transparent border-border font-body text-sm rounded-sm" />
                    <Input type="tel" placeholder="شماره تماس" value={form.customer_phone} onChange={e => handleChange('customer_phone', e.target.value)} required className="h-12 bg-transparent border-border font-body text-sm rounded-sm" />
                  </div>
                </div>
              </div>

              <div>
                <h2 className="font-body text-xs tracking-[0.3em] uppercase text-muted-foreground mb-6">اطلاعات ارسال</h2>
                <div className="space-y-4">
                  <Input placeholder="آدرس تحویل" value={form.delivery_address} onChange={e => handleChange('delivery_address', e.target.value)} required className="h-12 bg-transparent border-border font-body text-sm rounded-sm" />
                  <Input type="date" value={form.delivery_date} onChange={e => handleChange('delivery_date', e.target.value)} className="h-12 bg-transparent border-border font-body text-sm rounded-sm" />
                  <div>
                    <p className="font-body text-xs text-muted-foreground mb-3">بازه زمانی پیشنهادی</p>
                    <div className="flex flex-wrap gap-2">
                      {TIME_SLOTS.map(slot => (
                        <button key={slot} type="button" onClick={() => setSelectedSlot(slot)} className={`font-body text-xs px-4 py-2.5 rounded-full border transition-all duration-300 ${selectedSlot === slot ? 'bg-foreground text-background border-foreground' : 'border-border text-muted-foreground hover:border-foreground'}`}>{slot}</button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="font-body text-xs tracking-[0.3em] uppercase text-muted-foreground mb-6">توضیحات سفارش</h2>
                <Textarea placeholder="اگر توضیحی درباره سفارش یا نحوه تحویل دارید بنویسید..." value={form.notes} onChange={e => handleChange('notes', e.target.value)} rows={4} className="bg-transparent border-border font-body text-sm rounded-sm resize-none" />
              </div>

              {error && <div className="p-4 rounded-xl bg-destructive/10 text-destructive text-sm font-body">{error}</div>}
            </motion.div>

            <motion.div className="md:col-span-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <div className="bg-muted/50 rounded-sm p-8 md:sticky md:top-28">
                <h2 className="font-body text-xs tracking-[0.3em] uppercase text-muted-foreground mb-8">خلاصه سفارش</h2>
                <div className="space-y-4 mb-8">
                  {items.map(({ product, quantity }) => (
                    <div key={product.id} className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-sm overflow-hidden bg-muted flex-shrink-0"><img src={product.image_url} alt={product.name} className="w-full h-full object-cover" /></div>
                      <div className="flex-1 min-w-0"><p className="font-display text-sm truncate">{product.name}</p><p className="font-body text-xs text-muted-foreground">تعداد: {quantity.toLocaleString('fa-IR')}</p></div>
                      <p className="font-body text-sm">{(product.price * quantity).toLocaleString('fa-IR')}</p>
                    </div>
                  ))}
                </div>

                <div className="mb-6 rounded-2xl bg-background border border-border p-4">
                  <p className="font-heading font-bold text-sm mb-3">کد تخفیف</p>
                  <div className="flex gap-2">
                    <Input dir="ltr" placeholder={user?.accountType === 'wholesale' ? 'OMDE15' : 'ELMIRA10'} value={discountCode} onChange={e => setDiscountCode(e.target.value)} className="h-11" />
                    <button type="button" onClick={handleApplyDiscount} className="shrink-0 px-4 rounded-xl bg-primary text-primary-foreground font-heading text-sm">اعمال</button>
                  </div>
                  {appliedDiscount && <p className="text-xs text-green-600 mt-2">{appliedDiscount.label} اعمال شد.</p>}
                  {discountError && <p className="text-xs text-destructive mt-2">{discountError}</p>}
                </div>

                <div className="border-t border-border/40 pt-6 space-y-3">
                  <div className="flex justify-between"><span className="font-body text-sm text-muted-foreground">جمع محصولات</span><span className="font-body text-sm">{totalAmount.toLocaleString('fa-IR')} تومان</span></div>
                  {appliedDiscount && <div className="flex justify-between text-green-600"><span className="font-body text-sm">تخفیف ({appliedDiscount.code})</span><span className="font-body text-sm">- {discountAmount.toLocaleString('fa-IR')} تومان</span></div>}
                  <div className="flex justify-between"><span className="font-body text-sm text-muted-foreground">ارسال</span><span className="font-body text-sm italic text-muted-foreground">بعد از هماهنگی</span></div>
                  <div className="flex justify-between pt-3 border-t border-border/40"><span className="font-body text-sm tracking-widest uppercase">مبلغ نهایی</span><span className="font-display text-xl">{finalAmount.toLocaleString('fa-IR')} تومان</span></div>
                </div>
                <button type="submit" disabled={isSubmitting} className="w-full mt-8 py-4 bg-primary text-primary-foreground font-body text-sm tracking-widest uppercase rounded-sm hover:opacity-90 transition-opacity disabled:opacity-50">
                  {isSubmitting ? 'در حال ثبت سفارش...' : 'ثبت سفارش'}
                </button>
              </div>
            </motion.div>
          </div>
        </form>
      </div>
    </div>
  );
}
