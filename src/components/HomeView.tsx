/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Category, Banner } from '../types';
import { ArrowRight, ShoppingCart, Send, ChevronLeft, ChevronRight, Award, Sparkles, AlertCircle, Heart } from 'lucide-react';
import { handleImageError } from '../lib/imageHelper';

interface HomeViewProps {
  products: Product[];
  categories: Category[];
  banners: Banner[];
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (categoryId: string) => void;
  onAddToCart: (product: Product) => void;
  setCurrentTab: (tab: string) => void;
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
}

export default function HomeView({
  products,
  categories,
  banners,
  onSelectProduct,
  onSelectCategory,
  onAddToCart,
  setCurrentTab,
  wishlist,
  onToggleWishlist
}: HomeViewProps) {
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const activeBanners = banners.filter(b => b.isActive);

  // Auto-play banners
  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const interval = setInterval(() => {
      setActiveBannerIndex((prev) => (prev + 1) % activeBanners.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [activeBanners.length]);

  const featured = products.filter(p => p.isFeatured);
  const bestSellers = products.filter(p => p.isBestSeller);
  const newArrivals = products.filter(p => p.isNewArrival);

  const [activeShowcaseTab, setActiveShowcaseTab] = useState<'featured' | 'bestsellers' | 'newarrivals'>('featured');

  const getShowcaseProducts = () => {
    switch (activeShowcaseTab) {
      case 'bestsellers': return bestSellers;
      case 'newarrivals': return newArrivals;
      default: return featured;
    }
  };

  const nextBanner = () => {
    setActiveBannerIndex((prev) => (prev + 1) % activeBanners.length);
  };

  const prevBanner = () => {
    setActiveBannerIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
  };

  return (
    <div className="space-y-16 pb-16" id="home-view">
      
      {/* 1. Hero Dynamic Banner Carousel */}
      {activeBanners.length > 0 && (
        <section className="relative h-[460px] sm:h-[620px] bg-stone-900 overflow-hidden" id="hero-carousel">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeBannerIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              className="absolute inset-0"
            >
              {/* Cover Image with dark overlay */}
              <img 
                src={activeBanners[activeBannerIndex].imageUrl} 
                alt={activeBanners[activeBannerIndex].title}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&q=80&w=1200';
                }}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-10000 ease-out scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-stone-950/80 via-stone-900/40 to-transparent" />

              {/* Text Overlay Box */}
              <div className="absolute inset-0 flex items-center">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                  <div className="max-w-xl space-y-6 text-left">
                    <motion.span 
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.8 }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-gold/20 border border-brand-gold/40 text-brand-gold text-[10px] tracking-[0.2em] uppercase font-semibold"
                    >
                      <Sparkles size={10} />
                      <span>Zenvaiya Luxury Reserve</span>
                    </motion.span>

                    <motion.h2 
                      initial={{ opacity: 0, y: 25 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3, duration: 0.8 }}
                      className="font-serif text-3xl sm:text-5xl lg:text-6xl text-white tracking-wide font-normal leading-tight"
                    >
                      {activeBanners[activeBannerIndex].title}
                    </motion.h2>

                    <motion.p 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4, duration: 0.8 }}
                      className="text-stone-300 text-sm sm:text-base leading-relaxed font-light"
                    >
                      {activeBanners[activeBannerIndex].subtitle}
                    </motion.p>

                    <motion.div 
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5, duration: 0.8 }}
                      className="pt-4 flex flex-wrap gap-4"
                    >
                      <button
                        onClick={() => {
                          const link = activeBanners[activeBannerIndex].link;
                          if (link.includes('categories')) {
                            const urlParams = new URLSearchParams(link.split('?')[1]);
                            const cat = urlParams.get('category');
                            if (cat) {
                              onSelectCategory(cat);
                            } else {
                              setCurrentTab('categories');
                            }
                          } else {
                            setCurrentTab('categories');
                          }
                          window.scrollTo({ top: 400, behavior: 'smooth' });
                        }}
                        className="px-6 py-3 bg-brand-gold hover:bg-brand-gold-dark text-brand-green-dark hover:text-white text-[11px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 rounded shadow-lg flex items-center gap-2 border border-brand-gold"
                      >
                        <span>Explore Collection</span>
                        <ArrowRight size={12} />
                      </button>
                      <button
                        onClick={() => setCurrentTab('about')}
                        className="px-6 py-3 bg-transparent hover:bg-white/10 text-white text-[11px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 rounded border border-white/40 flex items-center gap-2"
                      >
                        Our Philosophy
                      </button>
                    </motion.div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Carousel Controls */}
          {activeBanners.length > 1 && (
            <>
              <button 
                onClick={prevBanner}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/20 hover:bg-black/50 text-white rounded-full transition-all border border-white/10 z-10"
                aria-label="Previous slide"
              >
                <ChevronLeft size={20} />
              </button>
              <button 
                onClick={nextBanner}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/20 hover:bg-black/50 text-white rounded-full transition-all border border-white/10 z-10"
                aria-label="Next slide"
              >
                <ChevronRight size={20} />
              </button>
              
              {/* Dots Indicators */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
                {activeBanners.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveBannerIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      activeBannerIndex === idx ? 'w-6 bg-brand-gold' : 'w-2 bg-white/40'
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* 2. Editorial Quote & Signature */}
      <section className="max-w-5xl mx-auto px-4 text-center space-y-4 py-6" id="editorial-heritage">
        <span className="text-[10px] tracking-[0.3em] text-brand-gold font-semibold uppercase">The Art of Living</span>
        <h3 className="font-serif text-2xl sm:text-3.5xl text-brand-green-dark italic leading-relaxed font-normal">
          "Deep within minimal design principles, we discover a silent harmony. We curate absolute functional stillness, pairing high-end craftsmanship with the timeless elegance of organic accents."
        </h3>
        <div className="flex items-center justify-center gap-2 pt-2 text-stone-400">
          <div className="h-[1px] w-8 bg-stone-200" />
          <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-brand-gold font-medium">Zenvaiya Design Studio</span>
          <div className="h-[1px] w-8 bg-stone-200" />
        </div>
      </section>

      {/* 3. Category cards Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8" id="category-cards">
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-stone-100 pb-4">
          <div className="space-y-1">
            <span className="text-[9px] font-semibold tracking-[0.25em] text-brand-gold uppercase block">Browse by Space</span>
            <h2 className="font-serif text-2xl sm:text-3xl tracking-wide text-brand-green-dark">Shop Collections</h2>
          </div>
          <p className="text-xs text-stone-500 max-w-sm mt-2 md:mt-0 leading-relaxed font-light">
            Each item is selected to elevate your daily environment. Explore our refined lifestyle groupings.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              onClick={() => onSelectCategory(cat.id)}
              className="group cursor-pointer bg-white border border-stone-100 rounded-lg overflow-hidden hover:shadow-xl hover:border-brand-gold/40 transition-all duration-500 flex flex-col justify-between"
            >
              <div className="relative h-60 w-full overflow-hidden">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  referrerPolicy="no-referrer"
                  onError={(e) => handleImageError(e, cat.name, cat.id)}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="font-serif text-white text-lg font-medium tracking-wide">{cat.name}</h3>
                </div>
              </div>
              <div className="p-4 space-y-3 bg-white flex-grow flex flex-col justify-between">
                <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed font-light">{cat.description}</p>
                <div className="flex items-center gap-1.5 text-[10px] tracking-[0.15em] font-bold text-brand-gold uppercase group-hover:text-brand-green-medium transition-colors">
                  <span>Explore Collection</span>
                  <ArrowRight size={10} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. Segmented Product Showcase (Featured / Best Sellers / New Arrivals) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8" id="product-showcase">
        
        {/* Navigation Tabs */}
        <div className="flex flex-col items-center space-y-4">
          <div className="flex justify-center border-b border-stone-100 w-full max-w-lg">
            {(['featured', 'bestsellers', 'newarrivals'] as const).map((tab) => {
              const label = tab === 'featured' ? 'Featured Products' : tab === 'bestsellers' ? 'Best Sellers' : 'New Arrivals';
              const isActive = activeShowcaseTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveShowcaseTab(tab)}
                  className={`w-1/3 pb-3 text-[10px] uppercase tracking-[0.2em] font-semibold transition-all duration-300 relative ${
                    isActive ? 'text-brand-green-medium' : 'text-stone-400 hover:text-stone-700'
                  }`}
                >
                  <span>{label}</span>
                  {isActive && (
                    <motion.div 
                      layoutId="showcaseLine"
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-brand-gold"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence mode="popLayout">
            {getShowcaseProducts().length > 0 ? (
              getShowcaseProducts().map((prod, idx) => (
                <motion.div
                  key={prod.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.5 }}
                  className="group bg-white border border-stone-100 rounded-lg overflow-hidden hover:shadow-xl hover:border-brand-gold/30 transition-all duration-500 flex flex-col justify-between h-full relative"
                >
                  {/* Status Pills */}
                  <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
                    {prod.isFeatured && (
                      <span className="bg-brand-green-dark/90 text-white text-[8px] font-bold tracking-widest px-2.5 py-1 uppercase rounded-full border border-brand-gold/30">
                        Featured
                      </span>
                    )}
                    {prod.isBestSeller && (
                      <span className="bg-brand-gold text-brand-green-dark text-[8px] font-bold tracking-widest px-2.5 py-1 uppercase rounded-full">
                        Best Seller
                      </span>
                    )}
                    {prod.isNewArrival && (
                      <span className="bg-brand-green-light text-brand-green-medium text-[8px] font-bold tracking-widest px-2.5 py-1 uppercase rounded-full border border-brand-green-medium/20">
                        New
                      </span>
                    )}
                  </div>

                  {/* Heart Wishlist Toggle Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(prod.id);
                    }}
                    className="absolute top-4 right-4 z-20 p-2 bg-white/95 hover:bg-red-50 text-stone-600 hover:text-red-500 rounded-full shadow-md transition-all duration-200 border border-stone-100/50 hover:scale-110"
                    title={wishlist.includes(prod.id) ? "Remove from wishlist" : "Save to wishlist"}
                  >
                    <Heart 
                      size={13} 
                      className={wishlist.includes(prod.id) ? "fill-red-500 text-red-500" : "text-stone-500"} 
                    />
                  </button>

                  {/* Stock Indicator */}
                  <div className="absolute top-14 right-4 z-10">
                    {prod.stock === 0 ? (
                      <span className="bg-red-50 text-red-600 text-[8px] font-bold tracking-wider px-2 py-0.5 rounded border border-red-200 uppercase">
                        Out of stock
                      </span>
                    ) : prod.stock < 5 ? (
                      <span className="bg-amber-50 text-amber-600 text-[8px] font-bold tracking-wider px-2 py-0.5 rounded border border-amber-200 uppercase animate-pulse">
                        Only {prod.stock} left
                      </span>
                    ) : null}
                  </div>

                  {/* Thumbnail Image */}
                  <div 
                    onClick={() => onSelectProduct(prod)}
                    className="relative h-72 w-full overflow-hidden cursor-pointer bg-stone-50"
                  >
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      onError={(e) => handleImageError(e, prod.name, prod.category)}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="px-4 py-2 bg-white/95 text-brand-green-dark text-[10px] font-semibold tracking-widest uppercase rounded shadow">
                        Quick View
                      </span>
                    </div>
                  </div>

                  {/* Content Info */}
                  <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] tracking-wider uppercase text-brand-gold font-bold">
                          {categories.find(c => c.id === prod.category)?.name || prod.category}
                        </span>
                        <span className="font-mono text-xs text-stone-400">STOCK: {prod.stock}</span>
                      </div>
                      <h3 
                        onClick={() => onSelectProduct(prod)}
                        className="font-serif text-lg text-brand-green-dark hover:text-brand-gold cursor-pointer transition-colors font-medium tracking-wide"
                      >
                        {prod.name}
                      </h3>
                      <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed font-light">{prod.description}</p>
                    </div>

                    {/* Pricing */}
                    <div className="flex items-baseline justify-between pt-2 border-t border-stone-50">
                      <span className="font-serif text-base text-brand-green-dark font-medium">
                        Rs. {prod.price.toFixed(2)}
                      </span>
                      <button
                        onClick={() => onAddToCart(prod)}
                        disabled={prod.stock === 0}
                        className={`text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5 transition-colors ${
                          prod.stock === 0 
                            ? 'text-stone-300 cursor-not-allowed' 
                            : 'text-brand-green-medium hover:text-brand-gold'
                        }`}
                      >
                        <ShoppingCart size={12} />
                        <span>Add to Bag</span>
                      </button>
                    </div>

                    {/* Inquiry & Purchase Links */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {/* Amazon Button */}
                      <a
                        href={prod.buyOnAmazonUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 bg-stone-50 hover:bg-stone-100 border border-stone-200 hover:border-brand-gold/40 text-stone-700 text-[10px] uppercase font-semibold tracking-wider rounded text-center transition-all flex items-center justify-center gap-1 shadow-xs"
                      >
                        <span className="text-amber-500 font-black">a</span>
                        <span>On Amazon</span>
                      </a>
                      {/* WhatsApp Inquiry Button */}
                      <a
                        href={prod.whatsappInquiryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 bg-brand-green-light hover:bg-brand-green-medium hover:text-white text-brand-green-medium text-[10px] uppercase font-semibold tracking-wider rounded text-center transition-all flex items-center justify-center gap-1.5 border border-brand-green-medium/20"
                      >
                        <Send size={10} />
                        <span>Inquire</span>
                      </a>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full py-16 text-center border border-dashed border-stone-200 rounded-lg bg-white space-y-2">
                <AlertCircle className="mx-auto text-stone-300" size={32} />
                <h3 className="font-serif text-lg text-stone-600">No Products Available</h3>
                <p className="text-xs text-stone-400">There are currently no products in this selection.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* 5. Luxury Story / Sourcing Intro Callout */}
      <section className="bg-brand-green-light py-16" id="sourcing-teaser">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-6 space-y-6">
            <span className="text-[10px] tracking-[0.3em] text-brand-gold font-bold uppercase block">Bespoke Design Philosophy</span>
            <h2 className="font-serif text-3xl sm:text-4.5xl text-brand-green-dark tracking-wide font-normal leading-tight">
              Elevating daily rituals through pristine design
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
              At Zenvaiya, we source and curate premium products engineered for modern lifestyle aesthetics. We balance standard-setting functional luxury with exceptional build materials, accented with clean, golden-hued finishes and natural textures.
            </p>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
              From professional 67-layer Japanese Damascus kitchen knives and full-grain Italian leather desk mats, to high-fidelity sound systems and orthopedic pet beds, our catalog is selected with meticulous detail.
            </p>
            <div className="pt-2">
              <button
                onClick={() => {
                  setCurrentTab('about');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-6 py-3 bg-brand-green-dark hover:bg-brand-green-medium text-white text-[10px] uppercase font-semibold tracking-[0.25em] transition-all rounded shadow-md flex items-center gap-2"
              >
                <span>Read Our Heritage</span>
                <ArrowRight size={12} className="text-brand-gold" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="h-64 rounded-lg overflow-hidden shadow-md">
                <img
                  src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=600"
                  alt="Curated Designs"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="bg-white p-6 border border-stone-100 rounded-lg text-center space-y-1 shadow-sm">
                <span className="font-serif text-2xl text-brand-gold">100%</span>
                <p className="text-[10px] uppercase tracking-widest text-stone-400 font-semibold">Curated Quality</p>
              </div>
            </div>
            <div className="space-y-4 pt-8">
              <div className="bg-brand-green-dark p-6 rounded-lg text-center space-y-1 text-white shadow-md border border-brand-gold/20">
                <span className="font-serif text-2xl text-brand-gold">24k</span>
                <p className="text-[10px] uppercase tracking-widest text-stone-300 font-semibold">Gilded Details</p>
              </div>
              <div className="h-64 rounded-lg overflow-hidden shadow-md">
                <img
                  src="https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=600"
                  alt="Exquisite Crafts"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
