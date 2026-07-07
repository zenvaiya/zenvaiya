/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Product, Category, Banner, ContactMessage } from '../types';
import { 
  Plus, Edit2, Trash2, Check, X, Tag, Percent, 
  Layers, Package, MessageSquare, Image, ShieldAlert, AlertCircle, Save, Sparkles, RefreshCw,
  Upload, Lock, Unlock, Users, Eye, Star, FileText, ChevronRight, Loader2, ExternalLink
} from 'lucide-react';
import { isValidImageUrl, getImageFallback, CURATED_UNSPLASH_GALLERY, handleImageError } from '../lib/imageHelper';
import AnalyticsView from './AnalyticsView';
import { auth, googleProvider, signInWithPopup, getCachedAccessToken, setCachedAccessToken } from '../lib/firebase.ts';
import { GoogleAuthProvider } from 'firebase/auth';

interface AdminDashboardProps {
  products: Product[];
  setProducts: (products: Product[]) => void;
  categories: Category[];
  setCategories: (categories: Category[]) => void;
  banners: Banner[];
  setBanners: (banners: Banner[]) => void;
  messages: ContactMessage[];
  setMessages: (messages: ContactMessage[]) => void;
  triggerToast?: (message: string, type?: 'success' | 'info' | 'warning') => void;
}

export default function AdminDashboard({
  products,
  setProducts,
  categories,
  setCategories,
  banners,
  setBanners,
  messages,
  setMessages,
  triggerToast
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'banners' | 'messages' | 'reviews' | 'pages' | 'analytics'>('products');

  // Reviews management state
  const [reviewsList, setReviewsList] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [editingReview, setEditingReview] = useState<any | null>(null);
  const [editReviewText, setEditReviewText] = useState('');
  const [editReviewRating, setEditReviewRating] = useState(5);
  const [editReviewName, setEditReviewName] = useState('');

  // Pages management state
  const [pagesLoading, setPagesLoading] = useState(false);
  const [activeSubPage, setActiveSubPage] = useState<'about' | 'contact'>('about');
  
  // 'about' states
  const [aboutIntroTagline, setAboutIntroTagline] = useState('');
  const [aboutIntroTitle, setAboutIntroTitle] = useState('');
  const [aboutIntroDesc, setAboutIntroDesc] = useState('');
  const [aboutSourcingTagline, setAboutSourcingTagline] = useState('');
  const [aboutSourcingTitle, setAboutSourcingTitle] = useState('');
  const [aboutSourcingDesc1, setAboutSourcingDesc1] = useState('');
  const [aboutSourcingQuote, setAboutSourcingQuote] = useState('');
  const [aboutSourcingDesc2, setAboutSourcingDesc2] = useState('');
  const [aboutSourcingImage, setAboutSourcingImage] = useState('');
  const [aboutPillarsTagline, setAboutPillarsTagline] = useState('');
  const [aboutPillarsTitle, setAboutPillarsTitle] = useState('');
  const [aboutPillar1Title, setAboutPillar1Title] = useState('');
  const [aboutPillar1Desc, setAboutPillar1Desc] = useState('');
  const [aboutPillar2Title, setAboutPillar2Title] = useState('');
  const [aboutPillar2Desc, setAboutPillar2Desc] = useState('');
  const [aboutPillar3Title, setAboutPillar3Title] = useState('');
  const [aboutPillar3Desc, setAboutPillar3Desc] = useState('');
  const [aboutEngTagline, setAboutEngTagline] = useState('');
  const [aboutEngTitle, setAboutEngTitle] = useState('');
  const [aboutEngDesc1, setAboutEngDesc1] = useState('');
  const [aboutEngDesc2, setAboutEngDesc2] = useState('');
  const [aboutEngImage, setAboutEngImage] = useState('');

  // 'contact' states
  const [contactIntroTagline, setContactIntroTagline] = useState('');
  const [contactIntroTitle, setContactIntroTitle] = useState('');
  const [contactIntroDesc, setContactIntroDesc] = useState('');
  const [contactAtelierTitle, setContactAtelierTitle] = useState('');
  const [contactAtelierAddress, setContactAtelierAddress] = useState('');
  const [contactAtelierSupport, setContactAtelierSupport] = useState('');
  const [contactEmailTitle, setContactEmailTitle] = useState('');
  const [contactEmailAddress, setContactEmailAddress] = useState('');
  const [contactEmailResponse, setContactEmailResponse] = useState('');
  const [contactWhatsappTitle, setContactWhatsappTitle] = useState('');
  const [contactWhatsappNumber, setContactWhatsappNumber] = useState('');
  const [contactWhatsappLink, setContactWhatsappLink] = useState('');
  const [contactHoursTitle, setContactHoursTitle] = useState('');
  const [contactHoursSchedule, setContactHoursSchedule] = useState('');
  const [contactHoursNote, setContactHoursNote] = useState('');
  const [contactBespokeTitle, setContactBespokeTitle] = useState('');
  const [contactBespokeDesc, setContactBespokeDesc] = useState('');
  const [contactFaqs, setContactFaqs] = useState<any[]>([]);

  // Fetch reviews function
  const fetchReviews = async () => {
    setLoadingReviews(true);
    try {
      const res = await fetch('/api/reviews');
      if (res.ok) {
        const data = await res.json();
        setReviewsList(data);
      }
    } catch (err) {
      console.error("Failed to fetch reviews in AdminDashboard:", err);
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'reviews') {
      fetchReviews();
    }
  }, [activeTab]);

  const handleUpdateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview) return;
    try {
      const res = await fetch(`/api/reviews/${editingReview.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: editReviewRating,
          reviewText: editReviewText,
          userName: editReviewName
        })
      });
      if (res.ok) {
        const updated = await res.json();
        setReviewsList(prev => prev.map(r => r.id === updated.id ? updated : r));
        setEditingReview(null);
        if (triggerToast) triggerToast("Review updated successfully", "success");
      } else {
        const err = await res.json();
        if (triggerToast) triggerToast(err.error || "Failed to update review", "warning");
      }
    } catch (err) {
      console.error("Error updating review:", err);
      if (triggerToast) triggerToast("Failed to update review.", "warning");
    }
  };

  const handleDeleteReview = async (id: number) => {
    if (!window.confirm("Are you sure you want to permanently delete this review?")) return;
    try {
      const res = await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setReviewsList(prev => prev.filter(r => r.id !== id));
        if (triggerToast) triggerToast("Review deleted successfully", "success");
      } else {
        const err = await res.json();
        if (triggerToast) triggerToast(err.error || "Failed to delete review", "warning");
      }
    } catch (err) {
      console.error("Error deleting review:", err);
      if (triggerToast) triggerToast("Failed to delete review.", "warning");
    }
  };

  // Helpers to fetch page content
  const loadPageContent = async (pageId: 'about' | 'contact') => {
    setPagesLoading(true);
    try {
      const res = await fetch(`/api/page-contents/${pageId}`);
      if (res.ok) {
        const json = await res.json();
        const content = json.content;
        if (pageId === 'about') {
          setAboutIntroTagline(content.intro?.tagline || '');
          setAboutIntroTitle(content.intro?.title || '');
          setAboutIntroDesc(content.intro?.description || '');
          setAboutSourcingTagline(content.sourcing?.tagline || '');
          setAboutSourcingTitle(content.sourcing?.title || '');
          setAboutSourcingDesc1(content.sourcing?.description1 || '');
          setAboutSourcingQuote(content.sourcing?.quote || '');
          setAboutSourcingDesc2(content.sourcing?.description2 || '');
          setAboutSourcingImage(content.sourcing?.imageUrl || '');
          setAboutPillarsTagline(content.pillars?.tagline || '');
          setAboutPillarsTitle(content.pillars?.title || '');
          setAboutPillar1Title(content.pillars?.pillar1?.title || '');
          setAboutPillar1Desc(content.pillars?.pillar1?.description || '');
          setAboutPillar2Title(content.pillars?.pillar2?.title || '');
          setAboutPillar2Desc(content.pillars?.pillar2?.description || '');
          setAboutPillar3Title(content.pillars?.pillar3?.title || '');
          setAboutPillar3Desc(content.pillars?.pillar3?.description || '');
          setAboutEngTagline(content.engineering?.tagline || '');
          setAboutEngTitle(content.engineering?.title || '');
          setAboutEngDesc1(content.engineering?.description1 || '');
          setAboutEngDesc2(content.engineering?.description2 || '');
          setAboutEngImage(content.engineering?.imageUrl || '');
        } else {
          setContactIntroTagline(content.intro?.tagline || '');
          setContactIntroTitle(content.intro?.title || '');
          setContactIntroDesc(content.intro?.description || '');
          setContactAtelierTitle(content.coordinates?.ateliers?.title || '');
          setContactAtelierAddress(content.coordinates?.ateliers?.address || '');
          setContactAtelierSupport(content.coordinates?.ateliers?.support || '');
          setContactEmailTitle(content.coordinates?.email?.title || '');
          setContactEmailAddress(content.coordinates?.email?.address || '');
          setContactEmailResponse(content.coordinates?.email?.response || '');
          setContactWhatsappTitle(content.coordinates?.whatsapp?.title || '');
          setContactWhatsappNumber(content.coordinates?.whatsapp?.number || '');
          setContactWhatsappLink(content.coordinates?.whatsapp?.link || '');
          setContactHoursTitle(content.coordinates?.hours?.title || '');
          setContactHoursSchedule(content.coordinates?.hours?.schedule || '');
          setContactHoursNote(content.coordinates?.hours?.note || '');
          setContactBespokeTitle(content.bespoke?.title || '');
          setContactBespokeDesc(content.bespoke?.description || '');
          setContactFaqs(content.faqs || []);
        }
      }
    } catch (err) {
      console.error(`Failed to load page content for ${pageId}:`, err);
    } finally {
      setPagesLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'pages') {
      loadPageContent(activeSubPage);
    }
  }, [activeTab, activeSubPage]);

  // Save page content
  const handleSavePageContent = async (pageId: 'about' | 'contact') => {
    let payloadContent: any = {};
    if (pageId === 'about') {
      payloadContent = {
        intro: {
          tagline: aboutIntroTagline,
          title: aboutIntroTitle,
          description: aboutIntroDesc
        },
        sourcing: {
          tagline: aboutSourcingTagline,
          title: aboutSourcingTitle,
          description1: aboutSourcingDesc1,
          quote: aboutSourcingQuote,
          description2: aboutSourcingDesc2,
          imageUrl: aboutSourcingImage
        },
        pillars: {
          tagline: aboutPillarsTagline,
          title: aboutPillarsTitle,
          pillar1: { title: aboutPillar1Title, description: aboutPillar1Desc },
          pillar2: { title: aboutPillar2Title, description: aboutPillar2Desc },
          pillar3: { title: aboutPillar3Title, description: aboutPillar3Desc }
        },
        engineering: {
          tagline: aboutEngTagline,
          title: aboutEngTitle,
          description1: aboutEngDesc1,
          description2: aboutEngDesc2,
          imageUrl: aboutEngImage
        }
      };
    } else {
      payloadContent = {
        intro: {
          tagline: contactIntroTagline,
          title: contactIntroTitle,
          description: contactIntroDesc
        },
        coordinates: {
          ateliers: { title: contactAtelierTitle, address: contactAtelierAddress, support: contactAtelierSupport },
          email: { title: contactEmailTitle, address: contactEmailAddress, response: contactEmailResponse },
          whatsapp: { title: contactWhatsappTitle, number: contactWhatsappNumber, link: contactWhatsappLink },
          hours: { title: contactHoursTitle, schedule: contactHoursSchedule, note: contactHoursNote }
        },
        bespoke: {
          title: contactBespokeTitle,
          description: contactBespokeDesc
        },
        faqs: contactFaqs
      };
    }

    try {
      const res = await fetch(`/api/page-contents/${pageId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: payloadContent })
      });
      if (res.ok) {
        if (triggerToast) triggerToast(`${pageId === 'about' ? 'Our Story' : 'Contact Us'} page saved successfully!`, 'success');
      } else {
        if (triggerToast) triggerToast("Failed to save page contents.", 'warning');
      }
    } catch (err) {
      console.error("Failed to save page contents:", err);
      if (triggerToast) triggerToast("Failed to save page contents.", 'warning');
    }
  };

  // FAQ CRUD helpers for admin form
  const handleAddFaq = () => {
    setContactFaqs(prev => [...prev, { q: 'New Question?', a: 'Answer text.' }]);
  };

  const handleUpdateFaq = (idx: number, field: 'q' | 'a', value: string) => {
    setContactFaqs(prev => prev.map((faq, fIdx) => fIdx === idx ? { ...faq, [field]: value } : faq));
  };

  const handleRemoveFaq = (idx: number) => {
    setContactFaqs(prev => prev.filter((_, fIdx) => fIdx !== idx));
  };

  // Analytics Stats for Store Insights
  const [analyticsSummary, setAnalyticsSummary] = useState<{
    totalPageviews: number;
    totalUniqueVisitors: number;
  } | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  useEffect(() => {
    async function fetchSummary() {
      setLoadingAnalytics(true);
      try {
        const res = await fetch('/api/analytics/summary');
        if (res.ok) {
          const data = await res.json();
          setAnalyticsSummary({
            totalPageviews: data.totalPageviews,
            totalUniqueVisitors: data.totalUniqueVisitors,
          });
        }
      } catch (err) {
        console.error("Failed to load analytics summary in Admin:", err);
      } finally {
        setLoadingAnalytics(false);
      }
    }
    fetchSummary();
  }, [activeTab]);

  // Security Lock States
  const [password, setPassword] = useState('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(() => {
    try {
      return localStorage.getItem('zenvaiya_admin_unlocked') === 'true';
    } catch {
      return false;
    }
  });
  const [passwordError, setPasswordError] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'zenvra') {
      setIsAdminUnlocked(true);
      setPasswordError('');
      if (triggerToast) {
        triggerToast('Master Admin credentials accepted.', 'success');
      }
      try {
        localStorage.setItem('zenvaiya_admin_unlocked', 'true');
      } catch (err) {
        console.error(err);
      }
    } else {
      setPasswordError('Invalid credentials. Access denied.');
      if (triggerToast) {
        triggerToast('Access Denied: Invalid master passcode.', 'warning');
      }
    }
  };

  const handleLock = () => {
    setIsAdminUnlocked(false);
    if (triggerToast) {
      triggerToast('Admin Console locked. Switched to read-only mode.', 'info');
    }
    try {
      localStorage.removeItem('zenvaiya_admin_unlocked');
    } catch (err) {
      console.error(err);
    }
    setPassword('');
    setPasswordError('');
  };

  // Product CRUD states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState(0);
  const [prodStock, setProdStock] = useState(0);
  const [prodCategory, setProdCategory] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [prodAmazonUrl, setProdAmazonUrl] = useState('');
  const [prodWhatsappUrl, setProdWhatsappUrl] = useState('');
  const [prodIsFeatured, setProdIsFeatured] = useState(false);
  const [prodIsBestSeller, setProdIsBestSeller] = useState(false);
  const [prodIsNewArrival, setProdIsNewArrival] = useState(false);
  const [prodDetails, setProdDetails] = useState<string>('');
  const [prodSpecs, setProdSpecs] = useState<string>(''); // Key-value in string: Size:30ml, Origin:Kyoto
  const [prodDeliveryTime, setProdDeliveryTime] = useState('');
  const [prodReturnPolicy, setProdReturnPolicy] = useState('');
  const [prodAdditionalImages, setProdAdditionalImages] = useState('');

  // Category CRUD states
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catImageUrl, setCatImageUrl] = useState('');

  // Banner CRUD states
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [showBannerForm, setShowBannerForm] = useState(false);
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerImageUrl, setBannerImageUrl] = useState('');
  const [bannerLink, setBannerLink] = useState('');
  const [bannerIsActive, setBannerIsActive] = useState(true);

  // Quick Inline updates states (Price & Stock)
  const [quickPrices, setQuickPrices] = useState<Record<string, number>>({});
  const [quickStocks, setQuickStocks] = useState<Record<string, number>>({});

  // Google Sheets Import States
  const [showSheetsImport, setShowSheetsImport] = useState(false);
  const [sheetUrl, setSheetUrl] = useState('');
  const [sheetTabName, setSheetTabName] = useState('');
  const [isFetchingSheet, setIsFetchingSheet] = useState(false);
  const [sheetError, setSheetError] = useState('');
  const [sheetProducts, setSheetProducts] = useState<Product[]>([]);
  const [hasFetchedSheet, setHasFetchedSheet] = useState(false);
  const [accessTokenState, setAccessTokenState] = useState<string | null>(null);

  useEffect(() => {
    const token = getCachedAccessToken();
    if (token) {
      setAccessTokenState(token);
    }
  }, [showSheetsImport]);

  const handleSheetsAuth = async () => {
    try {
      console.log("Triggering Google Auth popup sign-in...");
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setCachedAccessToken(credential.accessToken);
        setAccessTokenState(credential.accessToken);
        if (triggerToast) triggerToast('Connected to Google Sheets successfully!', 'success');
      } else {
        throw new Error('Google Auth completed, but no access token was returned.');
      }
    } catch (err: any) {
      console.error("Google Auth Error detail:", err);
      let friendlyMessage = err.message || 'Failed to authenticate with Google. Please try again.';
      
      const isIframe = typeof window !== 'undefined' && window.self !== window.top;
      const errorStr = String(err.message || err.code || err);
      
      if (
        errorStr.includes('cancelled-popup-request') || 
        errorStr.includes('popup-blocked') || 
        errorStr.includes('Pending promise was never set') ||
        errorStr.includes('closed by the user')
      ) {
        if (isIframe) {
          friendlyMessage = 'Google Auth popup was blocked or failed to communicate. This is caused by browser privacy policies blocking cross-origin popups inside iframes. Please click the "Open in New Tab" button below to bypass this restriction.';
        } else {
          friendlyMessage = 'The authentication popup was closed or blocked before completion. Please allow popups and try again.';
        }
      }
      
      setSheetError(friendlyMessage);
      if (triggerToast) triggerToast('Google Auth failed.', 'warning');
    }
  };

  const handleFetchSheet = async () => {
    console.group("Google Sheets Import - Fetching Sheet");
    console.log("Initializing Sheet Extraction...");
    setSheetError('');
    setIsFetchingSheet(true);
    setSheetProducts([]);
    setHasFetchedSheet(false);

    try {
      const token = getCachedAccessToken() || accessTokenState;
      console.log("Cached access token status:", token ? "Token present" : "No token found");
      if (!token) {
        throw new Error('Please connect your Google Account first.');
      }

      let spreadsheetId = sheetUrl.trim();
      console.log("Input sheet URL / ID raw value:", spreadsheetId);
      const match = spreadsheetId.match(/\/d\/([a-zA-Z0-9-_]+)/);
      if (match) {
        spreadsheetId = match[1];
        console.log("Parsed Spreadsheet ID from URL:", spreadsheetId);
      }

      if (!spreadsheetId || spreadsheetId.length < 20) {
        throw new Error('Invalid Google Sheet URL. Please verify the URL structure.');
      }

      console.log("Fetching spreadsheet metadata from Google Sheets API to check sheets...");
      const metaRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!metaRes.ok) {
        const errData = await metaRes.json().catch(() => ({}));
        console.error("Failed to retrieve spreadsheet metadata. Response details:", errData);
        throw new Error(errData.error?.message || `Failed to fetch sheet structure (Status ${metaRes.status})`);
      }
      const metaData = await metaRes.json();
      console.log("Spreadsheet metadata retrieved successfully:", metaData);

      const availableTabs: string[] = (metaData.sheets || [])
        .map((s: any) => s.properties?.title || '')
        .filter(Boolean);
      console.log("Available sheet tabs in this spreadsheet:", availableTabs);

      let finalTabName = '';
      const inputTabName = sheetTabName.trim();

      if (inputTabName) {
        const matchedTab = availableTabs.find(
          (tab: string) => tab.toLowerCase() === inputTabName.toLowerCase()
        );
        if (matchedTab) {
          finalTabName = matchedTab;
          console.log(`Matched input tab "${inputTabName}" to actual sheet tab: "${finalTabName}"`);
        } else {
          const availableList = availableTabs.map((t: string) => `"${t}"`).join(', ');
          throw new Error(`Sheet tab "${inputTabName}" not found in this spreadsheet. Available tabs are: ${availableList}`);
        }
      } else {
        if (availableTabs.length > 0) {
          finalTabName = availableTabs[0];
          console.log(`No tab name specified. Defaulting to first sheet tab: "${finalTabName}"`);
        } else {
          finalTabName = 'Sheet1';
          console.log(`No tabs detected in metadata. Defaulting to: "${finalTabName}"`);
        }
      }

      const rangeParam = `'${finalTabName}'`;
      console.log(`Requesting sheet row values from range: "${rangeParam}"`);
      const valRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(rangeParam)}?valueRenderOption=FORMATTED_VALUE`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!valRes.ok) {
        const errData = await valRes.json().catch(() => ({}));
        console.error("Failed to retrieve sheet values. Response details:", errData);
        throw new Error(errData.error?.message || `Failed to fetch sheet values (Status ${valRes.status})`);
      }

      const valData = await valRes.json();
      const rows = valData.values;
      console.log(`Fetched spreadsheet raw content. Total rows retrieved: ${rows ? rows.length : 0}`);
      
      if (!rows || rows.length < 2) {
        throw new Error('The selected sheet is empty or does not contain a header and a data row.');
      }

      const headers = rows[0].map((h: string) => (h || '').toLowerCase().trim());
      console.log("Detected sheet header columns (lowercased & trimmed):", headers);
      
      const findHeaderIndex = (searchTerms: string[]): number => {
        const idx = headers.findIndex((h: string) => searchTerms.some(term => h.includes(term)));
        console.log(`Mapping columns for search terms [${searchTerms.join(", ")}]: found index ${idx}`);
        return idx;
      };

      const nameIdx = findHeaderIndex(['name', 'title', 'product', 'item']);
      const descIdx = findHeaderIndex(['description', 'desc', 'about', 'details']);
      const priceIdx = findHeaderIndex(['price', 'cost', 'retail', 'rate']);
      const stockIdx = findHeaderIndex(['stock', 'quantity', 'qty', 'inventory', 'count']);
      const catIdx = findHeaderIndex(['category', 'collection', 'group', 'type']);
      const imgIdx = findHeaderIndex(['image', 'photo', 'url', 'picture', 'img']);
      const amazonIdx = findHeaderIndex(['amazon', 'buy', 'link']);
      const waIdx = findHeaderIndex(['whatsapp', 'wa', 'phone']);
      const detailsIdx = findHeaderIndex(['highlights', 'bullet', 'features', 'merits']);
      const specsIdx = findHeaderIndex(['specification', 'specs', 'technical']);
      const deliveryIdx = findHeaderIndex(['delivery', 'shipping', 'time']);
      const returnIdx = findHeaderIndex(['return', 'policy', 'refund']);
      const idIdx = findHeaderIndex(['id', 'sku', 'code']);

      if (nameIdx === -1) {
        throw new Error('Could not find a product "Name" column in your sheet. Please ensure a column is named "Name", "Title", or "Product".');
      }

      const parsedProducts: Product[] = [];

      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.length === 0) {
          console.log(`Row #${i} is empty. Skipping.`);
          continue;
        }

        const nameVal = row[nameIdx]?.trim();
        if (!nameVal) {
          console.log(`Row #${i} has an empty Name field. Skipping row.`);
          continue;
        }

        const getCell = (idx: number, fallback = '') => {
          if (idx === -1 || idx >= row.length) return fallback;
          return (row[idx] || '').trim();
        };

        const priceVal = getCell(priceIdx);
        const parsedPrice = parseFloat(priceVal.replace(/[^0-9.]/g, '')) || 0;

        const stockVal = getCell(stockIdx);
        const parsedStock = parseInt(stockVal.replace(/[^0-9]/g, '')) || 0;

        const catVal = getCell(catIdx).toLowerCase().replace(/\s+/g, '-') || 'kitchen';
        const imgVal = getCell(imgIdx);
        const amazonVal = getCell(amazonIdx);
        const waVal = getCell(waIdx);
        
        const detailsVal = getCell(detailsIdx);
        const parsedDetails = detailsVal 
          ? detailsVal.split(/[;\n,]/).map((d: string) => d.trim()).filter(Boolean)
          : ['Premium quality materials', 'Minimalist design aesthetic'];

        const specsVal = getCell(specsIdx);
        const specMap: Record<string, string> = {};
        if (specsVal) {
          specsVal.split(/[;\n,]/).forEach((part: string) => {
            const kv = part.split(':');
            if (kv.length >= 2) {
              specMap[kv[0].trim()] = kv.slice(1).join(':').trim();
            }
          });
        }
        if (Object.keys(specMap).length === 0) {
          specMap['Origin'] = 'GUJ, INDIA';
          specMap['Material'] = 'Premium Brushed Metal & Timber';
        }

        // Parse or generate stable ID
        const rawId = getCell(idIdx);
        const idVal = rawId || 'sp_' + Math.random().toString(36).substring(2, 9);
        console.log(`Row #${i} parsed successfully: Name="${nameVal}", ID="${idVal}" (Original ID input: "${rawId || "none"}")`);

        const newProd: Product = {
          id: idVal,
          name: nameVal,
          description: getCell(descIdx) || `${nameVal} - Premium Botanical Remedy crafted by Zenvaiya.`,
          price: parsedPrice,
          stock: parsedStock,
          category: catVal,
          imageUrl: isValidImageUrl(imgVal) ? imgVal : getImageFallback(nameVal, catVal),
          buyOnAmazonUrl: amazonVal || `https://www.amazon.com/s?k=${encodeURIComponent(nameVal)}`,
          whatsappInquiryUrl: waVal || `https://wa.me/917359292925?text=Hello%20Zenvaiya%20I%20am%20interested%20in%20the%20${encodeURIComponent(nameVal)}`,
          isFeatured: false,
          isBestSeller: false,
          isNewArrival: true,
          details: parsedDetails,
          specifications: specMap,
          deliveryTime: getCell(deliveryIdx) || 'FedEx Express 3-5d',
          returnPolicy: getCell(returnIdx) || 'Unused within 30d',
          additionalImages: []
        };

        parsedProducts.push(newProd);
      }

      console.log(`Successfully completed parsing. Total extracted products: ${parsedProducts.length}`);
      setSheetProducts(parsedProducts);
      setHasFetchedSheet(true);
      if (triggerToast) triggerToast(`Successfully extracted ${parsedProducts.length} products from your Google Sheet!`, 'success');
    } catch (err: any) {
      console.error("Failed during Google Sheet data extraction:", err);
      setSheetError(err.message || 'An error occurred while importing data from Google Sheets.');
      if (triggerToast) triggerToast('Import failed.', 'warning');
    } finally {
      setIsFetchingSheet(false);
      console.groupEnd();
    }
  };

  const handleSaveImportedProducts = (mode: 'append' | 'replace') => {
    console.group("Google Sheets Import - Saving Products");
    console.log(`Save triggered. Mode: "${mode}". Total extracted products to import: ${sheetProducts.length}`);
    console.log("Current active products in state before saving:", products);

    if (sheetProducts.length === 0) {
      console.warn("Save aborted: No sheet products are currently extracted/staged.");
      console.groupEnd();
      return;
    }

    const confirmed = window.confirm(
      mode === 'replace'
        ? `Are you sure you want to COMPLETELY OVERWRITE your active Zenvaiya catalog with these ${sheetProducts.length} sheet products? This will replace your current catalog in local storage and the database.`
        : `Are you sure you want to merge these ${sheetProducts.length} products into your active catalog? Duplicates with matching IDs will be updated.`
    );
    if (!confirmed) {
      console.log("Save cancelled by the user.");
      console.groupEnd();
      return;
    }

    let nextProducts: Product[] = [];

    if (mode === 'replace') {
      console.log("Overwriting active products collection with sheet products...");
      nextProducts = [...sheetProducts];
    } else {
      console.log("Merging sheet products into the active products collection...");
      const merged = [...products];
      sheetProducts.forEach(sheetP => {
        const idx = merged.findIndex(p => p.id === sheetP.id);
        if (idx !== -1) {
          console.log(`Merging logic: Match found for ID "${sheetP.id}". Overwriting product "${merged[idx].name}" with sheet version "${sheetP.name}".`);
          merged[idx] = sheetP;
        } else {
          console.log(`Merging logic: No match found for ID "${sheetP.id}". Appending new product "${sheetP.name}".`);
          merged.push(sheetP);
        }
      });
      nextProducts = merged;
    }

    console.log("Updating parent state with new product list. Size:", nextProducts.length);
    console.log("Saving the new list of products to the system...");
    setProducts(nextProducts);

    if (triggerToast) triggerToast(`Exquisite collection updated successfully!`, 'success');
    setShowSheetsImport(false);
    setSheetProducts([]);
    setHasFetchedSheet(false);
    console.log("Sheets import panel closed. Staging state cleared.");
    console.groupEnd();
  };

  // Reset product form
  const resetProductForm = () => {
    setEditingProduct(null);
    setProdName('');
    setProdDesc('');
    setProdPrice(0);
    setProdStock(0);
    setProdCategory(categories[0]?.id || '');
    setProdImageUrl('');
    setProdAmazonUrl('');
    setProdWhatsappUrl('');
    setProdIsFeatured(false);
    setProdIsBestSeller(false);
    setProdIsNewArrival(false);
    setProdDetails('');
    setProdSpecs('');
    setProdDeliveryTime('');
    setProdReturnPolicy('');
    setProdAdditionalImages('');
    setShowProductForm(false);
  };

  const handleEditProductClick = (prod: Product) => {
    setEditingProduct(prod);
    setProdName(prod.name);
    setProdDesc(prod.description);
    setProdPrice(prod.price);
    setProdStock(prod.stock);
    setProdCategory(prod.category);
    setProdImageUrl(prod.imageUrl);
    setProdAmazonUrl(prod.buyOnAmazonUrl);
    setProdWhatsappUrl(prod.whatsappInquiryUrl);
    setProdIsFeatured(prod.isFeatured);
    setProdIsBestSeller(prod.isBestSeller);
    setProdIsNewArrival(prod.isNewArrival);
    setProdDetails(prod.details.join('\n'));
    setProdSpecs(Object.entries(prod.specifications).map(([k, v]) => `${k}:${v}`).join('\n'));
    setProdDeliveryTime(prod.deliveryTime || '');
    setProdReturnPolicy(prod.returnPolicy || '');
    setProdAdditionalImages((prod.additionalImages || []).join('\n'));
    setShowProductForm(true);
  };

  const [isImportingAmazon, setIsImportingAmazon] = useState(false);

  const handleImportAmazon = async () => {
    if (!prodAmazonUrl) {
      if (triggerToast) triggerToast('Please paste an Amazon Product Link first.', 'warning');
      return;
    }
    
    setIsImportingAmazon(true);
    if (triggerToast) triggerToast('Analyzing Amazon listing and extracting high-res photos...', 'info');

    try {
      const response = await fetch('/api/import-amazon', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('zen_token') || ''}`
        },
        body: JSON.stringify({ url: prodAmazonUrl })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to import from Amazon');
      }

      const data = await response.json();
      if (data.mainImage) {
        setProdImageUrl(data.mainImage);
      }
      if (data.additionalImages && data.additionalImages.length > 0) {
        setProdAdditionalImages(data.additionalImages.join('\n'));
      }
      
      if (triggerToast) {
        triggerToast(`Successfully fetched ${data.images?.length || 0} high-res photos from Amazon!`, 'success');
      }
    } catch (err: any) {
      console.error(err);
      if (triggerToast) triggerToast(err.message || 'Failed to fetch photos from Amazon.', 'warning');
    } finally {
      setIsImportingAmazon(false);
    }
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();

    // Parse specifications Key-Value
    const specMap: Record<string, string> = {};
    prodSpecs.split('\n').forEach((line) => {
      const parts = line.split(':');
      if (parts.length >= 2) {
        specMap[parts[0].trim()] = parts.slice(1).join(':').trim();
      }
    });

    // Fallback specifications if empty
    if (Object.keys(specMap).length === 0) {
      specMap['Origin'] = 'GUJ, INDIA';
      specMap['Material'] = 'Premium Brushed Metal & Timber';
    }

    const detailsArray = prodDetails.split('\n').map((d) => d.trim()).filter(Boolean);

    const additionalImagesArray = prodAdditionalImages
      .split('\n')
      .map((url) => url.trim())
      .filter((url) => isValidImageUrl(url));

    const productPayload: Product = {
      id: editingProduct ? editingProduct.id : String(Date.now()),
      name: prodName,
      description: prodDesc,
      price: Number(prodPrice),
      stock: Number(prodStock),
      category: prodCategory || categories[0]?.id || 'kitchen',
      imageUrl: isValidImageUrl(prodImageUrl)
        ? prodImageUrl.trim()
        : getImageFallback(prodName, prodCategory || categories[0]?.id || 'kitchen'),
      buyOnAmazonUrl: prodAmazonUrl || `https://www.amazon.com/s?k=${encodeURIComponent(prodName)}`,
      whatsappInquiryUrl: prodWhatsappUrl || `https://wa.me/917359292925?text=Hello%20Zenvaiya%20I%20am%20interested%20in%20the%20${encodeURIComponent(prodName)}`,
      isFeatured: prodIsFeatured,
      isBestSeller: prodIsBestSeller,
      isNewArrival: prodIsNewArrival,
      details: detailsArray.length > 0 ? detailsArray : ['Premium quality materials', 'Minimalist design aesthetic'],
      specifications: specMap,
      deliveryTime: prodDeliveryTime,
      returnPolicy: prodReturnPolicy,
      additionalImages: additionalImagesArray
    };

    if (editingProduct) {
      setProducts(products.map((p) => p.id === editingProduct.id ? productPayload : p));
    } else {
      setProducts([...products, productPayload]);
    }

    resetProductForm();
  };

  const handleDeleteProduct = (id: string) => {
    if (window.confirm('Are you sure you want to delete this exquisite remedy from the database?')) {
      setProducts(products.filter((p) => p.id !== id));
    }
  };

  // Quick inline update stock and price
  const handleQuickUpdate = (prodId: string) => {
    const nextPrice = quickPrices[prodId];
    const nextStock = quickStocks[prodId];

    setProducts(products.map((p) => {
      if (p.id === prodId) {
        return {
          ...p,
          price: nextPrice !== undefined ? nextPrice : p.price,
          stock: nextStock !== undefined ? nextStock : p.stock
        };
      }
      return p;
    }));

    // Clear buffer
    const priceBuf = { ...quickPrices };
    delete priceBuf[prodId];
    setQuickPrices(priceBuf);

    const stockBuf = { ...quickStocks };
    delete stockBuf[prodId];
    setQuickStocks(stockBuf);
  };

  // Category saving
  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName) return;

    const categoryPayload: Category = {
      id: editingCategory ? editingCategory.id : catName.toLowerCase().replace(/\s+/g, '-'),
      name: catName,
      description: catDesc,
      imageUrl: catImageUrl || 'https://images.unsplash.com/photo-1608248597481-496100c80836?auto=format&fit=crop&q=80&w=800'
    };

    if (editingCategory) {
      setCategories(categories.map((c) => c.id === editingCategory.id ? categoryPayload : c));
    } else {
      setCategories([...categories, categoryPayload]);
    }

    setEditingCategory(null);
    setCatName('');
    setCatDesc('');
    setCatImageUrl('');
    setShowCategoryForm(false);
  };

  const handleDeleteCategory = (catId: string) => {
    if (window.confirm(`Delete category "${catId}"? Products within this category will remain, but lose their grouping.`)) {
      setCategories(categories.filter((c) => c.id !== catId));
    }
  };

  // Banner saving
  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerTitle) return;

    const bannerPayload: Banner = {
      id: editingBanner ? editingBanner.id : String(Date.now()),
      title: bannerTitle,
      subtitle: bannerSubtitle,
      imageUrl: bannerImageUrl || 'https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&q=80&w=1200',
      link: bannerLink || '/categories',
      isActive: bannerIsActive
    };

    if (editingBanner) {
      setBanners(banners.map((b) => b.id === editingBanner.id ? bannerPayload : b));
    } else {
      setBanners([...banners, bannerPayload]);
    }

    setEditingBanner(null);
    setBannerTitle('');
    setBannerSubtitle('');
    setBannerImageUrl('');
    setBannerLink('');
    setBannerIsActive(true);
    setShowBannerForm(false);
  };

  const handleDeleteBanner = (id: string) => {
    if (window.confirm('Delete this home promotion banner?')) {
      setBanners(banners.filter((b) => b.id !== id));
    }
  };

  const handleDeleteMessage = (id: string) => {
    if (window.confirm('Archive/Delete this private customer inquiry?')) {
      setMessages(messages.filter((m) => m.id !== id));
    }
  };

  // Calculations for KPI Cards
  const lowStockCount = products.filter((p) => p.stock < 5).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 font-sans" id="admin-dashboard">
      
      {/* 1. Header with branding & security credentials */}
      <div className="flex flex-col md:flex-row items-center justify-between border-b border-stone-100 pb-6 gap-4">
        <div className="space-y-1 text-center md:text-left">
          <span className="text-[10px] tracking-[0.3em] text-brand-gold font-bold uppercase block flex items-center gap-1 justify-center md:justify-start">
            <Sparkles size={12} />
            <span>Authorized Merchants Only</span>
          </span>
          <h1 className="font-serif text-3xl text-brand-green-dark tracking-wide font-normal">
            Zenvaiya Artisan Console
          </h1>
        </div>

        <div className="flex items-center gap-3 text-xs bg-stone-100 px-4 py-2 rounded-full text-stone-600 border border-stone-200">
          <span className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" />
          <span>India Database: Online & Secure</span>
        </div>
      </div>



      {/* 2. Key Performance Indicators (KPI) Panel */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="admin-kpis">
        <div className="bg-white p-5 rounded-lg border border-stone-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-brand-green-light rounded-full text-brand-green-medium">
            <Package size={20} className="text-brand-gold" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">Total Remedies</p>
            <h3 className="font-serif text-2xl text-stone-800 font-medium">{products.length}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg border border-stone-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-brand-green-light rounded-full text-brand-green-medium">
            <Layers size={20} className="text-brand-gold" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">Categories</p>
            <h3 className="font-serif text-2xl text-stone-800 font-medium">{categories.length}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg border border-stone-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-brand-green-light rounded-full text-brand-green-medium">
            <Image size={20} className="text-brand-gold" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">Active Banners</p>
            <h3 className="font-serif text-2xl text-stone-800 font-medium">{banners.filter(b=>b.isActive).length}</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-lg border border-stone-100 shadow-xs flex items-center gap-4 relative">
          <div className="p-3 bg-brand-green-light rounded-full text-brand-green-medium">
            <MessageSquare size={20} className="text-brand-gold" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-stone-400 font-bold">Inquiries</p>
            <h3 className="font-serif text-2xl text-stone-800 font-medium">{messages.length}</h3>
          </div>
          {outOfStockCount > 0 && (
            <span className="absolute top-3 right-3 flex items-center gap-1 bg-red-50 text-red-600 text-[8px] font-semibold tracking-wider px-2 py-0.5 rounded border border-red-200 uppercase">
              <ShieldAlert size={10} />
              <span>{outOfStockCount} OUT OF STOCK</span>
            </span>
          )}
        </div>
      </section>

      {/* Store Insights Section */}
      <section className="bg-stone-50 border border-stone-200/60 rounded-xl p-5 sm:p-6" id="admin-store-insights">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-lg">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-brand-gold/10 text-brand-gold text-[9px] font-bold tracking-wider rounded font-mono uppercase">
                Active Telemetry
              </span>
              <span className="text-[10px] text-stone-400 font-mono">Live Visibility Engine</span>
            </div>
            <h2 className="font-serif text-lg text-brand-green-dark font-medium">Store Insights & Analytics</h2>
            <p className="text-xs text-stone-500 leading-relaxed font-light">
              High-level overview of unique visitor IDs tracked in client <code className="font-mono text-[10px] bg-stone-100 px-1 py-0.5 rounded">localStorage</code> sessions and total page views logged via the custom Zenvaiya analytics tracking system.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-4 shrink-0 items-center">
            {/* Unique Visitors */}
            <div className="bg-white px-5 py-4 rounded-lg border border-stone-200/60 shadow-xs min-w-[150px] space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold">Unique Visitors</span>
                <Users size={12} className="text-brand-gold" />
              </div>
              <h3 className="font-serif text-2xl text-brand-green-dark font-semibold">
                {loadingAnalytics ? (
                  <span className="text-xs text-stone-300 font-mono animate-pulse">...</span>
                ) : (
                  analyticsSummary?.totalUniqueVisitors ?? 0
                )}
              </h3>
              <p className="text-[8px] text-stone-400 font-mono uppercase">localStorage IDs</p>
            </div>

            {/* Total Pageviews */}
            <div className="bg-white px-5 py-4 rounded-lg border border-stone-200/60 shadow-xs min-w-[150px] space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold">Logged Pageviews</span>
                <Eye size={12} className="text-brand-gold" />
              </div>
              <h3 className="font-serif text-2xl text-brand-green-dark font-semibold">
                {loadingAnalytics ? (
                  <span className="text-xs text-stone-300 font-mono animate-pulse">...</span>
                ) : (
                  analyticsSummary?.totalPageviews ?? 0
                )}
              </h3>
              <p className="text-[8px] text-stone-400 font-mono uppercase">System Log Hits</p>
            </div>

            {/* Quick action button to tab */}
            {activeTab !== 'analytics' && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('analytics');
                  resetProductForm();
                  window.scrollTo({ top: 380, behavior: 'smooth' });
                }}
                className="px-4 py-3 bg-brand-green-dark hover:bg-brand-green-medium text-white text-[9px] uppercase font-bold tracking-widest rounded transition-all shadow-xs shrink-0 self-stretch flex items-center justify-center cursor-pointer border border-brand-green-dark"
              >
                Explore Stream
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. Tab Selectors */}
      <div className="border-b border-stone-200 overflow-x-auto scrollbar-none">
        <div className="flex space-x-6 min-w-max pb-1">
          {(['products', 'categories', 'banners', 'messages', 'reviews', 'pages', 'analytics'] as const).map((tab) => {
            let label = tab.charAt(0).toUpperCase() + tab.slice(1);
            if (tab === 'analytics') label = 'Visibility & Visitors';
            if (tab === 'pages') label = 'Page Content';
            if (tab === 'reviews') label = 'Product Reviews';
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); resetProductForm(); }}
                className={`pb-3 text-xs uppercase tracking-widest font-semibold transition-all relative ${
                  isActive ? 'text-brand-green-medium font-bold' : 'text-stone-400 hover:text-stone-700'
                }`}
              >
                <span>{label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-gold" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Active Tab Content Section */}
      <div className="bg-white rounded-lg border border-stone-100 shadow-xs p-6" id="admin-main-section">
        
        {/* TAB 1: PRODUCT MANAGEMENT */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            {/* Header toolbar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-stone-50 pb-4">
              <h2 className="font-serif text-xl text-brand-green-dark tracking-wide font-medium">Products Catalog</h2>
              {!showProductForm && !showSheetsImport && (
                isAdminUnlocked ? (
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => { setShowProductForm(true); setShowSheetsImport(false); }}
                      className="px-4 py-2.5 bg-brand-green-dark hover:bg-brand-green-medium text-white text-[10px] uppercase tracking-widest font-bold transition-all rounded shadow-md flex items-center gap-1.5 border border-brand-green-dark cursor-pointer animate-fade-in"
                    >
                      <Plus size={14} />
                      <span>Add New Product</span>
                    </button>
                    <button
                      onClick={() => { setShowSheetsImport(true); setShowProductForm(false); }}
                      className="px-4 py-2.5 bg-white hover:bg-stone-50 text-brand-green-dark text-[10px] uppercase tracking-widest font-bold transition-all rounded shadow-sm flex items-center gap-1.5 border border-stone-300 cursor-pointer animate-fade-in"
                    >
                      <FileText size={14} className="text-brand-gold" />
                      <span>Import from Google Sheets</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-700 rounded text-[10px] uppercase tracking-wider font-semibold animate-fade-in">
                    <Lock size={12} />
                    <span>Locked (Read-Only)</span>
                  </div>
                )
              )}
            </div>

            {/* PRODUCT ADD/EDIT FORM (INLINE MODE OVERLAY BOX) */}
            {showProductForm && (
              <form onSubmit={handleSaveProduct} className="bg-stone-50 p-6 rounded-lg border border-stone-200 space-y-6 animate-fade-in" id="product-crud-form">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <h3 className="font-serif text-lg text-brand-green-dark font-medium flex items-center gap-2">
                    <Sparkles size={16} className="text-brand-gold" />
                    <span>{editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Premium Product'}</span>
                  </h3>
                  <button type="button" onClick={resetProductForm} className="text-stone-400 hover:text-stone-700">
                    <X size={18} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Name field */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Product Name *</label>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="e.g. Aura Infusion Serum"
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none"
                    />
                  </div>

                  {/* Category dropdown */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Category *</label>
                    <select
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none cursor-pointer"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Price (Price update) */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Retail Price (Rs.) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={prodPrice}
                      onChange={(e) => setProdPrice(Number(e.target.value))}
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none"
                    />
                  </div>

                  {/* Stock (Stock update) */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Zenvaiya India Vault Stock Count *</label>
                    <input
                      type="number"
                      required
                      value={prodStock}
                      onChange={(e) => setProdStock(Number(e.target.value))}
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none"
                    />
                  </div>

                  {/* Image URL & Local Gallery Upload */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500 block">Product Image Source</label>
                      <button
                        type="button"
                        onClick={() => {
                          if (!prodName) {
                            if (triggerToast) triggerToast('Please enter a Product Name first to auto-generate a photo.', 'warning');
                            return;
                          }
                          const generated = getImageFallback(prodName, prodCategory || categories[0]?.id || 'kitchen');
                          setProdImageUrl(generated);
                          if (triggerToast) triggerToast(`✨ Beautiful lifestyle image suggested for "${prodName}"`, 'success');
                        }}
                        className="text-[9px] uppercase tracking-widest font-bold text-brand-gold hover:text-brand-green-medium flex items-center gap-1 transition-colors cursor-pointer"
                        title="Auto-fill with a professional lifestyle photo from Unsplash based on the product name"
                      >
                        <Sparkles size={11} className="animate-pulse text-brand-gold" />
                        <span>Auto-Generate Photo</span>
                      </button>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="flex-grow">
                        <input
                          type="text"
                          value={prodImageUrl}
                          onChange={(e) => setProdImageUrl(e.target.value)}
                          placeholder="Paste image web link or leave blank to auto-generate"
                          className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none font-mono text-stone-600"
                        />
                      </div>
                      <label className="shrink-0 flex items-center justify-center gap-2 px-4 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded text-xs font-semibold cursor-pointer border border-stone-300 transition-colors">
                        <Upload size={14} className="text-brand-gold" />
                        <span>Upload from Gallery</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (typeof reader.result === 'string') {
                                  setProdImageUrl(reader.result);
                                  if (triggerToast) triggerToast('Local image loaded successfully.', 'success');
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                    </div>

                    {/* Curated Presets Library Horizontal Selector */}
                    <div className="bg-stone-100/40 p-3 rounded-lg border border-stone-200/60 space-y-2">
                      <span className="text-[8px] uppercase tracking-wider font-bold text-stone-400 block">Or select a Premium Curated Preset (1-Click Apply)</span>
                      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-stone-200">
                        {CURATED_UNSPLASH_GALLERY.map((item, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setProdImageUrl(item.url);
                              if (triggerToast) triggerToast(`Applied curated image preset: ${item.name}`, 'success');
                            }}
                            className="flex-shrink-0 flex items-center gap-1.5 p-1 bg-white hover:bg-stone-50 border border-stone-200 hover:border-brand-gold/60 rounded transition-all duration-200 group text-left max-w-[160px]"
                          >
                            <img src={item.url} alt={item.name} className="h-7 w-7 object-cover rounded" referrerPolicy="no-referrer" />
                            <div className="overflow-hidden">
                              <p className="text-[8px] font-semibold text-stone-700 truncate leading-tight group-hover:text-brand-gold transition-colors">{item.name}</p>
                              <p className="text-[7px] text-stone-400 uppercase tracking-tight truncate">{item.category}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Always visible live preview so they can see the photo live in real-time */}
                    <div className="flex items-center gap-3 bg-stone-100/60 p-3 rounded border border-stone-200 mt-2">
                      <img 
                        src={prodImageUrl || getImageFallback(prodName || 'Kitchen', prodCategory || 'kitchen')} 
                        alt="Preview" 
                        className="h-14 w-14 object-cover rounded border border-stone-300 shadow-sm shrink-0" 
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getImageFallback(prodName || 'Kitchen', prodCategory || 'kitchen');
                        }}
                      />
                      <div className="flex-grow overflow-hidden">
                        <span className="text-[10px] text-brand-green-dark font-bold block uppercase tracking-wider">Live Product Photo Preview</span>
                        <span className="text-[8px] text-stone-500 font-mono truncate block">
                          {prodImageUrl ? prodImageUrl : `Auto-Fallback: ${getImageFallback(prodName || 'Kitchen', prodCategory || 'kitchen')}`}
                        </span>
                      </div>
                      {prodImageUrl && (
                        <button 
                          type="button" 
                          onClick={() => setProdImageUrl('')} 
                          className="text-[10px] text-red-500 uppercase font-bold tracking-widest hover:underline shrink-0 px-2 animate-fade-in"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Amazon link */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Amazon Purchase Link</label>
                      {prodAmazonUrl && (
                        <button
                          type="button"
                          disabled={isImportingAmazon}
                          onClick={handleImportAmazon}
                          className="text-[9px] uppercase tracking-widest font-bold text-brand-gold hover:text-brand-green-medium disabled:text-stone-400 flex items-center gap-1 transition-all cursor-pointer animate-fade-in"
                        >
                          {isImportingAmazon ? (
                            <>
                              <span className="inline-block w-2 h-2 border-2 border-brand-gold border-t-transparent rounded-full animate-spin"></span>
                              <span>Fetching...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles size={11} className="text-brand-gold animate-pulse" />
                              <span>Auto-Import Amazon Photos</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    <input
                      type="url"
                      value={prodAmazonUrl}
                      onChange={(e) => setProdAmazonUrl(e.target.value)}
                      placeholder="https://amazon.in/dp/... or https://amazon.com/..."
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none"
                    />
                  </div>

                  {/* WhatsApp Inquiry link */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">WhatsApp Inquiry Link</label>
                    <input
                      type="url"
                      value={prodWhatsappUrl}
                      onChange={(e) => setProdWhatsappUrl(e.target.value)}
                      placeholder="https://wa.me/..."
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none"
                    />
                  </div>

                  {/* Additional Product Images */}
                  <div className="space-y-1.5 md:col-span-2 bg-stone-50 p-4 rounded-lg border border-stone-200/60 my-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-brand-green-dark flex items-center gap-1.5">
                        <Image size={12} className="text-brand-gold" />
                        <span>Amazon-style Additional Product Photos (One URL per line)</span>
                      </label>
                      <span className="text-[8px] text-stone-400 font-mono font-semibold uppercase">Gallery Links</span>
                    </div>
                    <textarea
                      rows={3}
                      value={prodAdditionalImages}
                      onChange={(e) => setProdAdditionalImages(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-example-1...&#10;https://images.unsplash.com/photo-example-2..."
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none font-mono text-stone-600"
                    />
                    <p className="text-[9px] text-stone-400 leading-relaxed">
                      Enter additional high-resolution image links to populate the interactive photo gallery like an Amazon product listing page. If left blank, the system will automatically generate elegant matching fallbacks.
                    </p>
                  </div>

                  {/* Merits/Details */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Design Highlights (One per line)</label>
                    <textarea
                      rows={3}
                      value={prodDetails}
                      onChange={(e) => setProdDetails(e.target.value)}
                      placeholder="Brushed gold anodized metal&#10;Smart automatic sensor control"
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none resize-none"
                    />
                  </div>

                  {/* Technical Specifications */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500 block">
                      Technical Specifications (Format: Key:Value, one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={prodSpecs}
                      onChange={(e) => setProdSpecs(e.target.value)}
                      placeholder="Material:Brushed gold metal&#10;Power:24V DC / Smart USB-C&#10;Origin:Zenvaiya ateliers, India"
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none resize-none"
                    />
                  </div>

                  {/* Delivery Days & Returns editing */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Delivery Time (e.g. FedEx Express 3-5d)</label>
                    <input
                      type="text"
                      value={prodDeliveryTime}
                      onChange={(e) => setProdDeliveryTime(e.target.value)}
                      placeholder="FedEx Express 3-5d"
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Return Policy (e.g. Unused within 30d)</label>
                    <input
                      type="text"
                      value={prodReturnPolicy}
                      onChange={(e) => setProdReturnPolicy(e.target.value)}
                      placeholder="Unused within 30d"
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none"
                    />
                  </div>
                </div>

                {/* Status Toggles */}
                <div className="flex flex-wrap gap-6 pt-2 border-t border-stone-200 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-stone-600">
                    <input
                      type="checkbox"
                      checked={prodIsFeatured}
                      onChange={(e) => setProdIsFeatured(e.target.checked)}
                      className="accent-brand-gold"
                    />
                    <span>Highlight on Homepage (Featured)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer font-medium text-stone-600">
                    <input
                      type="checkbox"
                      checked={prodIsBestSeller}
                      onChange={(e) => setProdIsBestSeller(e.target.checked)}
                      className="accent-brand-gold"
                    />
                    <span>Flag as Best Seller</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer font-medium text-stone-600">
                    <input
                      type="checkbox"
                      checked={prodIsNewArrival}
                      onChange={(e) => setProdIsNewArrival(e.target.checked)}
                      className="accent-brand-gold"
                    />
                    <span>Flag as New Arrival</span>
                  </label>
                </div>

                {/* Action buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t border-stone-200">
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="px-4 py-2 bg-stone-200 hover:bg-stone-300 rounded text-xs uppercase tracking-widest font-bold text-stone-600 transition-colors"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-brand-green-dark hover:bg-brand-green-medium text-white rounded text-xs uppercase tracking-widest font-bold transition-all flex items-center gap-1"
                  >
                    <Save size={14} className="text-brand-gold" />
                    <span>Save Product</span>
                  </button>
                </div>
              </form>
            )}

            {/* GOOGLE SHEETS IMPORT PANEL */}
            {showSheetsImport && (
              <div className="bg-stone-50 p-6 rounded-lg border border-stone-200 space-y-6 animate-fade-in" id="google-sheets-import-panel">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <h3 className="font-serif text-lg text-brand-green-dark font-medium flex items-center gap-2">
                    <FileText size={18} className="text-brand-gold" />
                    <span>Import Remedies from Google Sheets</span>
                  </h3>
                  <button 
                    type="button" 
                    onClick={() => { setShowSheetsImport(false); setSheetProducts([]); setHasFetchedSheet(false); setSheetError(''); }} 
                    className="text-stone-400 hover:text-stone-700 cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                <p className="text-xs text-stone-600 leading-relaxed max-w-2xl font-light font-sans">
                  Directly populate your Zenvaiya catalog by connecting your Google Account. Please ensure your Google Sheet has headers like <strong className="font-semibold text-stone-800">Name</strong>, <strong className="font-semibold text-stone-800">Description</strong>, <strong className="font-semibold text-stone-800">Price</strong>, <strong className="font-semibold text-stone-800">Stock</strong>, and <strong className="font-semibold text-stone-800">Category</strong> in the first row.
                </p>

                {/* If running inside an iframe, offer the Open in New Tab bridge */}
                {typeof window !== 'undefined' && window.self !== window.top && (
                  <div className="bg-amber-50 border border-amber-200/80 p-4 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-sans shadow-xs" id="iframe-auth-notice">
                    <div className="space-y-1">
                      <span className="text-[10px] tracking-widest font-bold text-amber-800 uppercase block font-mono">⚠️ Browser Iframe Restriction detected</span>
                      <p className="text-xs text-amber-700 leading-relaxed max-w-xl font-light">
                        Modern web browsers block authentication popups inside preview iframes for security. To successfully sign in to your Google Account, please open this application in a separate tab.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.open(window.location.href, '_blank')}
                      className="shrink-0 flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded shadow-sm transition-colors cursor-pointer"
                    >
                      <ExternalLink size={14} />
                      <span>Open in New Tab</span>
                    </button>
                  </div>
                )}

                {/* Connection state */}
                <div className="bg-white p-4 rounded-lg border border-stone-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] tracking-widest font-bold text-stone-400 uppercase block">Connection Authority</span>
                    {accessTokenState ? (
                      <div className="flex items-center gap-2 text-emerald-700 font-semibold text-xs font-sans">
                        <span className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" />
                        <span>Google Account Linked & Authorized</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-amber-600 font-semibold text-xs font-sans">
                        <span className="h-2 w-2 bg-amber-400 rounded-full animate-pulse" />
                        <span>Authentication Required for Workspace Sheets</span>
                      </div>
                    )}
                  </div>

                  {!accessTokenState ? (
                    <button 
                      type="button"
                      onClick={handleSheetsAuth}
                      className="flex items-center gap-3 px-4 py-2.5 bg-white border border-stone-300 hover:border-stone-400 hover:bg-stone-50 text-stone-700 font-semibold text-xs rounded shadow-sm transition-all cursor-pointer font-sans"
                    >
                      <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-4 w-4 shrink-0">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                        <path fill="none" d="M0 0h48v48H0z"></path>
                      </svg>
                      <span>Sign in with Google</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSheetsAuth}
                      className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-600 text-[10px] uppercase tracking-wider font-semibold rounded border border-stone-200 transition-colors cursor-pointer font-sans"
                    >
                      Reconnect / Change Account
                    </button>
                  )}
                </div>

                {/* Form fields */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
                  <div className="md:col-span-2 space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Google Sheet URL or Spreadsheet ID</label>
                    <input
                      type="url"
                      disabled={!accessTokenState}
                      value={sheetUrl}
                      onChange={(e) => setSheetUrl(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/your-spreadsheet-id/edit"
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none font-mono text-stone-600 disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Sheet Tab Name (Optional)</label>
                    <input
                      type="text"
                      disabled={!accessTokenState}
                      value={sheetTabName}
                      onChange={(e) => setSheetTabName(e.target.value)}
                      placeholder="e.g. Sheet1 (defaults to first tab)"
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                {sheetError && (
                  <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-100 flex items-start gap-2.5 text-xs animate-fade-in font-sans">
                    <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-500" />
                    <div className="space-y-1">
                      <p className="font-bold">Google Sheets Extract Failed</p>
                      <p className="font-light">{sheetError}</p>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 border-t border-stone-200 pt-4 font-sans">
                  <button
                    type="button"
                    onClick={() => { setShowSheetsImport(false); setSheetProducts([]); setHasFetchedSheet(false); setSheetError(''); }}
                    className="px-4 py-2 bg-stone-200 hover:bg-stone-300 rounded text-xs uppercase tracking-widest font-bold text-stone-600 transition-colors cursor-pointer"
                  >
                    Discard
                  </button>
                  <button
                    type="button"
                    disabled={!accessTokenState || isFetchingSheet || !sheetUrl}
                    onClick={handleFetchSheet}
                    className="px-5 py-2 bg-brand-green-dark hover:bg-brand-green-medium disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed text-white rounded text-xs uppercase tracking-widest font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    {isFetchingSheet ? (
                      <>
                        <Loader2 size={14} className="animate-spin text-brand-gold font-bold" />
                        <span>Extracting Sheet Data...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw size={14} className="text-brand-gold" />
                        <span>Fetch Spreadsheet Data</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Extracted preview table */}
                {hasFetchedSheet && sheetProducts.length > 0 && (
                  <div className="pt-6 border-t border-stone-200 space-y-4 animate-fade-in font-sans">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <h4 className="font-serif text-base text-brand-green-dark font-medium flex items-center gap-2">
                          <Sparkles size={16} className="text-brand-gold" />
                          <span>Extracted Products Preview ({sheetProducts.length})</span>
                        </h4>
                        <p className="text-[11px] text-stone-400">Review mapped columns below before finalizing catalog update.</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveImportedProducts('append')}
                          className="px-4 py-2 bg-white hover:bg-stone-50 text-brand-green-dark text-xs uppercase tracking-widest font-bold rounded shadow-xs border border-stone-300 cursor-pointer"
                        >
                          Merge / Append Into Catalog
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveImportedProducts('replace')}
                          className="px-4 py-2 bg-brand-green-dark hover:bg-brand-green-medium text-white text-xs uppercase tracking-widest font-bold rounded shadow-md border border-brand-green-dark cursor-pointer flex items-center gap-1"
                        >
                          <Trash2 size={13} className="text-brand-gold" />
                          <span>Overwrite Entire Catalog</span>
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto max-h-80 border border-stone-200 rounded-lg">
                      <table className="min-w-full divide-y divide-stone-100 text-xs text-left bg-white">
                        <thead className="bg-stone-50 text-[10px] uppercase tracking-wider text-stone-400 font-bold sticky top-0 z-10">
                          <tr>
                            <th className="px-4 py-3">Product Name</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3 text-center">Retail Price (Rs.)</th>
                            <th className="px-4 py-3 text-center">Stock Count</th>
                            <th className="px-4 py-3">Highlight Description</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-50 font-sans">
                          {sheetProducts.map((prod, pIdx) => (
                            <tr key={pIdx} className="hover:bg-stone-50/50">
                              <td className="px-4 py-3 font-semibold text-brand-green-dark flex items-center gap-2">
                                <img src={prod.imageUrl} alt={prod.name} className="h-6 w-6 object-cover rounded border border-stone-200" referrerPolicy="no-referrer" />
                                <span className="truncate max-w-[150px]">{prod.name}</span>
                              </td>
                              <td className="px-4 py-3 uppercase tracking-wider font-mono text-[9px] text-stone-500">
                                {prod.category}
                              </td>
                              <td className="px-4 py-3 text-center font-semibold text-stone-700">
                                Rs. {prod.price}
                              </td>
                              <td className="px-4 py-3 text-center font-mono text-stone-600">
                                {prod.stock}
                              </td>
                              <td className="px-4 py-3 text-stone-400 italic truncate max-w-xs">
                                {prod.description}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* PRODUCTS LIST TABLE WITH INLINE PRICE/STOCK ADJUSTMENT */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-stone-100 text-xs text-left">
                <thead className="bg-stone-50 text-[10px] uppercase tracking-wider text-stone-400 font-bold">
                  <tr>
                    <th className="px-4 py-3">Product Details</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3 text-center">Retail Price (Rs.)</th>
                    <th className="px-4 py-3 text-center">Vault Stock</th>
                    <th className="px-4 py-3 text-center">Status Indicators</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50 bg-white">
                  {products.map((prod) => {
                    // Buffers for inline modification tracking
                    const activeInlinePrice = quickPrices[prod.id] !== undefined ? quickPrices[prod.id] : prod.price;
                    const activeInlineStock = quickStocks[prod.id] !== undefined ? quickStocks[prod.id] : prod.stock;
                    const hasChanged = quickPrices[prod.id] !== undefined || quickStocks[prod.id] !== undefined;

                    return (
                      <tr key={prod.id} className="hover:bg-stone-50/50 transition-colors">
                        
                        {/* Title & Image */}
                        <td className="px-4 py-3.5 flex items-center gap-3">
                          <img
                            src={prod.imageUrl}
                            alt={prod.name}
                            referrerPolicy="no-referrer"
                            onError={(e) => handleImageError(e, prod.name, prod.category)}
                            className="h-10 w-10 object-cover rounded border border-stone-200 shrink-0"
                          />
                          <div>
                            <p className="font-serif font-semibold text-brand-green-dark text-sm">{prod.name}</p>
                            <p className="text-[10px] text-stone-400 truncate max-w-xs">{prod.description}</p>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="px-4 py-3.5 text-stone-500 uppercase tracking-wider font-semibold text-[10px]">
                          {categories.find(c => c.id === prod.category)?.name || prod.category}
                        </td>

                        {/* Price (Price update inline inputs) */}
                        <td className="px-4 py-3.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <span className="text-stone-400">Rs.</span>
                            <input
                              type="number"
                              step="1"
                              disabled={!isAdminUnlocked}
                              className={`w-16 bg-stone-50 border border-stone-200 focus:border-brand-gold p-1 text-center rounded focus:outline-none font-semibold ${
                                !isAdminUnlocked ? 'cursor-not-allowed opacity-60 bg-stone-100' : ''
                              } ${
                                quickPrices[prod.id] !== undefined ? 'border-brand-gold text-brand-gold bg-amber-50/20' : 'text-stone-700'
                              }`}
                              value={activeInlinePrice}
                              onChange={(e) => setQuickPrices({ ...quickPrices, [prod.id]: Number(e.target.value) })}
                              aria-label={`Price of ${prod.name}`}
                            />
                          </div>
                        </td>

                        {/* Stock (Stock update inline inputs) */}
                        <td className="px-4 py-3.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <input
                              type="number"
                              disabled={!isAdminUnlocked}
                              className={`w-14 bg-stone-50 border border-stone-200 focus:border-brand-gold p-1 text-center rounded focus:outline-none font-mono ${
                                !isAdminUnlocked ? 'cursor-not-allowed opacity-60 bg-stone-100' : ''
                              } ${
                                quickStocks[prod.id] !== undefined ? 'border-brand-gold text-brand-gold bg-amber-50/20' : 
                                prod.stock === 0 ? 'bg-red-50 text-red-500 border-red-100 font-bold' : 'text-stone-700'
                              }`}
                              value={activeInlineStock}
                              onChange={(e) => setQuickStocks({ ...quickStocks, [prod.id]: Number(e.target.value) })}
                              aria-label={`Stock of ${prod.name}`}
                            />
                            {prod.stock === 0 && (
                              <span className="text-[8px] bg-red-100 text-red-700 font-bold p-0.5 rounded">OUT</span>
                            )}
                          </div>
                        </td>

                        {/* Status indicators */}
                        <td className="px-4 py-3.5 text-center">
                          <div className="flex flex-wrap items-center justify-center gap-1 text-[8px] uppercase font-bold tracking-wider">
                            {prod.isFeatured && (
                              <span className="bg-brand-green-light text-brand-green-medium px-1.5 py-0.5 rounded">Featured</span>
                            )}
                            {prod.isBestSeller && (
                              <span className="bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded">Best</span>
                            )}
                            {prod.isNewArrival && (
                              <span className="bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded">New</span>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3.5 text-right">
                          <div className="flex items-center justify-end space-x-1.5">
                            {/* Inline apply button */}
                            {hasChanged && isAdminUnlocked && (
                              <button
                                onClick={() => handleQuickUpdate(prod.id)}
                                className="p-1.5 bg-brand-gold text-brand-green-dark hover:bg-brand-green-medium hover:text-white rounded shadow-sm transition-colors cursor-pointer"
                                title="Apply Quick Changes"
                              >
                                <Check size={14} />
                              </button>
                            )}

                            {isAdminUnlocked ? (
                              <>
                                <button
                                  onClick={() => handleEditProductClick(prod)}
                                  className="p-1.5 text-stone-500 hover:text-brand-gold hover:bg-stone-50 rounded transition-colors cursor-pointer"
                                  title="Edit Details"
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(prod.id)}
                                  className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-stone-50 rounded transition-colors cursor-pointer"
                                  title="Delete Remedy"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </>
                            ) : (
                              <span className="text-[10px] text-stone-400 italic">Read-Only</span>
                            )}
                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: CATEGORY MANAGEMENT */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-stone-50 pb-4">
              <h2 className="font-serif text-xl text-brand-green-dark tracking-wide font-medium">Collections Directory</h2>
              {!showCategoryForm && (
                isAdminUnlocked ? (
                  <button
                    onClick={() => setShowCategoryForm(true)}
                    className="px-4 py-2.5 bg-brand-green-dark hover:bg-brand-green-medium text-white text-[10px] uppercase tracking-widest font-bold transition-all rounded shadow-md flex items-center gap-1.5 border border-brand-green-dark cursor-pointer animate-fade-in"
                  >
                    <Plus size={14} />
                    <span>Scribe New Collection</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-700 rounded text-[10px] uppercase tracking-wider font-semibold animate-fade-in">
                    <Lock size={12} />
                    <span>Locked (Read-Only)</span>
                  </div>
                )
              )}
            </div>

            {showCategoryForm && (
              <form onSubmit={handleSaveCategory} className="bg-stone-50 p-6 rounded-lg border border-stone-200 space-y-4 animate-fade-in">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <h3 className="font-serif text-base text-brand-green-dark font-medium">
                    {editingCategory ? `Modify Collection: ${editingCategory.name}` : 'Assemble New Collection'}
                  </h3>
                  <button type="button" onClick={() => setShowCategoryForm(false)} className="text-stone-400 hover:text-stone-700">
                    <X size={18} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Collection Name *</label>
                    <input
                      type="text"
                      required
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder="e.g. Fine Organics"
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500 block">Collection Cover Image</label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="flex-grow">
                        <input
                          type="text"
                          value={catImageUrl}
                          onChange={(e) => setCatImageUrl(e.target.value)}
                          placeholder="https://images.unsplash.com/... or Base64"
                          className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none"
                        />
                      </div>
                      <label className="shrink-0 flex items-center justify-center gap-2 px-4 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded text-xs font-semibold cursor-pointer border border-stone-300 transition-colors">
                        <Upload size={14} className="text-brand-gold" />
                        <span>Upload from Gallery</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (typeof reader.result === 'string') {
                                  setCatImageUrl(reader.result);
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                    </div>
                    {/* Always visible live cover preview */}
                    <div className="flex items-center gap-3 bg-stone-100/60 p-3 rounded border border-stone-200 mt-2">
                      <img 
                        src={catImageUrl || 'https://images.unsplash.com/photo-1608248597481-496100c80836?auto=format&fit=crop&q=80&w=800'} 
                        alt="Preview" 
                        className="h-14 w-14 object-cover rounded border border-stone-300 shadow-sm shrink-0" 
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1608248597481-496100c80836?auto=format&fit=crop&q=80&w=800';
                        }}
                      />
                      <div className="flex-grow overflow-hidden">
                        <span className="text-[10px] text-brand-green-dark font-bold block uppercase tracking-wider">Live Cover Preview</span>
                        <span className="text-[8px] text-stone-500 font-mono truncate block">
                          {catImageUrl ? catImageUrl : 'Using elegant default collection texture'}
                        </span>
                      </div>
                      {catImageUrl && (
                        <button 
                          type="button" 
                          onClick={() => setCatImageUrl('')} 
                          className="text-[10px] text-red-500 uppercase font-bold tracking-widest hover:underline shrink-0 px-2 animate-fade-in"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Philosophy / Description</label>
                    <textarea
                      rows={2}
                      value={catDesc}
                      onChange={(e) => setCatDesc(e.target.value)}
                      placeholder="Descriptions of the ritual and organic details..."
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => { setShowCategoryForm(false); setEditingCategory(null); }}
                    className="px-4 py-2 bg-stone-200 text-stone-600 rounded text-xs uppercase font-bold tracking-wider"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-brand-green-dark text-white rounded text-xs uppercase font-bold tracking-wider flex items-center gap-1"
                  >
                    <Check size={14} />
                    <span>Save Collection</span>
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => (
                <div key={cat.id} className="bg-stone-50 rounded-lg p-4 border border-stone-100 flex flex-col justify-between">
                  <div className="flex items-center gap-4">
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      referrerPolicy="no-referrer"
                      className="h-12 w-12 object-cover rounded border border-stone-200"
                    />
                    <div>
                      <h4 className="font-serif font-bold text-brand-green-dark text-sm">{cat.name}</h4>
                      <p className="text-[9px] tracking-wider text-stone-400 font-mono">ID: {cat.id}</p>
                    </div>
                  </div>
                  <p className="text-xs text-stone-500 font-light mt-3 leading-relaxed line-clamp-2">{cat.description}</p>
                  
                  <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-stone-200">
                    {isAdminUnlocked ? (
                      <>
                        <button
                          onClick={() => {
                            setEditingCategory(cat);
                            setCatName(cat.name);
                            setCatDesc(cat.description);
                            setCatImageUrl(cat.imageUrl);
                            setShowCategoryForm(true);
                          }}
                          className="text-stone-500 hover:text-brand-gold transition-colors text-[10px] uppercase font-bold tracking-wider cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="text-stone-400 hover:text-red-600 transition-colors text-[10px] uppercase font-bold tracking-wider cursor-pointer"
                        >
                          Delete
                        </button>
                      </>
                    ) : (
                      <span className="text-[10px] text-stone-400 italic">Read-Only View</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: BANNER MANAGEMENT */}
        {activeTab === 'banners' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-stone-50 pb-4">
              <h2 className="font-serif text-xl text-brand-green-dark tracking-wide font-medium">Homepage Promotions</h2>
              {!showBannerForm && (
                isAdminUnlocked ? (
                  <button
                    onClick={() => setShowBannerForm(true)}
                    className="px-4 py-2.5 bg-brand-green-dark hover:bg-brand-green-medium text-white text-[10px] uppercase tracking-widest font-bold transition-all rounded shadow-md flex items-center gap-1.5 border border-brand-green-dark cursor-pointer animate-fade-in"
                  >
                    <Plus size={14} />
                    <span>Drape New Banner</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-700 rounded text-[10px] uppercase tracking-wider font-semibold animate-fade-in">
                    <Lock size={12} />
                    <span>Locked (Read-Only)</span>
                  </div>
                )
              )}
            </div>

            {showBannerForm && (
              <form onSubmit={handleSaveBanner} className="bg-stone-50 p-6 rounded-lg border border-stone-200 space-y-4 animate-fade-in">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <h3 className="font-serif text-base text-brand-green-dark font-medium">
                    {editingBanner ? `Edit Promotion: ${editingBanner.title}` : 'Scribe New Promotion Banner'}
                  </h3>
                  <button type="button" onClick={() => setShowBannerForm(false)} className="text-stone-400 hover:text-stone-700">
                    <X size={18} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Banner Title *</label>
                    <input
                      type="text"
                      required
                      value={bannerTitle}
                      onChange={(e) => setBannerTitle(e.target.value)}
                      placeholder="e.g. Sanctuary of Calm"
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Destination Link Path *</label>
                    <input
                      type="text"
                      required
                      value={bannerLink}
                      onChange={(e) => setBannerLink(e.target.value)}
                      placeholder="e.g. /categories?category=skincare"
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500 block">Banner Cover Image</label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="flex-grow">
                        <input
                          type="text"
                          value={bannerImageUrl}
                          onChange={(e) => setBannerImageUrl(e.target.value)}
                          placeholder="https://images.unsplash.com/... or Base64"
                          className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none"
                        />
                      </div>
                      <label className="shrink-0 flex items-center justify-center gap-2 px-4 py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded text-xs font-semibold cursor-pointer border border-stone-300 transition-colors">
                        <Upload size={14} className="text-brand-gold" />
                        <span>Upload from Gallery</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (typeof reader.result === 'string') {
                                  setBannerImageUrl(reader.result);
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                    </div>
                    {bannerImageUrl && (
                      <div className="flex items-center gap-2 bg-stone-100/60 p-2 rounded border border-stone-200 mt-2">
                        <img src={bannerImageUrl} alt="Preview" className="h-10 w-10 object-cover rounded border border-stone-300" referrerPolicy="no-referrer" />
                        <span className="text-[10px] text-stone-500 truncate flex-grow">Banner Cover Loaded</span>
                        <button 
                          type="button" 
                          onClick={() => setBannerImageUrl('')} 
                          className="text-[10px] text-red-500 uppercase font-bold tracking-widest hover:underline animate-fade-in"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 flex items-center pt-4 pl-3">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-stone-600">
                      <input
                        type="checkbox"
                        checked={bannerIsActive}
                        onChange={(e) => setBannerIsActive(e.target.checked)}
                        className="accent-brand-gold"
                      />
                      <span>Active promotion status</span>
                    </label>
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Banner Subtitle / Copy *</label>
                    <textarea
                      rows={2}
                      required
                      value={bannerSubtitle}
                      onChange={(e) => setBannerSubtitle(e.target.value)}
                      placeholder="Craft details and promotion text..."
                      className="w-full bg-white border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => { setShowBannerForm(false); setEditingBanner(null); }}
                    className="px-4 py-2 bg-stone-200 text-stone-600 rounded text-xs uppercase font-bold tracking-wider"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-brand-green-dark text-white rounded text-xs uppercase font-bold tracking-wider flex items-center gap-1"
                  >
                    <Check size={14} />
                    <span>Save Banner</span>
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {banners.map((b) => (
                <div key={b.id} className="bg-stone-50 p-4 rounded-lg border border-stone-100 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-3">
                    <img
                      src={b.imageUrl}
                      alt={b.title}
                      referrerPolicy="no-referrer"
                      className="h-20 w-full object-cover rounded border border-stone-200"
                    />
                  </div>

                  <div className="md:col-span-6 space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-serif font-bold text-brand-green-dark text-sm">{b.title}</h4>
                      {b.isActive ? (
                        <span className="bg-brand-green-light text-brand-green-medium text-[8px] font-bold px-1.5 py-0.5 rounded border border-brand-green-medium/10">ACTIVE</span>
                      ) : (
                        <span className="bg-stone-200 text-stone-500 text-[8px] font-bold px-1.5 py-0.5 rounded">DRAFT</span>
                      )}
                    </div>
                    <p className="text-xs text-stone-500 font-light line-clamp-2 leading-relaxed">{b.subtitle}</p>
                    <p className="text-[10px] text-stone-400 font-mono">Link: {b.link}</p>
                  </div>

                  <div className="md:col-span-3 flex justify-end gap-3 border-t md:border-t-0 pt-3 md:pt-0 border-stone-200">
                    {isAdminUnlocked ? (
                      <>
                        <button
                          onClick={() => {
                            setEditingBanner(b);
                            setBannerTitle(b.title);
                            setBannerSubtitle(b.subtitle);
                            setBannerImageUrl(b.imageUrl);
                            setBannerLink(b.link);
                            setBannerIsActive(b.isActive);
                            setShowBannerForm(true);
                          }}
                          className="text-stone-500 hover:text-brand-gold text-[10px] uppercase font-bold tracking-wider transition-colors cursor-pointer"
                        >
                          Modify
                        </button>
                        <button
                          onClick={() => handleDeleteBanner(b.id)}
                          className="text-stone-400 hover:text-red-600 text-[10px] uppercase font-bold tracking-wider transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      </>
                    ) : (
                      <span className="text-[10px] text-stone-400 italic">Read-Only View</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: CUSTOMER INQUIRIES */}
        {activeTab === 'messages' && (
          <div className="space-y-6">
            <h2 className="font-serif text-xl text-brand-green-dark tracking-wide font-medium border-b border-stone-100 pb-3">
              Direct Customer Inquiries ({messages.length})
            </h2>

            {messages.length === 0 ? (
              <div className="py-16 text-center border border-dashed border-stone-200 rounded bg-stone-50 space-y-2">
                <MessageSquare className="mx-auto text-stone-300" size={32} />
                <h3 className="font-serif text-base text-stone-600">Archived Directory Empty</h3>
                <p className="text-xs text-stone-400">No customers have submitted consultation requests yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => (
                  <div key={msg.id} className="bg-stone-50 p-5 rounded-lg border border-stone-200 space-y-3 relative group">
                    {isAdminUnlocked && (
                      <button 
                        onClick={() => handleDeleteMessage(msg.id)}
                        className="absolute top-4 right-4 text-stone-400 hover:text-red-600 transition-colors p-1 hover:bg-white rounded cursor-pointer"
                        title="Archive Request"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs border-b border-stone-200 pb-2">
                      <div className="space-y-0.5">
                        <p className="font-semibold text-brand-green-dark font-serif text-sm">{msg.name}</p>
                        <p className="text-stone-400 font-light hover:text-brand-gold cursor-pointer">{msg.email}</p>
                      </div>
                      <span className="font-mono text-[10px] text-stone-400">{msg.date}</span>
                    </div>

                    <div className="space-y-1 text-xs">
                      <p className="font-semibold text-stone-700">Subject: <span className="font-normal text-stone-600">{msg.subject}</span></p>
                      <div className="bg-white p-3 rounded border border-stone-100 text-stone-600 leading-relaxed font-light whitespace-pre-wrap">
                        {msg.message}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: VISITOR & VISIBILITY ANALYTICS */}
        {activeTab === 'analytics' && (
          <AnalyticsView />
        )}

        {/* TAB 6: PRODUCT REVIEWS MANAGEMENT */}
        {activeTab === 'reviews' && (
          <div className="space-y-6" id="reviews-management-panel">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div className="space-y-1 text-left">
                <h2 className="font-serif text-xl text-brand-green-dark tracking-wide font-medium">Product Reviews Directory</h2>
                <p className="text-xs text-stone-500 font-light">Manage customer opinions, ratings, and testimonials published on products.</p>
              </div>
              <button
                onClick={fetchReviews}
                className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] uppercase tracking-widest font-bold transition-all rounded shadow-xs flex items-center gap-1 border border-stone-200"
              >
                <RefreshCw size={12} className="text-brand-gold" />
                <span>Reload Reviews</span>
              </button>
            </div>

            {loadingReviews ? (
              <div className="flex items-center justify-center gap-2 py-12 text-xs text-stone-400 font-mono">
                <Loader2 className="animate-spin text-brand-gold" size={16} />
                <span>Retrieving review records...</span>
              </div>
            ) : reviewsList.length === 0 ? (
              <div className="py-16 text-center border border-dashed border-stone-200 rounded bg-stone-50 space-y-2">
                <MessageSquare className="mx-auto text-stone-300" size={32} />
                <h3 className="font-serif text-base text-stone-600">Review Directory Empty</h3>
                <p className="text-xs text-stone-400">No customers have submitted reviews for products yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reviewsList.map((rev) => (
                  <div key={rev.id} className="bg-white p-5 rounded-lg border border-stone-100 shadow-xs space-y-3 relative group hover:border-brand-gold/30 transition-all">
                    <div className="flex items-start justify-between gap-2 border-b border-stone-50 pb-2">
                      <div className="space-y-1">
                        <p className="font-serif font-bold text-sm text-brand-green-dark">{rev.userName}</p>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star 
                              key={star} 
                              size={12} 
                              className={star <= rev.rating ? 'fill-brand-gold text-brand-gold' : 'text-stone-200'} 
                            />
                          ))}
                          <span className="text-[10px] text-stone-400 font-mono ml-1">({rev.rating}/5)</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                        {isAdminUnlocked ? (
                          <>
                            <button
                              onClick={() => {
                                setEditingReview(rev);
                                setEditReviewName(rev.userName);
                                setEditReviewRating(rev.rating);
                                setEditReviewText(rev.reviewText);
                              }}
                              className="p-1 text-stone-400 hover:text-brand-gold hover:bg-stone-50 rounded transition-colors"
                              title="Edit Review"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              onClick={() => handleDeleteReview(rev.id)}
                              className="p-1 text-stone-400 hover:text-red-600 hover:bg-stone-50 rounded transition-colors"
                              title="Delete Review"
                            >
                              <Trash2 size={13} />
                            </button>
                          </>
                        ) : (
                          <span className="text-[9px] text-stone-400 italic">Read-Only</span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-stone-600 leading-relaxed font-light italic">
                      "{rev.reviewText}"
                    </p>

                    <div className="flex justify-between items-center text-[10px] text-stone-400 font-mono pt-1">
                      <span>Review ID: #{rev.id}</span>
                      <span>Product Reference ID: {rev.productId}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Edit Review Modal/Popup overlay */}
            {editingReview && (
              <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="edit-review-modal">
                <div className="bg-white rounded-xl shadow-xl border border-stone-100 max-w-md w-full overflow-hidden">
                  <div className="bg-brand-green-dark text-white px-6 py-4 flex justify-between items-center">
                    <h3 className="font-serif text-base font-medium text-brand-gold flex items-center gap-2">
                      <Star size={16} className="fill-brand-gold text-brand-gold" />
                      <span>Edit Customer Review</span>
                    </h3>
                    <button 
                      onClick={() => setEditingReview(null)} 
                      className="text-stone-300 hover:text-white transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <form onSubmit={handleUpdateReview} className="p-6 space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500 block">Customer Name</label>
                      <input
                        type="text"
                        required
                        value={editReviewName}
                        onChange={(e) => setEditReviewName(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500 block mb-1">Star Rating (1 - 5)</label>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setEditReviewRating(star)}
                            className="p-1 hover:scale-110 transition-transform"
                          >
                            <Star 
                              size={24} 
                              className={star <= editReviewRating ? 'fill-brand-gold text-brand-gold' : 'text-stone-200'} 
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500 block">Review Text</label>
                      <textarea
                        rows={4}
                        required
                        value={editReviewText}
                        onChange={(e) => setEditReviewText(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none leading-relaxed resize-none"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                      <button
                        type="button"
                        onClick={() => setEditingReview(null)}
                        className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-600 rounded text-xs uppercase font-bold tracking-wider"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-brand-green-dark hover:bg-brand-green-medium text-white rounded text-xs uppercase font-bold tracking-wider flex items-center gap-1"
                      >
                        <Check size={14} className="text-brand-gold" />
                        <span>Save Changes</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 7: PAGE CONTENT MANAGEMENT (OUR STORY & CONTACT) */}
        {activeTab === 'pages' && (
          <div className="space-y-6" id="page-content-management-panel">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-stone-100 pb-4">
              <div className="space-y-1 text-left">
                <h2 className="font-serif text-xl text-brand-green-dark tracking-wide font-medium">Static Pages Customizer</h2>
                <p className="text-xs text-stone-500 font-light">Fine-tune general copywriting, sourcing credentials, design philosophies, coordinates, and FAQ collections.</p>
              </div>

              {/* Sub tabs switcher */}
              <div className="flex bg-stone-100 p-1 rounded-lg border border-stone-200">
                <button
                  onClick={() => setActiveSubPage('about')}
                  className={`px-4 py-1.5 rounded-md text-xs font-semibold tracking-wider transition-all ${
                    activeSubPage === 'about' 
                      ? 'bg-white text-brand-green-dark shadow-xs' 
                      : 'text-stone-500 hover:text-brand-green-dark'
                  }`}
                >
                  Our Story
                </button>
                <button
                  onClick={() => setActiveSubPage('contact')}
                  className={`px-4 py-1.5 rounded-md text-xs font-semibold tracking-wider transition-all ${
                    activeSubPage === 'contact' 
                      ? 'bg-white text-brand-green-dark shadow-xs' 
                      : 'text-stone-500 hover:text-brand-green-dark'
                  }`}
                >
                  Contact Us
                </button>
              </div>
            </div>

            {pagesLoading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-xs text-stone-400 font-mono">
                <Loader2 className="animate-spin text-brand-gold" size={16} />
                <span>Loading editor content from database...</span>
              </div>
            ) : (
              <div className="space-y-6 animate-fade-in">
                
                {/* Save header status */}
                <div className="bg-brand-green-light border border-brand-green-medium/10 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <FileText className="text-brand-gold shrink-0" size={18} />
                    <p className="text-xs text-brand-green-dark font-medium">
                      Modifying: <span className="font-serif font-bold underline">{activeSubPage === 'about' ? 'Our Story (About)' : 'Contact Us & FAQs'}</span>
                    </p>
                  </div>
                  {isAdminUnlocked ? (
                    <button
                      onClick={() => handleSavePageContent(activeSubPage)}
                      className="px-4 py-2 bg-brand-green-dark hover:bg-brand-green-medium text-white text-[10px] uppercase tracking-widest font-bold transition-all rounded shadow-md flex items-center justify-center gap-1.5 border border-brand-green-dark cursor-pointer shrink-0"
                    >
                      <Save size={12} className="text-brand-gold" />
                      <span>Commit Changes to Db</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-700 rounded text-[10px] uppercase tracking-wider font-semibold">
                      <Lock size={12} />
                      <span>Locked (Unlock below)</span>
                    </div>
                  )}
                </div>

                {/* SubPage A: About (Our Story) */}
                {activeSubPage === 'about' && (
                  <div className="space-y-6">
                    {/* Part 1: Hero Intro copywriting */}
                    <div className="bg-white p-6 rounded-lg border border-stone-100 shadow-xs space-y-4">
                      <h3 className="font-serif text-sm font-bold text-brand-green-dark border-b border-stone-50 pb-2 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-brand-gold" />
                        <span>Section 1: Hero Editorial Introduction</span>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Tagline</label>
                          <input
                            type="text"
                            disabled={!isAdminUnlocked}
                            value={aboutIntroTagline}
                            onChange={(e) => setAboutIntroTagline(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Main Title</label>
                          <input
                            type="text"
                            disabled={!isAdminUnlocked}
                            value={aboutIntroTitle}
                            onChange={(e) => setAboutIntroTitle(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Core Description</label>
                          <textarea
                            rows={3}
                            disabled={!isAdminUnlocked}
                            value={aboutIntroDesc}
                            onChange={(e) => setAboutIntroDesc(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none leading-relaxed resize-none disabled:opacity-75"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Part 2: Sourcing Ritual layout */}
                    <div className="bg-white p-6 rounded-lg border border-stone-100 shadow-xs space-y-4">
                      <h3 className="font-serif text-sm font-bold text-brand-green-dark border-b border-stone-50 pb-2 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-brand-gold" />
                        <span>Section 2: Sourcing Ritual & Material Purity</span>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Tagline</label>
                          <input
                            type="text"
                            disabled={!isAdminUnlocked}
                            value={aboutSourcingTagline}
                            onChange={(e) => setAboutSourcingTagline(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Main Title</label>
                          <input
                            type="text"
                            disabled={!isAdminUnlocked}
                            value={aboutSourcingTitle}
                            onChange={(e) => setAboutSourcingTitle(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Primary Paragraph</label>
                          <textarea
                            rows={2}
                            disabled={!isAdminUnlocked}
                            value={aboutSourcingDesc1}
                            onChange={(e) => setAboutSourcingDesc1(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none leading-relaxed resize-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Highlighted Quote</label>
                          <input
                            type="text"
                            disabled={!isAdminUnlocked}
                            value={aboutSourcingQuote}
                            onChange={(e) => setAboutSourcingQuote(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs italic text-brand-green-medium focus:outline-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Closing Paragraph</label>
                          <textarea
                            rows={2}
                            disabled={!isAdminUnlocked}
                            value={aboutSourcingDesc2}
                            onChange={(e) => setAboutSourcingDesc2(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none leading-relaxed resize-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Editorial Image URL</label>
                          <input
                            type="text"
                            disabled={!isAdminUnlocked}
                            value={aboutSourcingImage}
                            onChange={(e) => setAboutSourcingImage(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none disabled:opacity-75"
                          />
                          {aboutSourcingImage && (
                            <img src={aboutSourcingImage} alt="Sourcing preview" className="h-14 w-24 object-cover rounded mt-2 border border-stone-200" referrerPolicy="no-referrer" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Part 3: Sourcing Pillars Grid */}
                    <div className="bg-white p-6 rounded-lg border border-stone-100 shadow-xs space-y-4">
                      <h3 className="font-serif text-sm font-bold text-brand-green-dark border-b border-stone-50 pb-2 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-brand-gold" />
                        <span>Section 3: The Pillars of Zenvaiya</span>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Tagline</label>
                          <input
                            type="text"
                            disabled={!isAdminUnlocked}
                            value={aboutPillarsTagline}
                            onChange={(e) => setAboutPillarsTagline(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Main Title</label>
                          <input
                            type="text"
                            disabled={!isAdminUnlocked}
                            value={aboutPillarsTitle}
                            onChange={(e) => setAboutPillarsTitle(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none disabled:opacity-75"
                          />
                        </div>

                        {/* Pillar 1 */}
                        <div className="border border-stone-150 p-4 rounded-lg space-y-3 md:col-span-2">
                          <p className="text-[10px] uppercase tracking-wider font-bold text-brand-gold">Pillar #1: Aesthetic Craft</p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="sm:col-span-1 space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Pillar Title</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={aboutPillar1Title}
                                onChange={(e) => setAboutPillar1Title(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                            <div className="sm:col-span-2 space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Pillar Description</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={aboutPillar1Desc}
                                onChange={(e) => setAboutPillar1Desc(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Pillar 2 */}
                        <div className="border border-stone-150 p-4 rounded-lg space-y-3 md:col-span-2">
                          <p className="text-[10px] uppercase tracking-wider font-bold text-brand-gold">Pillar #2: Traceability</p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="sm:col-span-1 space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Pillar Title</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={aboutPillar2Title}
                                onChange={(e) => setAboutPillar2Title(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                            <div className="sm:col-span-2 space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Pillar Description</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={aboutPillar2Desc}
                                onChange={(e) => setAboutPillar2Desc(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Pillar 3 */}
                        <div className="border border-stone-150 p-4 rounded-lg space-y-3 md:col-span-2">
                          <p className="text-[10px] uppercase tracking-wider font-bold text-brand-gold">Pillar #3: Safety Standard</p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="sm:col-span-1 space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Pillar Title</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={aboutPillar3Title}
                                onChange={(e) => setAboutPillar3Title(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                            <div className="sm:col-span-2 space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Pillar Description</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={aboutPillar3Desc}
                                onChange={(e) => setAboutPillar3Desc(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Part 4: Design Engineering */}
                    <div className="bg-white p-6 rounded-lg border border-stone-100 shadow-xs space-y-4">
                      <h3 className="font-serif text-sm font-bold text-brand-green-dark border-b border-stone-50 pb-2 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-brand-gold" />
                        <span>Section 4: Materials Engineering Alchemy</span>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Tagline</label>
                          <input
                            type="text"
                            disabled={!isAdminUnlocked}
                            value={aboutEngTagline}
                            onChange={(e) => setAboutEngTagline(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Main Title</label>
                          <input
                            type="text"
                            disabled={!isAdminUnlocked}
                            value={aboutEngTitle}
                            onChange={(e) => setAboutEngTitle(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">First Paragraph</label>
                          <textarea
                            rows={2}
                            disabled={!isAdminUnlocked}
                            value={aboutEngDesc1}
                            onChange={(e) => setAboutEngDesc1(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none leading-relaxed resize-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Second Paragraph</label>
                          <textarea
                            rows={2}
                            disabled={!isAdminUnlocked}
                            value={aboutEngDesc2}
                            onChange={(e) => setAboutEngDesc2(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none leading-relaxed resize-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Engineering Hero Image URL</label>
                          <input
                            type="text"
                            disabled={!isAdminUnlocked}
                            value={aboutEngImage}
                            onChange={(e) => setAboutEngImage(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none disabled:opacity-75"
                          />
                          {aboutEngImage && (
                            <img src={aboutEngImage} alt="Engineering preview" className="h-14 w-24 object-cover rounded mt-2 border border-stone-200" referrerPolicy="no-referrer" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* SubPage B: Contact & FAQs */}
                {activeSubPage === 'contact' && (
                  <div className="space-y-6">
                    {/* Part 1: Intro */}
                    <div className="bg-white p-6 rounded-lg border border-stone-100 shadow-xs space-y-4">
                      <h3 className="font-serif text-sm font-bold text-brand-green-dark border-b border-stone-50 pb-2 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-brand-gold" />
                        <span>Section 1: Contact Page Header</span>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Tagline</label>
                          <input
                            type="text"
                            disabled={!isAdminUnlocked}
                            value={contactIntroTagline}
                            onChange={(e) => setContactIntroTagline(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Main Title</label>
                          <input
                            type="text"
                            disabled={!isAdminUnlocked}
                            value={contactIntroTitle}
                            onChange={(e) => setContactIntroTitle(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Main Paragraph</label>
                          <textarea
                            rows={3}
                            disabled={!isAdminUnlocked}
                            value={contactIntroDesc}
                            onChange={(e) => setContactIntroDesc(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none leading-relaxed resize-none disabled:opacity-75"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Part 2: Coordinates details */}
                    <div className="bg-white p-6 rounded-lg border border-stone-100 shadow-xs space-y-4">
                      <h3 className="font-serif text-sm font-bold text-brand-green-dark border-b border-stone-50 pb-2 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-brand-gold" />
                        <span>Section 2: Contact Coordinates (Atelier, Email, WhatsApp, Hours)</span>
                      </h3>
                      <div className="space-y-4">
                        {/* Atelier */}
                        <div className="border border-stone-150 p-4 rounded-lg space-y-3">
                          <p className="text-[10px] uppercase tracking-wider font-bold text-brand-green-dark">Coordinates #1: Physical Atelier Address</p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Block Title</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={contactAtelierTitle}
                                onChange={(e) => setContactAtelierTitle(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Address Line</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={contactAtelierAddress}
                                onChange={(e) => setContactAtelierAddress(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Support / Footer Line</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={contactAtelierSupport}
                                onChange={(e) => setContactAtelierSupport(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Email */}
                        <div className="border border-stone-150 p-4 rounded-lg space-y-3">
                          <p className="text-[10px] uppercase tracking-wider font-bold text-brand-green-dark">Coordinates #2: Digital Mailbox</p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Block Title</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={contactEmailTitle}
                                onChange={(e) => setContactEmailTitle(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Email Address</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={contactEmailAddress}
                                onChange={(e) => setContactEmailAddress(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Response Speed Copy</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={contactEmailResponse}
                                onChange={(e) => setContactEmailResponse(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                          </div>
                        </div>

                        {/* WhatsApp */}
                        <div className="border border-stone-150 p-4 rounded-lg space-y-3">
                          <p className="text-[10px] uppercase tracking-wider font-bold text-brand-green-dark">Coordinates #3: Interactive WhatsApp Connection</p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Block Title</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={contactWhatsappTitle}
                                onChange={(e) => setContactWhatsappTitle(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Contact Number Display</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={contactWhatsappNumber}
                                onChange={(e) => setContactWhatsappNumber(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Direct WhatsApp Action Link</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={contactWhatsappLink}
                                onChange={(e) => setContactWhatsappLink(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Studio Hours */}
                        <div className="border border-stone-150 p-4 rounded-lg space-y-3">
                          <p className="text-[10px] uppercase tracking-wider font-bold text-brand-green-dark">Coordinates #4: Studio Operating Hours</p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Block Title</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={contactHoursTitle}
                                onChange={(e) => setContactHoursTitle(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Schedule Line</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={contactHoursSchedule}
                                onChange={(e) => setContactHoursSchedule(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase tracking-widest font-bold text-stone-400">Closed/Holiday Notes</label>
                              <input
                                type="text"
                                disabled={!isAdminUnlocked}
                                value={contactHoursNote}
                                onChange={(e) => setContactHoursNote(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 p-2.5 rounded text-xs focus:outline-none disabled:opacity-75"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Part 3: Bespoke */}
                    <div className="bg-white p-6 rounded-lg border border-stone-100 shadow-xs space-y-4">
                      <h3 className="font-serif text-sm font-bold text-brand-green-dark border-b border-stone-50 pb-2 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-brand-gold" />
                        <span>Section 3: Bespoke Customization Callout Banner</span>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Banner Title</label>
                          <input
                            type="text"
                            disabled={!isAdminUnlocked}
                            value={contactBespokeTitle}
                            onChange={(e) => setContactBespokeTitle(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none disabled:opacity-75"
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Banner Paragraph</label>
                          <textarea
                            rows={2}
                            disabled={!isAdminUnlocked}
                            value={contactBespokeDesc}
                            onChange={(e) => setContactBespokeDesc(e.target.value)}
                            className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none leading-relaxed resize-none disabled:opacity-75"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Part 4: Interactive FAQ List */}
                    <div className="bg-white p-6 rounded-lg border border-stone-100 shadow-xs space-y-4">
                      <div className="flex justify-between items-center border-b border-stone-50 pb-2">
                        <h3 className="font-serif text-sm font-bold text-brand-green-dark flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-brand-gold" />
                          <span>Section 4: Interactive FAQs List ({contactFaqs.length})</span>
                        </h3>
                        {isAdminUnlocked && (
                          <button
                            type="button"
                            onClick={handleAddFaq}
                            className="px-3 py-1 bg-brand-green-light hover:bg-brand-green-medium hover:text-white text-brand-green-medium border border-brand-green-medium/20 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                          >
                            <Plus size={12} />
                            <span>Add FAQ</span>
                          </button>
                        )}
                      </div>

                      {contactFaqs.length === 0 ? (
                        <p className="text-xs text-stone-400 italic text-center py-4">No FAQs added yet. Press 'Add FAQ' above to create one.</p>
                      ) : (
                        <div className="space-y-4">
                          {contactFaqs.map((faq, idx) => (
                            <div key={idx} className="border border-stone-150 p-4 rounded-lg bg-stone-50/50 space-y-3 relative group">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] uppercase font-mono text-stone-400 font-bold">FAQ Item #{idx + 1}</span>
                                {isAdminUnlocked && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveFaq(idx)}
                                    className="text-[10px] text-red-500 uppercase font-bold tracking-widest hover:underline hover:text-red-700"
                                  >
                                    Remove
                                  </button>
                                )}
                              </div>

                              <div className="space-y-2">
                                <div className="space-y-1">
                                  <label className="text-[9px] uppercase tracking-widest font-bold text-stone-500">Question</label>
                                  <input
                                    type="text"
                                    disabled={!isAdminUnlocked}
                                    value={faq.q}
                                    onChange={(e) => handleUpdateFaq(idx, 'q', e.target.value)}
                                    className="w-full bg-white border border-stone-200 p-2 rounded text-xs focus:outline-none disabled:opacity-75"
                                    placeholder="e.g. Do you ship internationally?"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[9px] uppercase tracking-widest font-bold text-stone-500">Answer</label>
                                  <textarea
                                    rows={2}
                                    disabled={!isAdminUnlocked}
                                    value={faq.a}
                                    onChange={(e) => handleUpdateFaq(idx, 'a', e.target.value)}
                                    className="w-full bg-white border border-stone-200 p-2 rounded text-xs focus:outline-none leading-relaxed resize-none disabled:opacity-75"
                                    placeholder="Provide answer details..."
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Bottom Trigger Save */}
                {isAdminUnlocked && (
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => handleSavePageContent(activeSubPage)}
                      className="px-6 py-3 bg-brand-green-dark hover:bg-brand-green-medium text-white text-xs font-semibold uppercase tracking-[0.2em] transition-all rounded shadow-md flex items-center justify-center gap-2 border border-brand-green-dark cursor-pointer text-center"
                    >
                      <Save size={14} className="text-brand-gold animate-pulse" />
                      <span>Save Entire {activeSubPage === 'about' ? 'Story' : 'Contact'} Form</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Relocated Security Passcode Banner at the Absolute Bottom */}
        <div className="bg-stone-50 border border-stone-200 rounded-xl p-5 sm:p-6 mt-12 flex flex-col md:flex-row items-center justify-between gap-6" id="admin-security-passcode-banner">
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-full shrink-0 ${isAdminUnlocked ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-amber-50 text-amber-600 border border-amber-200'}`}>
              {isAdminUnlocked ? <Unlock size={22} /> : <Lock size={22} />}
            </div>
            <div className="space-y-1 text-left">
              <h3 className="font-serif text-base text-brand-green-dark font-medium flex items-center gap-2">
                <span>{isAdminUnlocked ? 'Master Admin Unlocked' : 'Reviewer (Read-Only) Mode'}</span>
              </h3>
              <p className="text-xs text-stone-500 max-w-xl leading-relaxed font-light">
                {isAdminUnlocked 
                  ? 'Authorized Access Granted. You possess full administrative credentials to create products, delete inventory, alter collections, and adjust prices.' 
                  : 'Unauthorized view. You are currently browsing the artisan catalog in read-only mode. Enter the Master Passcode to unlock editing permissions.'}
              </p>
            </div>
          </div>

          {!isAdminUnlocked ? (
            <form onSubmit={handleUnlock} className="w-full md:w-auto flex flex-col sm:flex-row gap-2">
              <div className="relative w-full sm:w-auto">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError('');
                  }}
                  placeholder="Enter master passcode..."
                  className="w-full sm:w-56 bg-white border border-stone-200 focus:border-brand-gold px-3.5 py-2.5 rounded text-xs focus:outline-none placeholder:text-stone-300"
                />
                {passwordError && (
                  <p className="absolute -bottom-5 left-1 text-[9px] text-red-500 italic font-medium">{passwordError}</p>
                )}
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-brand-green-dark hover:bg-brand-green-medium text-white text-[10px] uppercase tracking-widest font-bold rounded shadow transition-colors flex items-center justify-center gap-1.5 border border-brand-green-dark cursor-pointer"
              >
                <Unlock size={12} className="text-brand-gold" />
                <span>Unlock editing</span>
              </button>
            </form>
          ) : (
            <button
              onClick={handleLock}
              className="w-full md:w-auto px-5 py-2.5 bg-stone-100 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-stone-600 text-[10px] uppercase tracking-widest font-bold rounded border border-stone-200 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Lock size={12} />
              <span>Lock Console</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
