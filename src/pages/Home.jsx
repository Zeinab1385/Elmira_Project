import React from 'react';
import { sampleProducts } from '@/data/sampleProducts';
import HeroSection from '@/components/home/HeroSection';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import CategoryShowcase from '@/components/home/CategoryShowcase';
import PhilosophySection from '@/components/home/PhilosophySection';
import PromoBanner from '@/components/home/PromoBanner';
import SocialProof from '@/components/home/SocialProof';
import LimitedEditionBanner from '@/components/home/LimitedEditionBanner';

export default function Home() {
  const products = sampleProducts;
  const featured = products.filter(p => p.is_featured);

  return (
    <>
      <HeroSection products={products} />
      <CategoryShowcase />
      <FeaturedProducts products={featured.length > 0 ? featured : products.slice(0, 4)} />
      <LimitedEditionBanner />
      <PromoBanner products={products} />
      <SocialProof />
      <PhilosophySection />
    </>
  );
}