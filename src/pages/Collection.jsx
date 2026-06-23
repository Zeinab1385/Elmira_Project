import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/api/productsApi';
import { sampleProducts } from '@/data/sampleProducts';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '@/components/product/ProductCard';
import { SlidersHorizontal } from 'lucide-react';

const CATEGORIES = [
  { label: 'همه محصولات', value: 'all', emoji: '✨' },
  { label: 'کیک‌ها', value: 'cakes', emoji: '🍰' },
  { label: 'بیسکوییت‌ها', value: 'biscuits', emoji: '🍪' },
  { label: 'محصولات شیرینی', value: 'sweets', emoji: '🧁' },
  { label: 'پرفروش‌ها', value: 'bestseller', emoji: '🏆' },
];

export default function Collection() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const searchTerm = searchParams.get('q') || '';
  const [activeCategory, setActiveCategory] = useState(initialCategory);

  useEffect(() => {
    setActiveCategory(searchParams.get('category') || 'all');
  }, [searchParams]);

  const { data, isLoading } = useQuery({ queryKey: ['products'], queryFn: () => productsApi.list(), staleTime: 30_000 });
  const products = data?.products?.length ? data.products : sampleProducts;

  const filtered = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    return products.filter(p => {
      const available = p.is_available !== false;
      const categoryMatch = activeCategory === 'all' || p.category === activeCategory;
      const bestSellerMatch = activeCategory !== 'bestseller' || p.is_featured;
      const searchMatch = !normalizedSearch || [p.name, p.short_description, p.description, p.category, ...(p.ingredients || [])]
        .join(' ')
        .toLowerCase()
        .includes(normalizedSearch);
      return available && searchMatch && (activeCategory === 'bestseller' ? bestSellerMatch : categoryMatch);
    });
  }, [products, activeCategory, searchTerm]);

  const activeCat = CATEGORIES.find(c => c.value === activeCategory) || CATEGORIES[0];
  const changeCategory = (value) => {
    setActiveCategory(value);
    const next = new URLSearchParams(searchParams);
    if (value === 'all') next.delete('category'); else next.set('category', value);
    setSearchParams(next);
  };

  return (
    <div className="min-h-screen">
      <div className="bg-muted/40 border-b border-border py-10 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-block bg-primary/10 text-primary text-xs font-heading font-bold px-3 py-1 rounded-full mb-3">
              {activeCat.emoji} {searchTerm ? `نتایج جستجو برای «${searchTerm}»` : activeCategory === 'all' ? 'فروشگاه المیرا' : activeCat.label}
            </span>
            <h1 className="font-display text-4xl md:text-5xl font-bold">
              {searchTerm ? `جستجوی ${searchTerm}` : activeCategory === 'all' ? 'همه محصولات کیک و بیسکوییت المیرا' : activeCat.label}
            </h1>
            <p className="font-body text-muted-foreground mt-2">
              {filtered.length.toLocaleString('fa-IR')} محصول آماده مشاهده و سفارش
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <div className="flex items-center gap-3 mb-8 flex-wrap">
          <SlidersHorizontal className="w-4 h-4 text-muted-foreground shrink-0" />
          {CATEGORIES.map(cat => (
            <button
              key={cat.value}
              onClick={() => changeCategory(cat.value)}
              className={`font-body text-sm font-medium px-4 py-2 rounded-full border transition-all duration-300 ${
                activeCategory === cat.value
                  ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20'
                  : 'border-border text-muted-foreground hover:border-primary hover:text-primary bg-background'
              }`}
            >
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array(8).fill(0).map((_, i) => (
              <div key={i}>
                <div className="aspect-square rounded-2xl bg-muted animate-pulse" />
                <div className="mt-3 space-y-2">
                  <div className="h-4 bg-muted rounded-full w-2/3 animate-pulse" />
                  <div className="h-3 bg-muted rounded-full w-1/3 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            <AnimatePresence mode="wait">
              {filtered.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4, delay: index * 0.06 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-24">
            <span className="text-6xl block mb-4">🔍</span>
            <p className="font-heading text-2xl font-bold mb-2">فعلاً محصولی در این دسته نیست</p>
            <p className="font-body text-muted-foreground">یک دسته‌بندی دیگر را انتخاب کنید.</p>
          </div>
        )}
      </div>
    </div>
  );
}
