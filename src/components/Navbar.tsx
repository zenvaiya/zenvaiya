/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Menu, X, ShoppingBag, Settings, MapPin, Phone, HelpCircle, Heart } from 'lucide-react';
import ZenvaiyaLogo from './ZenvaiyaLogo';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  cartCount: number;
  openCart: () => void;
  wishlistCount: number;
  user?: any;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

export default function Navbar({
  currentTab,
  setCurrentTab,
  searchQuery,
  setSearchQuery,
  cartCount,
  openCart,
  wishlistCount,
  user,
  onSignIn,
  onSignOut
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'categories', label: 'Collection' },
    { id: 'wishlist', label: 'Wishlist' },
    { id: 'about', label: 'Our Story' },
    { id: 'contact', label: 'Contact Us' },
    { id: 'admin', label: 'Admin Panel', icon: Settings }
  ];

  const handleTabChange = (tabId: string) => {
    setCurrentTab(tabId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Top Banner Accent */}
      <div className="bg-brand-green-dark text-[10px] tracking-[0.2em] uppercase py-2 px-4 text-center text-white font-medium flex items-center justify-between px-6 sm:px-12">
        <div className="hidden sm:flex items-center gap-1 text-gray-300">
          <MapPin size={10} className="text-brand-gold" />
          <span>Gujarat — India — Global</span>
        </div>
        <span className="mx-auto sm:mx-0">Free Shipping on Worldwide Orders with code: <span className="text-brand-gold font-semibold">ZENGLOW</span></span>
        <div className="hidden sm:flex items-center gap-4 text-gray-300">
          <span className="flex items-center gap-1"><Phone size={10} /> WhatsApp Support</span>
          <span className="text-gray-500">|</span>
          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-brand-gold font-medium lowercase tracking-wide font-mono text-[9px]">{user.email}</span>
              <button 
                onClick={onSignOut}
                className="hover:text-brand-gold cursor-pointer text-[9px] uppercase tracking-wider font-semibold underline"
              >
                Log Out
              </button>
            </div>
          ) : (
            <button 
              onClick={onSignIn}
              className="hover:text-brand-gold cursor-pointer text-[9px] uppercase tracking-wider font-semibold underline flex items-center gap-1"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-100 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo */}
          <div 
            onClick={() => handleTabChange('home')}
            className="flex items-center cursor-pointer select-none group"
            id="navbar-logo"
          >
            <ZenvaiyaLogo variant="navbar" size={38} />
          </div>

          {/* Navigation Items (Desktop) */}
          <nav className="hidden md:flex items-center space-x-8" id="navbar-desktop-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`relative py-2 text-xs uppercase tracking-[0.2em] font-medium transition-all duration-300 flex items-center gap-1 ${
                    isActive 
                      ? 'text-brand-green-medium' 
                      : 'text-stone-500 hover:text-brand-gold'
                  }`}
                >
                  {Icon && <Icon size={12} className={isActive ? "text-brand-green-medium" : "text-stone-400"} />}
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-brand-gold rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Icons Bar */}
          <div className="flex items-center space-x-3 sm:space-x-4" id="navbar-actions">
            
            {/* Search Toggle */}
            <div className="relative">
              {searchOpen ? (
                <div className="absolute right-0 top-1/2 -translate-y-1/2 bg-stone-50 border border-stone-200 rounded-full flex items-center px-3 py-1.5 w-48 sm:w-64 shadow-sm animate-fade-in">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search premium products..."
                    className="bg-transparent border-none text-xs focus:outline-none w-full pr-6 text-stone-700"
                    autoFocus
                  />
                  <button 
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="absolute right-2 text-stone-400 hover:text-stone-600"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => setSearchOpen(true)}
                  className="p-2 text-stone-600 hover:text-brand-gold rounded-full hover:bg-stone-50 transition-all"
                  aria-label="Search"
                >
                  <Search size={18} />
                </button>
              )}
            </div>

            {/* Wishlist Button */}
            <button
              onClick={() => handleTabChange('wishlist')}
              className="p-2 text-stone-600 hover:text-brand-gold rounded-full hover:bg-stone-50 transition-all relative flex items-center justify-center"
              aria-label="Wishlist"
              id="navbar-wishlist-btn"
            >
              <Heart size={18} className={currentTab === 'wishlist' ? "fill-red-500 text-red-500" : ""} />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-red-500 text-white text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold border border-white">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={openCart}
              className="p-2 text-stone-600 hover:text-brand-gold rounded-full hover:bg-stone-50 transition-all relative flex items-center justify-center"
              aria-label="Cart"
              id="navbar-cart-btn"
            >
              <ShoppingBag size={18} />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-brand-gold text-white text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold border border-white">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-stone-600 hover:text-brand-gold rounded-full hover:bg-stone-50 md:hidden transition-all"
              aria-label="Toggle menu"
              id="navbar-mobile-toggle"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden" id="navbar-mobile-drawer">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          
          {/* Drawer Content */}
          <div className="fixed top-20 right-0 bottom-0 w-4/5 max-w-sm bg-white border-l border-stone-100 p-6 flex flex-col justify-between shadow-2xl animate-slide-in">
            <div className="space-y-6 pt-4">
              <span className="text-[10px] tracking-[0.25em] text-brand-gold uppercase font-semibold border-b border-stone-100 pb-2 block">
                ZENVAIYA DIRECTORY
              </span>
              <nav className="flex flex-col space-y-4">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleTabChange(item.id)}
                      className={`py-3 text-left text-sm uppercase tracking-[0.15em] font-medium border-b border-stone-50 flex items-center gap-2 ${
                        isActive 
                          ? 'text-brand-green-medium font-semibold pl-2' 
                          : 'text-stone-600 hover:text-brand-gold'
                      }`}
                    >
                      {Icon && <Icon size={14} className={isActive ? "text-brand-green-medium" : "text-stone-400"} />}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-stone-100 pt-6 space-y-4 text-center">
              {user ? (
                <div className="space-y-1.5">
                  <p className="text-[10px] text-stone-500 font-medium font-mono">{user.email}</p>
                  <button 
                    onClick={() => { onSignOut?.(); setMobileMenuOpen(false); }}
                    className="w-full py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] uppercase tracking-wider font-bold rounded cursor-pointer"
                  >
                    Log Out
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => { onSignIn?.(); setMobileMenuOpen(false); }}
                  className="w-full py-2 bg-brand-green-dark hover:bg-brand-green-medium text-white text-[10px] uppercase tracking-wider font-bold rounded cursor-pointer"
                >
                  Sign In with Google
                </button>
              )}
              <p className="text-[10px] tracking-[0.1em] text-stone-400">
                Curated Luxury · Modern Minimalism
              </p>
              <div className="flex justify-center space-x-4">
                <span className="text-xs text-brand-green-medium font-medium">WhatsApp Support Available</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
