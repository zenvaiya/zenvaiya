/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Category } from '../types';
import { SlidersHorizontal, ArrowUpDown, Search, Grid, ShoppingCart, Send, Sparkles, Filter, X, Heart } from 'lucide-react';
import { handleImageError } from '../lib/imageHelper';

interface CategoriesViewProps {
  products: Product[];
  categories: Category[];
  selectedCategory: string;
  setSelectedCategory: (categoryId: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
}

export default function CategoriesView({
  products,
  categories,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
  onSelectProduct,
  onAddToCart,
  wishlist,
  onToggleWishlist
}: CategoriesViewProps) {
  // Find the maximum price in the products array (default to 400 if empty or none)
  const dynamicMaxPrice = useMemo(() => {
    if (!products || products.length === 0) return 400;
    const max = Math.max(...products.map(p => p.price));
    // Round up to nearest 100, or at least 400
    return Math.max(400, Math.ceil(max / 100) * 100);
  }, [products]);

  const [maxPrice, setMaxPrice] = useState<number>(400);
  const [sortBy, setSortBy] = useState<string>('default');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Synchronize maxPrice with the calculated dynamic maximum price on load/change
  useEffect(() => {
    setMaxPrice(dynamicMaxPrice);
  }, [dynamicMaxPrice]);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              p.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesPrice = p.price <= maxPrice;
        return matchesCategory && matchesSearch && matchesPrice;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'alphabetical') return a.name.localeCompare(b.name);
        if (sortBy === 'stock-high') return b.stock - a.stock;
        return 0; // Default order
      });
  }, [products, selectedCategory, searchQuery, maxPrice, sortBy]);

  const activeCategoryInfo = categories.find((c) => c.id === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 font-sans animate-fade-in" id="categories-view">
      
      {/* 1. Header Hero Banner */}
      <div className="relative bg-brand-green-dark rounded-xl overflow-hidden p-8 sm:p-12 text-white border border-brand-gold/20" id="categories-header-banner">
        <div 
          className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-25"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&q=80&w=800')` }}
        />
        <div className="relative max-w-xl space-y-4">
          <span className="text-[10px] tracking-[0.3em] text-brand-gold font-bold uppercase block">
            {activeCategoryInfo ? activeCategoryInfo.name : 'All Collections'}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-normal tracking-wide">
            {activeCategoryInfo ? activeCategoryInfo.name : 'The House Collection'}
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-light">
            {activeCategoryInfo 
              ? activeCategoryInfo.description 
              : 'Immerse in premium curated lifestyle designs. Crafted with standard-setting materials, bespoke golden details, and modern minimalist ergonomics.'}
          </p>
        </div>
      </div>

      {/* 2. Controls Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-stone-100 pb-4" id="categories-controls">
        {/* Quick Tabs */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded text-[10px] uppercase tracking-widest font-semibold transition-all border ${
              selectedCategory === 'all'
                ? 'bg-brand-green-dark text-white border-brand-green-dark'
                : 'bg-white text-stone-500 border-stone-200 hover:border-brand-gold hover:text-brand-gold'
            }`}
          >
            All Products
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded text-[10px] uppercase tracking-widest font-semibold transition-all border ${
                selectedCategory === cat.id
                  ? 'bg-brand-green-dark text-white border-brand-green-dark'
                  : 'bg-white text-stone-500 border-stone-200 hover:border-brand-gold hover:text-brand-gold'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Action buttons (Filters, Sorts) */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-200 hover:border-brand-gold rounded text-xs text-stone-600 hover:text-brand-gold lg:hidden transition-colors"
          >
            <SlidersHorizontal size={14} />
            <span>Filters</span>
          </button>

          <div className="flex items-center gap-2 bg-white border border-stone-200 px-3 py-2 rounded focus-within:border-brand-gold transition-colors">
            <ArrowUpDown size={14} className="text-stone-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent border-none text-xs text-stone-600 focus:outline-none cursor-pointer font-medium"
            >
              <option value="default">Default Sorting</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="alphabetical">Alphabetical: A to Z</option>
              <option value="stock-high">Availability: High</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Main Explorer Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="categories-main-grid">
        
        {/* Left Sidebar Filters (Desktop Only) */}
        <aside className="hidden lg:block lg:col-span-3 space-y-8 sticky top-28 self-start bg-white p-6 border border-stone-100 rounded-lg shadow-xs">
          
          {/* Sourcing Search bar */}
          <div className="space-y-2">
            <span className="text-[10px] tracking-widest uppercase font-bold text-brand-gold">Search catalog</span>
            <div className="relative bg-stone-50 border border-stone-200 rounded px-3 py-2 flex items-center focus-within:border-brand-gold transition-colors">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type name or detail..."
                className="bg-transparent border-none text-xs w-full text-stone-700 placeholder-stone-400 focus:outline-none"
              />
              <Search size={14} className="text-stone-400 absolute right-3" />
            </div>
          </div>

          {/* Price Range Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="tracking-widest uppercase font-bold text-brand-gold">Max Investment</span>
              <span className="font-serif font-semibold text-brand-green-medium">Rs. {maxPrice}</span>
            </div>
            <input
              type="range"
              min="20"
              max={dynamicMaxPrice}
              step={dynamicMaxPrice > 5000 ? "50" : "5"}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-brand-gold cursor-pointer bg-stone-100 h-1.5 rounded-lg appearance-none"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>Rs. 20</span>
              <span>Rs. {dynamicMaxPrice}</span>
            </div>
          </div>

          {/* Quick Stats banner */}
          <div className="p-4 bg-brand-green-light rounded border border-brand-green-medium/10 space-y-2">
            <div className="flex items-center gap-1.5 text-brand-green-medium text-xs font-semibold">
              <Sparkles size={14} className="text-brand-gold" />
              <span>Zenvaiya Guarantee</span>
            </div>
            <p className="text-[10px] text-stone-500 leading-relaxed">
              Every item is sourced and inspected under meticulous design standards. Returns accepted on unused items within 30 days.
            </p>
          </div>
        </aside>

        {/* Right Products Feed Grid */}
        <main className="lg:col-span-9 space-y-6">
          <div className="flex items-center justify-between text-xs text-stone-500 font-light">
            <span>Showing {filteredProducts.length} premium curated products</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((prod, idx) => (
                  <motion.div
                    key={prod.id}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                    className="group bg-white border border-stone-100 rounded-lg overflow-hidden hover:shadow-xl hover:border-brand-gold/30 transition-all duration-500 flex flex-col justify-between relative"
                  >
                    {/* Status badges */}
                    <div className="absolute top-4 left-4 z-10 flex flex-col gap-1">
                      {prod.isFeatured && (
                        <span className="bg-brand-green-dark/95 text-white text-[7px] font-bold tracking-widest px-2.5 py-1 uppercase rounded-full border border-brand-gold/20">
                          Featured
                        </span>
                      )}
                      {prod.isBestSeller && (
                        <span className="bg-brand-gold text-brand-green-dark text-[7px] font-bold tracking-widest px-2.5 py-1 uppercase rounded-full">
                          Best Seller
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

                    {/* Thumbnail */}
                    <div 
                      onClick={() => onSelectProduct(prod)}
                      className="relative h-60 w-full overflow-hidden cursor-pointer bg-stone-50"
                    >
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        onError={(e) => handleImageError(e, prod.name, prod.category)}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="px-4 py-2 bg-white/95 text-brand-green-dark text-[9px] font-semibold tracking-widest uppercase rounded shadow">
                          View details
                        </span>
                      </div>
                    </div>

                    {/* Content Details */}
                    <div className="p-4 flex-grow flex flex-col justify-between space-y-4 bg-white">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[9px] tracking-wider uppercase text-brand-gold font-bold">
                          <span>{categories.find(c => c.id === prod.category)?.name || prod.category}</span>
                          <span className="font-mono text-stone-400">STOCK: {prod.stock}</span>
                        </div>
                        <h3 
                          onClick={() => onSelectProduct(prod)}
                          className="font-serif text-base text-brand-green-dark hover:text-brand-gold cursor-pointer transition-colors font-medium tracking-wide"
                        >
                          {prod.name}
                        </h3>
                        <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed font-light">{prod.description}</p>
                      </div>

                      {/* Price / Action Row */}
                      <div className="flex items-baseline justify-between pt-2 border-t border-stone-50">
                        <span className="font-serif text-base text-brand-green-dark font-medium">
                          Rs. {prod.price.toFixed(2)}
                        </span>
                        <button
                          onClick={() => onAddToCart(prod)}
                          disabled={prod.stock === 0}
                          className={`text-[9px] uppercase font-bold tracking-wider flex items-center gap-1.5 transition-colors ${
                            prod.stock === 0 
                              ? 'text-stone-300 cursor-not-allowed' 
                              : 'text-brand-green-medium hover:text-brand-gold'
                          }`}
                        >
                          <ShoppingCart size={10} />
                          <span>Add to bag</span>
                        </button>
                      </div>

                      {/* Buy on Amazon & WhatsApp */}
                      <div className="grid grid-cols-2 gap-1.5 pt-1">
                        <a
                          href={prod.buyOnAmazonUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-2 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-700 text-[9px] uppercase font-semibold tracking-wider rounded text-center transition-colors flex items-center justify-center gap-1 shadow-xs"
                        >
                          <span className="text-amber-500 font-extrabold">a</span>
                          <span>Amazon</span>
                        </a>
                        <a
                          href={prod.whatsappInquiryUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-2 bg-brand-green-light hover:bg-brand-green-medium hover:text-white text-brand-green-medium text-[9px] uppercase font-semibold tracking-wider rounded text-center transition-colors flex items-center justify-center gap-1 border border-brand-green-medium/10"
                        >
                          <Send size={8} />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="col-span-full py-16 text-center border border-dashed border-stone-200 rounded-lg bg-white space-y-4">
                  <div className="text-stone-300 flex justify-center"><SlidersHorizontal size={36} /></div>
                  <h3 className="font-serif text-lg text-stone-600">No Matches Found</h3>
                  <p className="text-xs text-stone-400 max-w-sm mx-auto leading-relaxed">
                    We couldn't find any products matching your active filters. Try resetting the pricing slider or category filters.
                  </p>
                  <button
                    onClick={() => {
                      setSelectedCategory('all');
                      setSearchQuery('');
                      setMaxPrice(dynamicMaxPrice);
                    }}
                    className="px-5 py-2 bg-brand-green-dark hover:bg-brand-green-medium text-white text-[10px] uppercase tracking-widest font-semibold transition-all rounded"
                  >
                    Reset Active Filters
                  </button>
                </div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* 4. Mobile Filters Drawer Overlay */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" id="categories-mobile-filters-drawer">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="absolute inset-0 bg-black/45 backdrop-blur-xs"
            />
            {/* Content box */}
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute top-0 bottom-0 left-0 w-4/5 max-w-sm bg-white p-6 shadow-2xl flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-8">
                <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                  <span className="font-serif text-lg text-brand-green-dark tracking-wide font-medium">Filter Collections</span>
                  <button onClick={() => setMobileFiltersOpen(false)} className="text-stone-400 hover:text-stone-700">
                    <X size={18} />
                  </button>
                </div>

                {/* Sourcing Search bar */}
                <div className="space-y-2">
                  <span className="text-[10px] tracking-widest uppercase font-bold text-brand-gold">Search catalog</span>
                  <div className="relative bg-stone-50 border border-stone-200 rounded px-3 py-2 flex items-center focus-within:border-brand-gold transition-colors">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Type name or category..."
                      className="bg-transparent border-none text-xs w-full text-stone-700 focus:outline-none"
                    />
                    <Search size={14} className="text-stone-400 absolute right-3" />
                  </div>
                </div>

                {/* Price Range Slider */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="tracking-widest uppercase font-bold text-brand-gold">Max Investment</span>
                    <span className="font-serif font-semibold text-brand-green-medium">Rs. {maxPrice}</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max={dynamicMaxPrice}
                    step={dynamicMaxPrice > 5000 ? "50" : "5"}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-brand-gold cursor-pointer bg-stone-100 h-1.5 rounded-lg appearance-none"
                  />
                  <div className="flex justify-between text-[10px] text-stone-400">
                    <span>Rs. 20</span>
                    <span>Rs. {dynamicMaxPrice}</span>
                  </div>
                </div>

                {/* Category selectors list */}
                <div className="space-y-3">
                  <span className="text-[10px] tracking-widest uppercase font-bold text-brand-gold block">Collection Category</span>
                  <div className="flex flex-col space-y-2">
                    <button
                      onClick={() => { setSelectedCategory('all'); setMobileFiltersOpen(false); }}
                      className={`text-left text-xs py-2 px-3 rounded font-medium transition-colors ${
                        selectedCategory === 'all' 
                          ? 'bg-brand-green-light text-brand-green-medium' 
                          : 'text-stone-500 hover:bg-stone-50'
                      }`}
                    >
                      All Collections
                    </button>
                    {categories.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => { setSelectedCategory(c.id); setMobileFiltersOpen(false); }}
                        className={`text-left text-xs py-2 px-3 rounded font-medium transition-colors ${
                          selectedCategory === c.id 
                            ? 'bg-brand-green-light text-brand-green-medium' 
                            : 'text-stone-500 hover:bg-stone-50'
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full py-3 bg-brand-green-dark text-white text-xs uppercase tracking-widest font-semibold transition-colors rounded text-center"
                >
                  Apply Filters
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
