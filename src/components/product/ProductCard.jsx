import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Star, Heart, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '@/context/CartContext';

export default function ProductCard({ product, variant = 'standard', showBadge = null }) {
  const { addItem } = useCart();
  const [liked, setLiked] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    addItem(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const handleLike = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setLiked(l => !l);
  };

  const inStock = product.is_available !== false && Number(product.stock_quantity ?? 0) > 0;
  const badge = showBadge || (product.is_featured ? 'bestseller' : null);

  const badgeConfig = {
    bestseller: { label: '🏆 پرفروش', color: 'bg-secondary text-secondary-foreground' },
    new: { label: '✨ تازه', color: 'bg-accent text-accent-foreground' },
    limited: { label: '⚡ پیشنهاد ویژه', color: 'bg-primary text-primary-foreground' },
    bundle: { label: '🎁 مناسب خرید عمده', color: 'bg-green-500 text-white' },
  };

  return (
    <Link to={`/product/${product.id}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl bg-muted">
        <div className={`${variant === 'tall' ? 'aspect-[3/4]' : 'aspect-square'} overflow-hidden`}>
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>

        {badge && badgeConfig[badge] && (
          <div className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-heading font-bold ${badgeConfig[badge].color} shadow-md`}>
            {badgeConfig[badge].label}
          </div>
        )}

        {!inStock && (
          <div className="absolute bottom-3 right-3 rounded-full bg-destructive px-3 py-1 text-xs font-bold text-destructive-foreground shadow-md">
            ناموجود
          </div>
        )}

        <button
          onClick={handleLike}
          className="absolute top-3 left-3 w-8 h-8 bg-background/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md transition-all duration-300 hover:scale-110"
          aria-label="افزودن به علاقه‌مندی‌ها"
        >
          <Heart className={`w-4 h-4 transition-colors ${liked ? 'fill-accent text-accent' : 'text-muted-foreground'}`} />
        </button>

        <motion.button
          onClick={handleQuickAdd}
          className={`absolute bottom-3 left-3 right-3 py-2.5 rounded-xl font-heading font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all duration-500 ${
            justAdded
              ? 'bg-green-500 text-white opacity-100 translate-y-0'
              : inStock ? 'bg-background text-foreground opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0' : 'bg-muted text-muted-foreground opacity-100 translate-y-0 cursor-not-allowed'
          }`}
          whileTap={{ scale: inStock ? 0.96 : 1 }}
        >
          {!inStock ? 'ناموجود' : justAdded ? '✓ به سبد اضافه شد' : <><Plus className="w-3.5 h-3.5" /> افزودن سریع</>}
        </motion.button>
      </div>

      <div className="mt-3 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-heading font-semibold text-sm md:text-base leading-tight group-hover:text-primary transition-colors duration-200 line-clamp-2">
            {product.name}
          </h3>
          <span className="font-heading font-bold text-sm md:text-base text-primary whitespace-nowrap">
            {product.price?.toLocaleString('fa-IR')}
          </span>
        </div>

        {product.short_description && (
          <p className="font-body text-xs text-muted-foreground line-clamp-1">{product.short_description}</p>
        )}
        <p className={`font-body text-xs font-medium ${inStock ? 'text-green-600' : 'text-destructive'}`}>
          {inStock ? `موجود در انبار: ${Number(product.stock_quantity ?? 0).toLocaleString('fa-IR')} عدد` : 'فعلاً ناموجود'}
        </p>

        <div className="flex items-center gap-1">
          {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-secondary text-secondary" />)}
          <span className="font-body text-xs text-muted-foreground mr-1">محبوب مشتریان</span>
          <Zap className="w-3 h-3 text-primary mr-auto" />
        </div>
      </div>
    </Link>
  );
}
