import React, { useEffect, useState } from 'react';
import { sampleProducts } from '@/data/sampleProducts';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Minus, ShoppingBag, Star, Heart, Share2, Shield, Truck, RotateCcw } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import ProductCard from '@/components/product/ProductCard';

const GUARANTEES = [
  { icon: Truck, label: 'مناسب عرضه فروشگاهی' },
  { icon: Shield, label: 'بسته‌بندی بهداشتی' },
  { icon: RotateCcw, label: 'کیفیت پایدار تولید' },
];

const categoryLabels = {
  cakes: 'کیک',
  biscuits: 'بیسکوییت',
  sweets: 'محصولات شیرینی',
};

export default function ProductDetail() {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [liked, setLiked] = useState(false);
  const { addItem } = useCart();

  const products = sampleProducts;
  const product = products.find(p => p.id === id);
  const related = products.filter(p => p.id !== id && p.category === product?.category).slice(0, 4);
  const inStock = product?.is_available !== false && Number(product?.stock_quantity ?? 0) > 0;

  useEffect(() => {
    if (product) setQuantity(Math.max(1, Number(product.min_order_quantity ?? 1)));
  }, [product?.id]);

  const handleAddToCart = () => {
    if (!product || !inStock) return;
    addItem(product, quantity);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleShare = async () => {
    const url = window.location.href;
    const shareData = { title: product?.name || 'محصول المیرا', text: product?.short_description || product?.name || '', url };
    try {
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(url);
        alert('لینک محصول کپی شد.');
      }
    } catch {
      // user cancelled native share
    }
  };

  if (!product && products.length > 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-heading text-xl text-muted-foreground">محصول مورد نظر پیدا نشد</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      <div className="border-b border-border px-4 md:px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <Link to="/collection" className="inline-flex items-center gap-2 font-body text-sm text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="w-4 h-4 rotate-180" />
            بازگشت به محصولات
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <div className="aspect-square rounded-3xl overflow-hidden bg-muted lg:sticky lg:top-8 relative">
              <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
              {product.is_featured && (
                <div className="absolute top-4 right-4 bg-secondary text-secondary-foreground px-3 py-1.5 rounded-full text-xs font-heading font-bold">
                  🏆 پرفروش
                </div>
              )}
              <button onClick={() => setLiked(l => !l)} className="absolute top-4 left-4 w-10 h-10 bg-background/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform">
                <Heart className={`w-5 h-5 ${liked ? 'fill-accent text-accent' : 'text-muted-foreground'}`} />
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="flex flex-col gap-6"
          >
            <span className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs font-heading font-bold px-3 py-1 rounded-full self-start capitalize">
              {categoryLabels[product.category] || product.category}
            </span>

            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold leading-tight mb-3">{product.name}</h1>
              <div className="flex items-center gap-4 flex-wrap">
                <span className="font-heading text-3xl font-bold text-primary">{product.price?.toLocaleString('fa-IR')} تومان</span>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-secondary text-secondary" />)}
                  <span className="font-body text-sm text-muted-foreground mr-1">محبوب مشتریان</span>
                </div>
              </div>
            </div>

            {product.description && <p className="font-body text-base text-muted-foreground leading-relaxed">{product.description}</p>}

            <div className={`rounded-2xl border px-4 py-3 text-sm font-bold ${inStock ? 'border-green-200 bg-green-50 text-green-700' : 'border-destructive/20 bg-destructive/10 text-destructive'}`}>
              {inStock ? `موجود در انبار: ${Number(product.stock_quantity ?? 0).toLocaleString('fa-IR')} عدد` : 'این محصول فعلاً ناموجود است'}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="bg-muted rounded-2xl px-4 py-3">
                <p className="font-body text-xs text-muted-foreground mb-1">حداقل تعداد سفارش</p>
                <p className="font-heading font-bold text-sm">{Number(product.min_order_quantity ?? 1).toLocaleString('fa-IR')} عدد</p>
              </div>
              {product.units_per_box && (
                <div className="bg-muted rounded-2xl px-4 py-3">
                  <p className="font-body text-xs text-muted-foreground mb-1">تعداد در کارتون / بسته</p>
                  <p className="font-heading font-bold text-sm">{product.units_per_box}</p>
                </div>
              )}
              {product.weight_label && (
                <div className="bg-muted rounded-2xl px-4 py-3">
                  <p className="font-body text-xs text-muted-foreground mb-1">وزن محصول</p>
                  <p className="font-heading font-bold text-sm">{product.weight_label}</p>
                </div>
              )}
            </div>

            {product.ingredients && product.ingredients.length > 0 && (
              <div>
                <p className="font-heading font-bold text-sm mb-2">ترکیبات اصلی</p>
                <div className="flex flex-wrap gap-2">
                  {product.ingredients.map((ing, i) => (
                    <span key={i} className="font-body text-xs px-3 py-1.5 bg-muted rounded-full text-muted-foreground">{ing}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <div className="flex items-center bg-muted rounded-full p-1">
                <button onClick={() => setQuantity(q => Math.max(Number(product.min_order_quantity ?? 1), q - 1))} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-background transition-colors">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-heading font-bold text-sm">{quantity.toLocaleString('fa-IR')}</span>
                <button onClick={() => setQuantity(q => Math.min(Number(product.stock_quantity ?? 99), q + 1))} disabled={!inStock} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-background transition-colors disabled:opacity-40">
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={!inStock}
                className={`flex-1 py-3.5 rounded-full font-heading font-bold text-sm flex items-center justify-center gap-2 transition-all duration-400 shadow-lg ${
                  !inStock ? 'bg-muted text-muted-foreground cursor-not-allowed shadow-none' : addedToCart ? 'bg-green-500 text-white shadow-green-500/25' : 'bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-[1.02] shadow-primary/25'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                {!inStock ? 'ناموجود' : addedToCart ? '✓ به سبد اضافه شد' : 'افزودن به سبد خرید'}
              </button>

              <button onClick={handleShare} className="w-12 h-12 border-2 border-border rounded-full flex items-center justify-center hover:border-primary hover:text-primary transition-colors" aria-label="اشتراک‌گذاری محصول">
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            <div className="border-t border-border pt-4 grid grid-cols-3 gap-3">
              {GUARANTEES.map(({ icon: GuaranteeIcon, label }) => (
                <div key={label} className="flex flex-col items-center text-center gap-1.5">
                  <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center">
                    <GuaranteeIcon className="w-4 h-4 text-primary" />
                  </div>
                  <p className="font-body text-xs text-muted-foreground leading-tight">{label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {related.length > 0 && (
          <div className="mt-20">
            <h2 className="font-display text-2xl font-bold mb-6">محصولات مشابه</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {related.map((p, i) => (
                <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
