/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  imageUrl: string;
  buyOnAmazonUrl: string;
  whatsappInquiryUrl: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  details: string[];
  specifications: {
    [key: string]: string;
  };
  deliveryTime?: string;
  returnPolicy?: string;
  additionalImages?: string[];
}

export interface Category {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  link: string;
  isActive: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
}

export interface ProductReview {
  id: number;
  productId: string;
  userUid: string;
  userName: string;
  userEmail: string;
  rating: number;
  reviewText: string;
  createdAt: string;
}
