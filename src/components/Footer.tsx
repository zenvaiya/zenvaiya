/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, ArrowRight, ShieldCheck, Heart, Sparkles, MapPin } from 'lucide-react';
import ZenvaiyaLogo from './ZenvaiyaLogo';

interface FooterProps {
  setCurrentTab: (tab: string) => void;
  setSelectedCategory: (category: string) => void;
}

export default function Footer({ setCurrentTab, setSelectedCategory }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  const handleCategoryClick = (catId: string) => {
    setSelectedCategory(catId);
    setCurrentTab('categories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabClick = (tabId: string) => {
    setCurrentTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-brand-green-dark text-stone-300 font-sans border-t-2 border-brand-gold animate-fade-in" id="footer-main">
      {/* Upper Brand Values Banner */}
      <div className="border-b border-brand-green-medium/30 py-10 bg-black/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="p-3 bg-brand-green-medium/40 rounded-full border border-brand-gold/30 text-brand-gold">
              <Sparkles size={20} />
            </div>
            <div>
              <h4 className="font-serif text-white text-sm font-medium tracking-[0.1em]">24K Gold & Gilded Finishes</h4>
              <p className="text-xs text-stone-400 mt-1">Authentic metals, brushed brass, and premium organic textures.</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="p-3 bg-brand-green-medium/40 rounded-full border border-brand-gold/30 text-brand-gold">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h4 className="font-serif text-white text-sm font-medium tracking-[0.1em]">Curated Sourcing</h4>
              <p className="text-xs text-stone-400 mt-1">We partner with boutique craft guilds and certified high-end workshops.</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="p-3 bg-brand-green-medium/40 rounded-full border border-brand-gold/30 text-brand-gold">
              <Heart size={20} />
            </div>
            <div>
              <h4 className="font-serif text-white text-sm font-medium tracking-[0.1em]">Modern Minimalism</h4>
              <p className="text-xs text-stone-400 mt-1">Bespoke lifestyle items engineered for ultimate ergonomics and aesthetic balance.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Directory Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
        
        {/* Brand Mission Column */}
        <div className="space-y-6">
          <ZenvaiyaLogo variant="navbar" lightColor={true} size={36} className="-ml-1" />
          <p className="text-xs leading-relaxed text-stone-400">
            A sanctuary of luxury home accessories, premium technology stands, professional culinary knives, and curated lifestyle essentials. Harmonizing Apple-like design with modern minimalism.
          </p>
          <div className="flex items-center gap-2 text-xs text-brand-gold">
            <MapPin size={12} />
            <span>Headquartered in Cupertino & Tokyo</span>
          </div>
        </div>

        {/* Categories Link Column */}
        <div>
          <h3 className="text-xs uppercase tracking-[0.2em] text-white font-semibold mb-6 border-l-2 border-brand-gold pl-3">
            Collections
          </h3>
          <ul className="grid grid-cols-1 gap-2.5 text-xs">
            <li>
              <button onClick={() => handleCategoryClick('kitchen')} className="hover:text-brand-gold hover:translate-x-1 transition-all text-stone-400 text-left">
                Kitchen & Dining
              </button>
            </li>
            <li>
              <button onClick={() => handleCategoryClick('home_cleaning')} className="hover:text-brand-gold hover:translate-x-1 transition-all text-stone-400 text-left">
                Home & Cleaning
              </button>
            </li>
            <li>
              <button onClick={() => handleCategoryClick('bathroom')} className="hover:text-brand-gold hover:translate-x-1 transition-all text-stone-400 text-left">
                Bathroom & Spa
              </button>
            </li>
            <li>
              <button onClick={() => handleCategoryClick('electronics')} className="hover:text-brand-gold hover:translate-x-1 transition-all text-stone-400 text-left">
                Electronics & Tech
              </button>
            </li>
            <li>
              <button onClick={() => handleCategoryClick('automotive')} className="hover:text-brand-gold hover:translate-x-1 transition-all text-stone-400 text-left">
                Automotive & Travel
              </button>
            </li>
            <li>
              <button onClick={() => handleCategoryClick('beauty')} className="hover:text-brand-gold hover:translate-x-1 transition-all text-stone-400 text-left">
                Beauty & Grooming
              </button>
            </li>
            <li>
              <button onClick={() => handleCategoryClick('pet_supplies')} className="hover:text-brand-gold hover:translate-x-1 transition-all text-stone-400 text-left">
                Pet Supplies
              </button>
            </li>
            <li>
              <button onClick={() => handleCategoryClick('office')} className="hover:text-brand-gold hover:translate-x-1 transition-all text-stone-400 text-left">
                Office & Stationery
              </button>
            </li>
          </ul>
        </div>

        {/* Company Navigation Column */}
        <div>
          <h3 className="text-xs uppercase tracking-[0.2em] text-white font-semibold mb-6 border-l-2 border-brand-gold pl-3">
            The House
          </h3>
          <ul className="space-y-3 text-xs">
            <li>
              <button onClick={() => handleTabClick('home')} className="hover:text-brand-gold hover:translate-x-1 transition-all text-stone-400">
                Home
              </button>
            </li>
            <li>
              <button onClick={() => handleTabClick('about')} className="hover:text-brand-gold hover:translate-x-1 transition-all text-stone-400">
                Our Heritage & Materials
              </button>
            </li>
            <li>
              <button onClick={() => handleTabClick('contact')} className="hover:text-brand-gold hover:translate-x-1 transition-all text-stone-400">
                Contact & Support
              </button>
            </li>
            <li>
              <button onClick={() => handleTabClick('admin')} className="hover:text-brand-gold hover:translate-x-1 transition-all text-stone-400">
                Merchant Admin
              </button>
            </li>
          </ul>
        </div>

        {/* Newsletter Subscription Column */}
        <div>
          <h3 className="text-xs uppercase tracking-[0.2em] text-white font-semibold mb-6 border-l-2 border-brand-gold pl-3">
            The Journal
          </h3>
          <p className="text-xs text-stone-400 mb-4 leading-relaxed">
            Subscribe to receive exclusive collection announcements, seasonal private reserve drops, and luxury design insights.
          </p>
          
          {subscribed ? (
            <div className="bg-brand-green-medium/20 border border-brand-gold/30 rounded p-4 text-center">
              <p className="text-xs text-brand-gold font-medium">Welcome to Zenvaiya's Inner Circle.</p>
              <p className="text-[10px] text-stone-400 mt-1">Check your inbox for our latest seasonal digest.</p>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
              <div className="flex bg-stone-900 border border-stone-800 rounded focus-within:border-brand-gold transition-colors">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  required
                  className="bg-transparent border-none text-xs p-3 w-full text-stone-200 focus:outline-none placeholder-stone-600"
                />
                <button
                  type="submit"
                  className="px-4 text-brand-gold hover:text-white transition-colors flex items-center justify-center border-l border-stone-800"
                  aria-label="Subscribe"
                >
                  <ArrowRight size={14} />
                </button>
              </div>
              <span className="text-[9px] text-stone-500">
                By subscribing, you agree to our privacy conditions.
              </span>
            </form>
          )}
        </div>
      </div>

      {/* Lower Copyright Area */}
      <div className="border-t border-stone-800/60 py-8 bg-stone-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] tracking-[0.1em] text-stone-500">
          <p>© 2026 Zenvaiya Luxury Ltd. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-brand-gold cursor-pointer">Privacy & Sourcing</span>
            <span className="hover:text-brand-gold cursor-pointer">Terms of Service</span>
            <span className="hover:text-brand-gold cursor-pointer font-serif text-brand-gold italic">White, Green & Gold</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
