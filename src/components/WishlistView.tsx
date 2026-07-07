/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Category } from '../types';
import { Heart, ShoppingCart, Send, Sparkles, ArrowRight, Trash2, ShoppingBag } from 'lucide-react';
import { handleImageError } from '../lib/imageHelper';

interface WishlistViewProps {
  wishlist: string[];
  products: Product[];
  categories: Category[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  setCurrentTab: (tab: string) => void;
}

export default function WishlistView({
  wishlist,
  products,
  categories,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  setCurrentTab
}: WishlistViewProps) {
  
  // Map wishlist IDs to actual products
  const savedProducts = React.useMemo(() => {
    return wishlist
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => !!p);
  }, [wishlist, products]);

  const handleWhatsappInquiry = (prod: Product) => {
    const phone = "917359292925";
    const text = `Hi Zenvaiya, I am interested in inquiring about the ${prod.name} (Rs. ${prod.price.toFixed(2)}) from my wishlist. Please let me know how to proceed.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 font-sans animate-fade-in" id="wishlist-view">
      
      {/* 1. Header Intro */}
      <section className="text-center max-w-2xl mx-auto space-y-3" id="wishlist-header">
        <span className="text-[10px] tracking-[0.35em] text-brand-gold uppercase font-bold block">Your Private Selection</span>
        <h1 className="font-serif text-3xl sm:text-5xl text-brand-green-dark tracking-wide font-normal">My Wishlist</h1>
        <p className="text-xs sm:text-sm text-stone-500 leading-relaxed font-light">
          A curated catalog of your favorite pieces. From fine hand-gilded aesthetics to modern minimalist tech stands, preserve your ideal daily environment.
        </p>
      </section>

      {/* 2. Main Saved Items Section */}
      <section className="w-full" id="wishlist-container">
        <AnimatePresence mode="popLayout">
          {savedProducts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="py-20 text-center border border-dashed border-stone-200 rounded-xl bg-white max-w-lg mx-auto space-y-6 shadow-xs"
              key="wishlist-empty-state"
            >
              <div className="flex justify-center text-stone-200">
                <Heart size={64} className="stroke-[1.2] fill-stone-50 text-stone-300" />
              </div>
              <div className="space-y-2 px-6">
                <h3 className="font-serif text-lg sm:text-xl text-stone-600 font-medium">Your wishlist is empty</h3>
                <p className="text-xs text-stone-400 max-w-sm mx-auto leading-relaxed">
                  As you browse our high-end boutique collections, click the heart button on items you'd love to save for later.
                </p>
              </div>
              <button
                onClick={() => setCurrentTab('categories')}
                className="px-6 py-3 bg-brand-green-dark hover:bg-brand-green-medium text-white text-[10px] uppercase tracking-widest font-bold transition-all rounded shadow-md flex items-center justify-center gap-2 mx-auto"
              >
                <span>Discover Collections</span>
                <ArrowRight size={12} className="text-brand-gold" />
              </button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8" key="wishlist-grid">
              {savedProducts.map((prod) => (
                <motion.div
                  key={prod.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4 }}
                  className="group bg-white border border-stone-100 rounded-lg overflow-hidden hover:shadow-xl hover:border-brand-gold/30 transition-all duration-500 flex flex-col justify-between relative"
                >
                  {/* Heart button overlay - Toggles / Removes */}
                  <button
                    onClick={() => onToggleWishlist(prod.id)}
                    className="absolute top-4 right-4 z-20 p-2.5 bg-white/95 hover:bg-red-50 text-red-500 hover:text-red-600 rounded-full shadow-md hover:scale-110 transition-all duration-200 border border-stone-100"
                    title="Remove from wishlist"
                  >
                    <Heart size={14} className="fill-current text-red-500" />
                  </button>

                  {/* Stock tag */}
                  <div className="absolute top-4 left-4 z-10">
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

                  {/* Product Image click to view specs */}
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

                    {/* Pricing Row */}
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

                    {/* Inquiry Links */}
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
                        href={handleWhatsappInquiry(prod)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 bg-brand-green-light hover:bg-brand-green-medium hover:text-white text-brand-green-medium text-[10px] uppercase font-semibold tracking-wider rounded text-center transition-all flex items-center justify-center gap-1 border border-brand-green-medium/10"
                      >
                        <Send size={10} />
                        <span>WhatsApp Inquiry</span>
                      </a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </section>

      {/* 3. Aesthetic Sourcing Footer Banner */}
      {savedProducts.length > 0 && (
        <section className="bg-brand-green-light/40 border border-brand-green-medium/10 p-6 rounded-lg text-center max-w-3xl mx-auto space-y-3" id="wishlist-curator-pact">
          <div className="flex items-center justify-center gap-2 text-brand-green-medium text-xs font-semibold">
            <Sparkles size={14} className="text-brand-gold fill-brand-gold/20" />
            <span>Curator Concierge Pact</span>
          </div>
          <p className="text-[11px] text-stone-500 leading-relaxed font-light max-w-lg mx-auto">
            Your saved pieces are stored locally in your browser so you don't lose track of your selected catalog. Place a direct WhatsApp consultation for personalized luxury customization.
          </p>
        </section>
      )}

    </div>
  );
}
