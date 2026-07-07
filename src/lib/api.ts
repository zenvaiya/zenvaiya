import { Product, Category, Banner, ContactMessage, ProductReview } from '../types.ts';

// Helper to construct headers with Bearer token
const getHeaders = (token?: string) => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  // Sync authenticated user with DB
  syncUser: async (token: string) => {
    const res = await fetch('/api/users/sync', {
      method: 'POST',
      headers: getHeaders(token),
    });
    if (!res.ok) throw new Error('Failed to sync user session');
    return res.json();
  },

  // Products API
  getProducts: async (): Promise<Product[]> => {
    const res = await fetch('/api/products');
    if (!res.ok) throw new Error('Failed to fetch products');
    return res.json();
  },

  createProduct: async (product: Omit<Product, 'id'> & { id: string }, token: string): Promise<Product> => {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(product),
    });
    if (!res.ok) throw new Error('Failed to create product');
    return res.json();
  },

  updateProduct: async (id: string, product: Product, token: string): Promise<Product> => {
    const res = await fetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: getHeaders(token),
      body: JSON.stringify(product),
    });
    if (!res.ok) throw new Error('Failed to update product');
    return res.json();
  },

  deleteProduct: async (id: string, token: string): Promise<void> => {
    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: getHeaders(token),
    });
    if (!res.ok) throw new Error('Failed to delete product');
  },

  // Categories API
  getCategories: async (): Promise<Category[]> => {
    const res = await fetch('/api/categories');
    if (!res.ok) throw new Error('Failed to fetch collections');
    return res.json();
  },

  createCategory: async (category: Category, token: string): Promise<Category> => {
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(category),
    });
    if (!res.ok) throw new Error('Failed to create collection');
    return res.json();
  },

  updateCategory: async (id: string, category: Category, token: string): Promise<Category> => {
    const res = await fetch(`/api/categories/${id}`, {
      method: 'PUT',
      headers: getHeaders(token),
      body: JSON.stringify(category),
    });
    if (!res.ok) throw new Error('Failed to update collection');
    return res.json();
  },

  deleteCategory: async (id: string, token: string): Promise<void> => {
    const res = await fetch(`/api/categories/${id}`, {
      method: 'DELETE',
      headers: getHeaders(token),
    });
    if (!res.ok) throw new Error('Failed to delete collection');
  },

  // Banners API
  getBanners: async (): Promise<Banner[]> => {
    const res = await fetch('/api/banners');
    if (!res.ok) throw new Error('Failed to fetch active promotions');
    return res.json();
  },

  createBanner: async (banner: Banner, token: string): Promise<Banner> => {
    const res = await fetch('/api/banners', {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(banner),
    });
    if (!res.ok) throw new Error('Failed to create promotion banner');
    return res.json();
  },

  updateBanner: async (id: string, banner: Banner, token: string): Promise<Banner> => {
    const res = await fetch(`/api/banners/${id}`, {
      method: 'PUT',
      headers: getHeaders(token),
      body: JSON.stringify(banner),
    });
    if (!res.ok) throw new Error('Failed to update promotion banner');
    return res.json();
  },

  deleteBanner: async (id: string, token: string): Promise<void> => {
    const res = await fetch(`/api/banners/${id}`, {
      method: 'DELETE',
      headers: getHeaders(token),
    });
    if (!res.ok) throw new Error('Failed to delete promotion');
  },

  // Messages API
  getMessages: async (token: string): Promise<ContactMessage[]> => {
    const res = await fetch('/api/messages', {
      headers: getHeaders(token),
    });
    if (!res.ok) throw new Error('Failed to fetch messages');
    return res.json();
  },

  createMessage: async (message: ContactMessage): Promise<ContactMessage> => {
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(message),
    });
    if (!res.ok) throw new Error('Failed to submit client inquiry');
    return res.json();
  },

  // Reviews API
  getReviews: async (productId: string): Promise<ProductReview[]> => {
    const res = await fetch(`/api/products/${productId}/reviews`);
    if (!res.ok) throw new Error('Failed to fetch product reviews');
    return res.json();
  },

  createReview: async (productId: string, review: { rating: number; reviewText: string; userName?: string }, token: string): Promise<ProductReview> => {
    const res = await fetch(`/api/products/${productId}/reviews`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(review),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to submit review');
    }
    return res.json();
  },

  // Analytics API
  logPageView: async (route: string, visitorId: string, referrer?: string): Promise<void> => {
    try {
      await fetch('/api/analytics/pageview', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ route, visitorId, referrer }),
      });
    } catch (err) {
      console.warn('Failed to log page view:', err);
    }
  },

  getAnalyticsSummary: async (): Promise<any> => {
    const res = await fetch('/api/analytics/summary');
    if (!res.ok) throw new Error('Failed to fetch analytics summary');
    return res.json();
  },
};
