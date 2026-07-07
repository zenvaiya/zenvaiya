/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { Product, Category, Banner, ContactMessage } from './types';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES, INITIAL_BANNERS } from './data/initialData';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomeView from './components/HomeView';
import CategoriesView from './components/CategoriesView';
import ProductDetailsView from './components/ProductDetailsView';
import AboutView from './components/AboutView';
import ContactView from './components/ContactView';
import AdminDashboard from './components/AdminDashboard';
import WishlistView from './components/WishlistView';
import { ShoppingBag, X, Check, ArrowRight, Trash2, Send, CreditCard, Sparkles, AlertCircle } from 'lucide-react';
import { auth, googleProvider, signInWithPopup, signOut, setCachedAccessToken } from './lib/firebase.ts';
import { GoogleAuthProvider } from 'firebase/auth';
import { api } from './lib/api.ts';
import { handleImageError } from './lib/imageHelper';

export default function App() {
  // Navigation & Sourcing States
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Wishlist State (list of product IDs)
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('zenvaiya_wishlist');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Core Data States (Synchronized with LocalStorage)
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [user, setUser] = useState<any>(null);

  // References to keep state values live in async handlers (avoiding stale closure bugs)
  const productsRef = useRef<Product[]>([]);
  const categoriesRef = useRef<Category[]>([]);
  const bannersRef = useRef<Banner[]>([]);

  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  useEffect(() => {
    categoriesRef.current = categories;
  }, [categories]);

  useEffect(() => {
    bannersRef.current = banners;
  }, [banners]);

  // Authentication trigger handlers
  const handleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setCachedAccessToken(credential.accessToken);
      }
      triggerToast(`Welcome back, ${result.user.displayName || 'Guest'}`, 'success');
    } catch (err) {
      console.error(err);
      triggerToast('Authentication failed. Please try again.', 'warning');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setCachedAccessToken(null);
      triggerToast('Logged out of luxury session.', 'info');
    } catch (err) {
      console.error(err);
    }
  };
  
  // Shopping Cart State
  interface CartItem {
    product: Product;
    quantity: number;
  }
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Toast alert system state
  interface Toast {
    id: string;
    message: string;
    type: 'success' | 'info' | 'warning';
  }
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Load Initial Data from LocalStorage or seed files with robust recovery
  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const [prods, cats, bans] = await Promise.all([
          api.getProducts(),
          api.getCategories(),
          api.getBanners(),
        ]);
        if (active) {
          // Robust recovery: merge local and DB products (local edits/sheet imports should overwrite DB on conflicts)
          let localProds: Product[] = [];
          try {
            const stored = localStorage.getItem('zenvaiya_products');
            if (stored) localProds = JSON.parse(stored);
          } catch {}

          const localProdsMap = new Map(localProds.map(p => [p.id, p]));
          const finalProds = prods.map(dbP => {
            if (localProdsMap.has(dbP.id)) {
              return localProdsMap.get(dbP.id)!;
            }
            return dbP;
          });
          const dbProdIds = new Set(prods.map(p => p.id));
          const unsyncedProds = localProds.filter(p => !dbProdIds.has(p.id));
          finalProds.push(...unsyncedProds);

          setProducts(finalProds);
          localStorage.setItem('zenvaiya_products', JSON.stringify(finalProds));

          // Also check categories
          let localCats: Category[] = [];
          try {
            const stored = localStorage.getItem('zenvaiya_categories');
            if (stored) localCats = JSON.parse(stored);
          } catch {}

          const localCatsMap = new Map(localCats.map(c => [c.id, c]));
          const finalCats = cats.map(dbC => {
            if (localCatsMap.has(dbC.id)) {
              return localCatsMap.get(dbC.id)!;
            }
            return dbC;
          });
          const dbCatIds = new Set(cats.map(c => c.id));
          const unsyncedCats = localCats.filter(c => !dbCatIds.has(c.id));
          finalCats.push(...unsyncedCats);

          setCategories(finalCats);
          localStorage.setItem('zenvaiya_categories', JSON.stringify(finalCats));

          // Also check banners
          let localBanners: Banner[] = [];
          try {
            const stored = localStorage.getItem('zenvaiya_banners');
            if (stored) localBanners = JSON.parse(stored);
          } catch {}

          const localBannersMap = new Map(localBanners.map(b => [b.id, b]));
          const finalBanners = bans.map(dbB => {
            if (localBannersMap.has(dbB.id)) {
              return localBannersMap.get(dbB.id)!;
            }
            return dbB;
          });
          const dbBannerIds = new Set(bans.map(b => b.id));
          const unsyncedBanners = localBanners.filter(b => !dbBannerIds.has(b.id));
          finalBanners.push(...unsyncedBanners);

          setBanners(finalBanners);
          localStorage.setItem('zenvaiya_banners', JSON.stringify(finalBanners));
        }
      } catch (err) {
        console.error("Failed to fetch initial data from database", err);
        // Fallback to initial seeds or localStorage cache if available
        if (active) {
          let fallbackProds = INITIAL_PRODUCTS;
          let fallbackCats = INITIAL_CATEGORIES;
          let fallbackBans = INITIAL_BANNERS;

          try {
            const storedP = localStorage.getItem('zenvaiya_products');
            if (storedP) fallbackProds = JSON.parse(storedP);
            const storedC = localStorage.getItem('zenvaiya_categories');
            if (storedC) fallbackCats = JSON.parse(storedC);
            const storedB = localStorage.getItem('zenvaiya_banners');
            if (storedB) fallbackBans = JSON.parse(storedB);
          } catch {}

          setProducts(fallbackProds);
          setCategories(fallbackCats);
          setBanners(fallbackBans);
        }
      }
    }
    loadData();

    // Load Cart
    try {
      const storedCart = localStorage.getItem('zenvaiya_cart');
      if (storedCart) {
        setCart(JSON.parse(storedCart));
      }
    } catch (err) {
      console.error(err);
    }

    return () => { active = false; };
  }, []);

  // Helper to sync local creations with database once user is authenticated
  const syncLocalDataToDb = async (activeToken: string) => {
    try {
      // 1. Sync Products
      const dbProds = await api.getProducts();
      const dbProdIds = new Set(dbProds.map(p => p.id));
      
      let localProds: Product[] = [];
      try {
        const stored = localStorage.getItem('zenvaiya_products');
        if (stored) localProds = JSON.parse(stored);
      } catch {}

      const unsyncedProds = localProds.filter(p => !dbProdIds.has(p.id));
      if (unsyncedProds.length > 0) {
        triggerToast(`Auto-synchronizing ${unsyncedProds.length} offline remedies to the database...`, "info");
        for (const p of unsyncedProds) {
          await api.createProduct(p, activeToken);
        }
        triggerToast(`Successfully synchronized ${unsyncedProds.length} remedies to secure database!`, "success");
        const freshProds = await api.getProducts();
        setProducts(freshProds);
        localStorage.setItem('zenvaiya_products', JSON.stringify(freshProds));
      }

      // 2. Sync Categories
      const dbCats = await api.getCategories();
      const dbCatIds = new Set(dbCats.map(c => c.id));
      
      let localCats: Category[] = [];
      try {
        const stored = localStorage.getItem('zenvaiya_categories');
        if (stored) localCats = JSON.parse(stored);
      } catch {}

      const unsyncedCats = localCats.filter(c => !dbCatIds.has(c.id));
      if (unsyncedCats.length > 0) {
        for (const c of unsyncedCats) {
          await api.createCategory(c, activeToken);
        }
        triggerToast(`Successfully synchronized ${unsyncedCats.length} collections!`, "success");
        const freshCats = await api.getCategories();
        setCategories(freshCats);
        localStorage.setItem('zenvaiya_categories', JSON.stringify(freshCats));
      }

      // 3. Sync Banners
      const dbBans = await api.getBanners();
      const dbBanIds = new Set(dbBans.map(b => b.id));
      
      let localBanners: Banner[] = [];
      try {
        const stored = localStorage.getItem('zenvaiya_banners');
        if (stored) localBanners = JSON.parse(stored);
      } catch {}

      const unsyncedBanners = localBanners.filter(b => !dbBanIds.has(b.id));
      if (unsyncedBanners.length > 0) {
        for (const b of unsyncedBanners) {
          await api.createBanner(b, activeToken);
        }
        triggerToast(`Successfully synchronized promotional banners!`, "success");
        const freshBans = await api.getBanners();
        setBanners(freshBans);
        localStorage.setItem('zenvaiya_banners', JSON.stringify(freshBans));
      }
    } catch (err) {
      console.error("Auto-sync to database failed:", err);
    }
  };

  // Set up Firebase auth listener
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        try {
          const t = await currentUser.getIdToken();
          localStorage.setItem('zen_token', t);
          // Sync user session with Cloud SQL
          await api.syncUser(t);
          // Load secure message inquiries for logged in admin
          const msgs = await api.getMessages(t);
          setMessages(msgs);
          // Auto-sync offline entries
          await syncLocalDataToDb(t);
        } catch (err) {
          console.error("Auth sync failed:", err);
        }
      } else {
        setUser(null);
        setMessages([]);
        localStorage.removeItem('zen_token');
      }
    });
    return unsubscribe;
  }, []);

  // Analytics visitor tracking system
  useEffect(() => {
    let visitorId = localStorage.getItem('zenvaiya_visitor_id');
    if (!visitorId) {
      visitorId = 'vis_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      localStorage.setItem('zenvaiya_visitor_id', visitorId);
    }

    const routeName = selectedProduct
      ? `Product: ${selectedProduct.name}`
      : currentTab.charAt(0).toUpperCase() + currentTab.slice(1);

    const referrer = document.referrer || "";
    api.logPageView(routeName, visitorId, referrer);
  }, [currentTab, selectedProduct]);

  // Save Products to LocalStorage and DB on modifications
  const handleSetProducts = async (updatedProds: Product[]) => {
    // 1. Compute changes immediately using the current state (representing the old state before update)
    const oldMap = new Map(products.map(p => [p.id, p]));
    const newMap = new Map(updatedProds.map(p => [p.id, p]));

    const added = updatedProds.filter(p => !oldMap.has(p.id));
    const deleted = products.filter(p => !newMap.has(p.id));
    const updated = updatedProds.filter(p => {
      const old = oldMap.get(p.id);
      return old && JSON.stringify(old) !== JSON.stringify(p);
    });

    // Fast state update
    setProducts(updatedProds);
    localStorage.setItem('zenvaiya_products', JSON.stringify(updatedProds));

    try {
      const activeToken = await auth.currentUser?.getIdToken();
      if (!activeToken) {
        triggerToast("Inventory catalog updated in local session. Please login with Google to sync to India Cloud database.", "info");
        return;
      }

      // Synchronize added
      if (added.length > 0) {
        for (const p of added) {
          await api.createProduct(p, activeToken);
        }
        triggerToast(`Added ${added.length} product(s) to secure database.`, "success");
      }

      // Synchronize deleted
      if (deleted.length > 0) {
        for (const p of deleted) {
          await api.deleteProduct(p.id, activeToken);
        }
        triggerToast(`Removed ${deleted.length} product(s) from secure database.`, "success");
      }

      // Synchronize updated
      if (updated.length > 0) {
        for (const p of updated) {
          await api.updateProduct(p.id, p, activeToken);
        }
        triggerToast(`Updated details for ${updated.length} product(s) in database.`, "success");
      }

    } catch (err) {
      console.error("DB Sync failed for products:", err);
      triggerToast("Failed to sync inventory update to database.", "warning");
    }
  };

  // Save Categories to LocalStorage and DB on modifications
  const handleSetCategories = async (updatedCats: Category[]) => {
    // 1. Compute changes immediately using the current state (representing the old state before update)
    const oldMap = new Map(categories.map(c => [c.id, c]));
    const newMap = new Map(updatedCats.map(c => [c.id, c]));

    const added = updatedCats.filter(c => !oldMap.has(c.id));
    const deleted = categories.filter(c => !newMap.has(c.id));
    const updated = updatedCats.filter(c => {
      const old = oldMap.get(c.id);
      return old && JSON.stringify(old) !== JSON.stringify(c);
    });

    setCategories(updatedCats);
    localStorage.setItem('zenvaiya_categories', JSON.stringify(updatedCats));

    try {
      const activeToken = await auth.currentUser?.getIdToken();
      if (!activeToken) {
        triggerToast("Collections Directory updated in local session. Please login with Google to sync to India Cloud database.", "info");
        return;
      }

      if (added.length > 0) {
        for (const c of added) {
          await api.createCategory(c, activeToken);
        }
        triggerToast(`Created ${added.length} collection(s) in database.`, "success");
      }

      if (deleted.length > 0) {
        for (const c of deleted) {
          await api.deleteCategory(c.id, activeToken);
        }
        triggerToast(`Deleted ${deleted.length} collection(s) from database.`, "success");
      }

      if (updated.length > 0) {
        for (const c of updated) {
          await api.updateCategory(c.id, c, activeToken);
        }
        triggerToast(`Updated ${updated.length} collection(s) details in database.`, "success");
      }

    } catch (err) {
      console.error("DB Sync failed for categories:", err);
      triggerToast("Failed to sync collections directory to database.", "warning");
    }
  };

  // Save Banners to LocalStorage and DB on modifications
  const handleSetBanners = async (updatedBanners: Banner[]) => {
    // 1. Compute changes immediately using the current state (representing the old state before update)
    const oldMap = new Map(banners.map(b => [b.id, b]));
    const newMap = new Map(updatedBanners.map(b => [b.id, b]));

    const added = updatedBanners.filter(b => !oldMap.has(b.id));
    const deleted = banners.filter(b => !newMap.has(b.id));
    const updated = updatedBanners.filter(b => {
      const old = oldMap.get(b.id);
      return old && JSON.stringify(old) !== JSON.stringify(b);
    });

    setBanners(updatedBanners);
    localStorage.setItem('zenvaiya_banners', JSON.stringify(updatedBanners));

    try {
      const activeToken = await auth.currentUser?.getIdToken();
      if (!activeToken) {
        triggerToast("Homepage promotional banners updated locally. Please login with Google to sync to India Cloud database.", "info");
        return;
      }

      if (added.length > 0) {
        for (const b of added) {
          await api.createBanner(b, activeToken);
        }
        triggerToast(`Created ${added.length} promotion banner(s).`, "success");
      }

      if (deleted.length > 0) {
        for (const b of deleted) {
          await api.deleteBanner(b.id, activeToken);
        }
        triggerToast(`Deleted ${deleted.length} promotion banner(s).`, "success");
      }

      if (updated.length > 0) {
        for (const b of updated) {
          await api.updateBanner(b.id, b, activeToken);
        }
        triggerToast(`Updated ${updated.length} promotion banner(s) details.`, "success");
      }

    } catch (err) {
      console.error("DB Sync failed for banners:", err);
      triggerToast("Failed to sync promotion banners to database.", "warning");
    }
  };

  // Save Messages to LocalStorage on modifications
  const handleSetMessages = (updatedMsgs: ContactMessage[]) => {
    setMessages(updatedMsgs);
    localStorage.setItem('zenvaiya_messages', JSON.stringify(updatedMsgs));
  };

  // Helper to trigger custom toast notifications
  const triggerToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = String(Date.now());
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Cart operations
  const handleAddToCart = (product: Product) => {
    if (product.stock === 0) {
      triggerToast(`${product.name} is currently out of stock.`, "warning");
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      let updated: CartItem[];
      
      if (existing) {
        // Guard stock limit
        if (existing.quantity >= product.stock) {
          triggerToast(`Only ${product.stock} units of ${product.name} available in our India vault.`, "warning");
          return prev;
        }
        updated = prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        updated = [...prev, { product, quantity: 1 }];
      }

      localStorage.setItem('zenvaiya_cart', JSON.stringify(updated));
      return updated;
    });

    triggerToast(`Added ${product.name} to your luxury shopping bag.`, "success");
  };

  const handleUpdateCartQty = (prodId: string, delta: number) => {
    setCart((prev) => {
      const updated = prev.map((item) => {
        if (item.product.id === prodId) {
          const newQty = item.quantity + delta;
          const targetProd = products.find(p => p.id === prodId);
          const maxStock = targetProd ? targetProd.stock : item.product.stock;

          if (newQty > maxStock) {
            triggerToast(`Maximum stock limit reached for ${item.product.name}.`, "warning");
            return item;
          }
          if (newQty <= 0) return null;
          return { ...item, quantity: newQty };
        }
        return item;
      }).filter((item): item is CartItem => item !== null);

      localStorage.setItem('zenvaiya_cart', JSON.stringify(updated));
      return updated;
    });
  };

  const handleRemoveFromCart = (prodId: string) => {
    setCart((prev) => {
      const updated = prev.filter((item) => item.product.id !== prodId);
      localStorage.setItem('zenvaiya_cart', JSON.stringify(updated));
      return updated;
    });
    triggerToast("Item removed from your bag.", "info");
  };

  // Wishlist toggle operation
  const handleToggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      let updated: string[];
      const isAlreadySaved = prev.includes(productId);
      const targetProd = products.find(p => p.id === productId);
      const prodName = targetProd ? targetProd.name : "Product";

      if (isAlreadySaved) {
        updated = prev.filter((id) => id !== productId);
        triggerToast(`Removed ${prodName} from your wishlist.`, "info");
      } else {
        updated = [...prev, productId];
        triggerToast(`Saved ${prodName} to your private wishlist.`, "success");
      }

      localStorage.setItem('zenvaiya_wishlist', JSON.stringify(updated));
      return updated;
    });
  };

  // Adding Contact Customer Message Inquiry
  const handleAddMessage = (msg: Omit<ContactMessage, 'id' | 'date'>) => {
    const newMessage: ContactMessage = {
      ...msg,
      id: String(Date.now()),
      date: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    };
    
    // Log inquiry into the database
    api.createMessage(newMessage)
      .then((saved) => {
        setMessages(prev => [saved, ...prev]);
        localStorage.setItem('zenvaiya_messages', JSON.stringify([saved, ...messages]));
      })
      .catch((err) => {
        console.error("Failed to sync contact message:", err);
        setMessages(prev => [newMessage, ...prev]);
        localStorage.setItem('zenvaiya_messages', JSON.stringify([newMessage, ...messages]));
      });

    triggerToast("Inquiry logged. Our Zenvaiya representative has been paged.", "success");
  };

  // Navigate to Category from other pages
  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    setSelectedProduct(null);
    setCurrentTab('categories');
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Dynamically resolve products inside cart to ensure fresh details (pricing, stocks, images, descriptions)
  const resolvedCart = React.useMemo(() => {
    return cart.map(item => {
      const liveProduct = products.find(p => p.id === item.product.id);
      if (!liveProduct) return null; // Filter out if deleted
      return {
        ...item,
        product: liveProduct
      };
    }).filter((item): item is CartItem => item !== null);
  }, [cart, products]);

  // Coupon/promo code states
  const [appliedCoupon, setAppliedCoupon] = useState<string>(() => {
    return localStorage.getItem('zenvaiya_applied_coupon') || '';
  });
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');

  // Calligraphed gift option states
  const [isGift, setIsGift] = useState<boolean>(() => {
    return localStorage.getItem('zenvaiya_is_gift') === 'true';
  });
  const [giftNote, setGiftNote] = useState<string>(() => {
    return localStorage.getItem('zenvaiya_gift_note') || '';
  });

  const handleApplyCoupon = (codeToApply: string) => {
    const code = codeToApply.trim().toUpperCase();
    if (code === 'ZENGLOW' || code === 'ZENLUXE' || code === 'KYOTO15') {
      setAppliedCoupon(code);
      localStorage.setItem('zenvaiya_applied_coupon', code);
      setCouponError('');
      triggerToast(`Coupon ${code} applied successfully!`, "success");
    } else {
      setCouponError('Invalid or expired luxury code');
      setTimeout(() => setCouponError(''), 4000);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon('');
    localStorage.removeItem('zenvaiya_applied_coupon');
    triggerToast("Coupon removed.", "info");
  };

  const handleSetIsGift = (giftValue: boolean) => {
    setIsGift(giftValue);
    localStorage.setItem('zenvaiya_is_gift', String(giftValue));
  };

  const handleSetGiftNote = (noteValue: string) => {
    setGiftNote(noteValue);
    localStorage.setItem('zenvaiya_gift_note', noteValue);
  };

  // Calculations for checkout
  const totalCartCount = resolvedCart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = resolvedCart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  const discountAmount = React.useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon === 'ZENGLOW') return 15.00; // flat discount
    if (appliedCoupon === 'ZENLUXE') return 30.00; // flat discount
    if (appliedCoupon === 'KYOTO15') return cartSubtotal * 0.15; // 15% discount
    return 0;
  }, [appliedCoupon, cartSubtotal]);

  const finalTotal = Math.max(0, cartSubtotal - discountAmount);

  const seoData = React.useMemo(() => {
    if (selectedProduct) {
      return {
        title: `Zenvaiya | ${selectedProduct.name}`,
        description: selectedProduct.description || `Read specifications, pricing, and courier details for ${selectedProduct.name}.`
      };
    }
    switch (currentTab) {
      case 'home':
        return {
          title: 'Zenvaiya | Home',
          description: 'Discover Zenvaiya\'s luxury catalog of premium Damascus chef blades, hand-applied gold accents, and bespoke design accessories hand-forged in Gujarat, India.'
        };
      case 'categories':
        return {
          title: 'Zenvaiya | Collections',
          description: 'Browse Zenvaiya\'s structured collections of minimalist kitchenware, organic skincare, and home essentials curated with immaculate standards.'
        };
      case 'wishlist':
        return {
          title: 'Zenvaiya | Wishlist',
          description: 'View your curated selection of luxury goods and custom artisan products saved to your private wishlist for personalized consultation.'
        };
      case 'about':
        return {
          title: 'Zenvaiya | About Us',
          description: 'Read the story of Zenvaiya - where ancient materials merge with modern design minimalism and high-craftsmanship standards in India.'
        };
      case 'contact':
        return {
          title: 'Zenvaiya | Contact Concierge',
          description: 'Connect with our luxury concierge service at Zenvaiya House in Vadodara, Gujarat for bespoke inquiries and customized client support.'
        };
      case 'admin':
        return {
          title: 'Zenvaiya | Admin Console',
          description: 'Manage products, collections, custom promotions, and view logged customer inquiries inside the secure Zenvaiya Admin Dashboard.'
        };
      default:
        return {
          title: 'Zenvaiya',
          description: 'Immaculate standards, minimalist aesthetics, and organic luxury hand-crafted in Gujarat, India.'
        };
    }
  }, [currentTab, selectedProduct]);

  // Compose dynamic WhatsApp checkout query
  const getWhatsappCheckoutUrl = () => {
    const phone = "917359292925"; // Concierge line
    let msgText = "Hello Zenvaiya Concierge!\nI would like to place a private consultation inquiry for the following luxury items:\n\n";
    resolvedCart.forEach((item) => {
      msgText += `• ${item.product.name} (Qty: ${item.quantity}) - Rs. ${(item.product.price * item.quantity).toFixed(2)}\n`;
    });
    msgText += `\nSubtotal: Rs. ${cartSubtotal.toFixed(2)}`;
    if (appliedCoupon) {
      msgText += `\nApplied Coupon: ${appliedCoupon} (-Rs. ${discountAmount.toFixed(2)})`;
    }
    if (isGift) {
      msgText += `\n\n🎁 [Gift Wrapped with Calligraphy Request]`;
      if (giftNote.trim()) {
        msgText += `\nGift Note: "${giftNote.trim()}"`;
      }
    }
    msgText += `\n\nTotal Estimated Investment: Rs. ${finalTotal.toFixed(2)}`;
    msgText += `\nCoupon Code: ZENGLOW (Free Global Express Shipping Applied)`;
    msgText += `\n\nPlease let me know the secure transaction step. Thank you!`;

    return `https://wa.me/${phone}?text=${encodeURIComponent(msgText)}`;
  };

  return (
    <HelmetProvider>
      <div className="flex flex-col min-h-screen bg-[#fafaf9] text-stone-800 selection:bg-brand-gold/30 font-sans" id="app-root">
        <Helmet>
          <title>{seoData.title}</title>
          <meta name="description" content={seoData.description} />
        </Helmet>
      
      {/* Dynamic Toast Alerts Popup Overlay */}
      <div className="fixed bottom-6 right-6 z-50 space-y-3 pointer-events-none w-full max-w-sm" id="global-toasts">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="pointer-events-auto flex items-start gap-3 bg-brand-green-dark text-white border border-brand-gold/30 p-4 rounded-lg shadow-2xl"
            >
              <div className="p-1 bg-brand-green-medium rounded-full text-brand-gold mt-0.5">
                {toast.type === 'warning' ? <AlertCircle size={14} /> : <Check size={14} />}
              </div>
              <div className="space-y-0.5 flex-grow">
                <p className="text-[11px] tracking-wide font-medium leading-normal">{toast.message}</p>
              </div>
              <button 
                onClick={() => setToasts((prev) => prev.filter(t => t.id !== toast.id))}
                className="text-stone-400 hover:text-white transition-colors"
              >
                <X size={12} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Navigation Header */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          setSelectedProduct(null); // Clear active details
        }}
        searchQuery={searchQuery}
        setSearchQuery={(query) => {
          setSearchQuery(query);
          if (query && currentTab !== 'categories') {
            setCurrentTab('categories');
          }
        }}
        cartCount={totalCartCount}
        openCart={() => setCartOpen(true)}
        wishlistCount={wishlist.length}
        user={user}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {/* Main Dynamic Viewport Route */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedProduct ? `product-${selectedProduct.id}` : currentTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
          >
            {/* If selectedProduct is active, override to show product details */}
            {selectedProduct ? (
              <ProductDetailsView
                product={selectedProduct}
                onBack={() => setSelectedProduct(null)}
                onAddToCart={handleAddToCart}
                allProducts={products}
                onSelectProduct={handleSelectProduct}
                wishlist={wishlist}
                onToggleWishlist={handleToggleWishlist}
                user={user}
                onSignIn={handleSignIn}
              />
            ) : (
              <>
                {currentTab === 'home' && (
                  <HomeView
                    products={products}
                    categories={categories}
                    banners={banners}
                    onSelectProduct={handleSelectProduct}
                    onSelectCategory={handleSelectCategory}
                    onAddToCart={handleAddToCart}
                    setCurrentTab={setCurrentTab}
                    wishlist={wishlist}
                    onToggleWishlist={handleToggleWishlist}
                  />
                )}

                {currentTab === 'categories' && (
                  <CategoriesView
                    products={products}
                    categories={categories}
                    selectedCategory={selectedCategory}
                    setSelectedCategory={setSelectedCategory}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    onSelectProduct={handleSelectProduct}
                    onAddToCart={handleAddToCart}
                    wishlist={wishlist}
                    onToggleWishlist={handleToggleWishlist}
                  />
                )}

                {currentTab === 'wishlist' && (
                  <WishlistView
                    wishlist={wishlist}
                    products={products}
                    categories={categories}
                    onToggleWishlist={handleToggleWishlist}
                    onAddToCart={handleAddToCart}
                    onSelectProduct={handleSelectProduct}
                    setCurrentTab={setCurrentTab}
                  />
                )}

                {currentTab === 'about' && <AboutView />}

                {currentTab === 'contact' && (
                  <ContactView onAddMessage={handleAddMessage} />
                )}

                {currentTab === 'admin' && (
                  <AdminDashboard
                    products={products}
                    setProducts={handleSetProducts}
                    categories={categories}
                    setCategories={handleSetCategories}
                    banners={banners}
                    setBanners={handleSetBanners}
                    messages={messages}
                    setMessages={handleSetMessages}
                    triggerToast={triggerToast}
                  />
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Shopping Bag Slide-out Drawer Overlay */}
      <AnimatePresence>
        {cartOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden" id="shopping-bag-drawer">
            {/* Backdrop lock */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="absolute inset-0 bg-stone-900/40 backdrop-blur-xs transition-opacity"
            />

            <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 220 }}
                className="w-screen max-w-md bg-white border-l border-stone-100 flex flex-col justify-between shadow-2xl"
              >
                {/* Header title */}
                <div className="px-6 py-5 border-b border-stone-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShoppingBag size={18} className="text-brand-green-medium" />
                    <h2 className="font-serif text-lg tracking-wide text-brand-green-dark font-medium">Your Ritual Bag</h2>
                    <span className="bg-stone-100 text-stone-600 text-[9px] px-2 py-0.5 rounded-full font-bold">
                      {totalCartCount} items
                    </span>
                  </div>
                  <button 
                    onClick={() => setCartOpen(false)} 
                    className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-50 rounded"
                    aria-label="Close cart"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Items scrolling viewport */}
                <div className="flex-grow overflow-y-auto px-6 py-4 space-y-4">
                  {resolvedCart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center space-y-3 text-center py-20">
                      <ShoppingBag className="text-stone-200" size={56} />
                      <h3 className="font-serif text-base text-stone-600">Your bag is empty</h3>
                      <p className="text-xs text-stone-400 max-w-xs leading-relaxed">
                        Explore our curated categories and select premium designs to begin your luxury journey.
                      </p>
                      <button
                        onClick={() => { setCartOpen(false); setCurrentTab('categories'); }}
                        className="px-5 py-2.5 bg-brand-green-dark text-white text-[10px] uppercase font-semibold tracking-widest rounded"
                      >
                        Explore collections
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-4">
                        {resolvedCart.map((item) => (
                          <div key={item.product.id} className="flex items-center gap-4 bg-stone-50/50 p-3.5 rounded-lg border border-stone-100 relative group">
                            
                            {/* Remove item button */}
                            <button
                              onClick={() => handleRemoveFromCart(item.product.id)}
                              className="absolute top-3 right-3 text-stone-400 hover:text-red-500 transition-colors"
                              title="Remove item"
                            >
                              <Trash2 size={12} />
                            </button>

                            <img
                              src={item.product.imageUrl}
                              alt={item.product.name}
                              referrerPolicy="no-referrer"
                              onError={(e) => handleImageError(e, item.product.name, item.product.category)}
                              className="h-16 w-16 object-cover rounded border border-stone-200 cursor-pointer"
                              onClick={() => { setSelectedProduct(item.product); setCartOpen(false); }}
                            />

                            <div className="flex-grow space-y-1 pr-6">
                              <span className="text-[8px] tracking-wider uppercase text-brand-gold font-bold">
                                {categories.find(c => c.id === item.product.category)?.name || item.product.category}
                              </span>
                              <h4 
                                className="font-serif text-sm text-brand-green-dark font-medium tracking-wide cursor-pointer hover:text-brand-gold transition-colors"
                                onClick={() => { setSelectedProduct(item.product); setCartOpen(false); }}
                              >
                                {item.product.name}
                              </h4>
                              <p className="font-serif font-semibold text-xs text-brand-green-medium">
                                Rs. ${(item.product.price * item.quantity).toFixed(2)}
                              </p>

                              {/* Quantities adjuster */}
                              <div className="flex items-center space-x-2 pt-1">
                                <button
                                  onClick={() => handleUpdateCartQty(item.product.id, -1)}
                                  className="px-1.5 py-0.5 bg-white border border-stone-200 text-stone-500 rounded text-xs hover:bg-stone-50"
                                >
                                  -
                                </button>
                                <span className="font-mono text-xs text-stone-700 w-4 text-center">{item.quantity}</span>
                                <button
                                  onClick={() => handleUpdateCartQty(item.product.id, 1)}
                                  className="px-1.5 py-0.5 bg-white border border-stone-200 text-stone-500 rounded text-xs hover:bg-stone-50"
                                >
                                  +
                                </button>
                              </div>
                            </div>

                          </div>
                        ))}
                      </div>

                      {/* Gift wrapping options block */}
                      <div className="border-t border-stone-100 pt-4 mt-6 space-y-3">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="gift-wrapping-checkbox"
                            checked={isGift}
                            onChange={(e) => handleSetIsGift(e.target.checked)}
                            className="rounded border-stone-300 text-brand-gold focus:ring-brand-gold h-3.5 w-3.5"
                          />
                          <label htmlFor="gift-wrapping-checkbox" className="text-[10px] uppercase tracking-wider font-semibold text-stone-600 cursor-pointer select-none">
                            🎁 Complimentary Gift Wrapping
                          </label>
                        </div>
                        {isGift && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-1.5"
                          >
                            <p className="text-[9px] text-stone-400 italic">Our calligraphy masters will handwrite your message on fine handmade washi card.</p>
                            <textarea
                              rows={2}
                              value={giftNote}
                              onChange={(e) => handleSetGiftNote(e.target.value)}
                              placeholder="To my dearest, hope this brings serene stillness..."
                              className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-2 rounded text-xs focus:outline-none resize-none"
                            />
                          </motion.div>
                        )}
                      </div>

                      {/* Coupon/Promo Code block */}
                      <div className="border-t border-stone-100 pt-4 space-y-3 pb-2">
                        <span className="text-[10px] uppercase tracking-wider font-semibold text-stone-600 block">
                          🏷️ Applied Coupons & Promo Codes
                        </span>
                        
                        {appliedCoupon ? (
                          <div className="flex items-center justify-between bg-brand-gold/10 border border-brand-gold/30 rounded px-3 py-2">
                            <div className="flex items-center gap-1.5 text-xs text-brand-green-dark">
                              <Sparkles size={12} className="text-brand-gold fill-brand-gold/20" />
                              <span className="font-semibold font-mono tracking-wide">{appliedCoupon}</span>
                              <span className="text-stone-500 font-light">•</span>
                              <span className="text-stone-600 font-medium">-Rs. {discountAmount.toFixed(2)} applied</span>
                            </div>
                            <button
                              onClick={handleRemoveCoupon}
                              className="text-[10px] text-stone-400 hover:text-red-500 font-bold uppercase tracking-wider"
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={couponCode}
                              onChange={(e) => setCouponCode(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleApplyCoupon(couponCode);
                                }
                              }}
                              placeholder="Enter ZENGLOW, ZENLUXE..."
                              className="flex-grow bg-stone-50 border border-stone-200 focus:border-brand-gold px-3 py-1.5 rounded text-xs focus:outline-none uppercase font-mono tracking-wider"
                            />
                            <button
                              type="button"
                              onClick={() => handleApplyCoupon(couponCode)}
                              className="px-4 py-1.5 bg-stone-800 hover:bg-brand-green-dark text-white text-[10px] uppercase font-bold tracking-wider rounded transition-colors"
                            >
                              Apply
                            </button>
                          </div>
                        )}
                        
                        {couponError && (
                          <p className="text-[10px] text-red-500 italic font-medium">{couponError}</p>
                        )}
                        
                        {!appliedCoupon && (
                          <div className="text-[9px] text-stone-400 leading-normal">
                            Available boutique codes: <button onClick={() => handleApplyCoupon('ZENGLOW')} className="text-brand-gold hover:underline font-semibold font-mono">ZENGLOW</button> (Rs. 15 off) or <button onClick={() => handleApplyCoupon('ZENLUXE')} className="text-brand-gold hover:underline font-semibold font-mono">ZENLUXE</button> (Rs. 30 off)
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Footer calculation & checkout */}
                {resolvedCart.length > 0 && (
                  <div className="border-t border-stone-100 p-6 space-y-4 bg-stone-50/80">
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-stone-500 font-light">Subtotal</span>
                        <span className="font-semibold text-stone-700">Rs. {cartSubtotal.toFixed(2)}</span>
                      </div>
                      
                      {appliedCoupon && (
                        <div className="flex justify-between text-brand-gold font-medium">
                          <span className="font-light">Boutique Code ({appliedCoupon})</span>
                          <span>-Rs. {discountAmount.toFixed(2)}</span>
                        </div>
                      )}

                      <div className="flex justify-between items-center text-emerald-600">
                        <span className="font-light">Concierge Delivery</span>
                        <span className="uppercase font-bold tracking-widest text-[9px] bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">FREE</span>
                      </div>
                      <div className="h-[1px] bg-stone-200 my-2" />
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-brand-green-dark">Estimated Investment</span>
                        <span className="font-serif font-bold text-brand-green-medium text-base">Rs. {finalTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Checkouts */}
                    <div className="space-y-2.5">
                      {/* WhatsApp Checkout */}
                      <a
                        href={getWhatsappCheckoutUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3.5 bg-brand-green-dark hover:bg-brand-green-medium text-white text-[10px] uppercase font-bold tracking-[0.2em] rounded text-center transition-all flex items-center justify-center gap-2 shadow border border-brand-green-dark"
                        id="cart-whatsapp-checkout"
                      >
                        <Send size={12} className="text-brand-gold" />
                        <span>Checkout via WhatsApp</span>
                      </a>

                      <p className="text-[9px] text-stone-400 text-center">
                        Our Zenvaiya team manages checkout inquiries securely through encrypted communication.
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Footer */}
      <Footer 
        setCurrentTab={setCurrentTab} 
        setSelectedCategory={handleSelectCategory} 
      />

    </div>
    </HelmetProvider>
  );
}
