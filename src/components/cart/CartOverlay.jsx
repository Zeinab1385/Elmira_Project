import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { Link } from 'react-router-dom';

export default function CartOverlay() {
  const { items, isCartOpen, setIsCartOpen, updateQuantity, removeItem, totalAmount } = useCart();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 bg-foreground/20 backdrop-blur-xl z-[60]"
            onClick={() => setIsCartOpen(false)}
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-background z-[70] flex flex-col"
          >
            <div className="flex items-center justify-between px-8 py-6 border-b border-border/50">
              <h2 className="font-display text-2xl">سبد خرید شما</h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:text-primary transition-colors" aria-label="بستن سبد خرید">
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-8 py-6">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <p className="font-display text-xl text-muted-foreground mb-2">سبد خرید شما خالی است</p>
                  <p className="font-body text-sm text-muted-foreground">از بین کیک‌ها و بیسکوییت‌های المیرا انتخاب کنید.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {items.map(({ product, quantity }) => (
                    <div key={product.id} className="flex gap-4 group">
                      <div className="w-20 h-20 rounded-sm overflow-hidden flex-shrink-0 bg-muted">
                        <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-heading text-lg leading-tight">{product.name}</h3>
                        <p className="font-body text-sm text-muted-foreground mt-1">
                          {product.price.toLocaleString('fa-IR')} تومان
                        </p>
                        <div className="flex items-center gap-3 mt-3">
                          <button onClick={() => updateQuantity(product.id, quantity - 1)} className="w-7 h-7 border border-border rounded-full flex items-center justify-center hover:border-primary transition-colors" aria-label="کم کردن تعداد">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-body text-sm w-6 text-center">{quantity.toLocaleString('fa-IR')}</span>
                          <button onClick={() => updateQuantity(product.id, quantity + 1)} className="w-7 h-7 border border-border rounded-full flex items-center justify-center hover:border-primary transition-colors" aria-label="زیاد کردن تعداد">
                            <Plus className="w-3 h-3" />
                          </button>
                          <button onClick={() => removeItem(product.id)} className="mr-auto font-body text-xs text-muted-foreground hover:text-destructive transition-colors tracking-wider uppercase">
                            حذف
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-border/50 px-8 py-6 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-body text-sm tracking-widest uppercase text-muted-foreground">جمع کل</span>
                  <span className="font-display text-2xl">{totalAmount.toLocaleString('fa-IR')} تومان</span>
                </div>
                <Link
                  to="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="flex items-center justify-center gap-3 w-full py-4 bg-primary text-primary-foreground font-body text-sm tracking-widest uppercase hover:opacity-90 transition-opacity duration-300 rounded-sm"
                >
                  ادامه ثبت سفارش
                  <ArrowRight className="w-4 h-4 rotate-180" />
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
