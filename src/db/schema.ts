import { pgTable, serial, text, doublePrecision, integer, boolean, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Define the 'users' table.
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Define 'categories' table
export const categories = pgTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull(),
});

// Define 'products' table
export const products = pgTable('products', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  price: doublePrecision('price').notNull(),
  stock: integer('stock').notNull(),
  category: text('category').notNull(),
  imageUrl: text('image_url').notNull(),
  buyOnAmazonUrl: text('buy_on_amazon_url').notNull(),
  whatsappInquiryUrl: text('whatsapp_inquiry_url').notNull(),
  isFeatured: boolean('is_featured').default(false).notNull(),
  isBestSeller: boolean('is_best_seller').default(false).notNull(),
  isNewArrival: boolean('is_new_arrival').default(false).notNull(),
  details: text('details').array(),
  specifications: jsonb('specifications').notNull(),
  deliveryTime: text('delivery_time'),
  returnPolicy: text('return_policy'),
  additionalImages: text('additional_images').array(),
});

// Define 'banners' table
export const banners = pgTable('banners', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull(),
  imageUrl: text('image_url').notNull(),
  link: text('link').notNull(),
  isActive: boolean('is_active').default(true).notNull(),
});

// Define 'contact_messages' table
export const contactMessages = pgTable('contact_messages', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  date: text('date').notNull(),
});

// Define 'reviews' table
export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  productId: text('product_id').notNull(),
  userUid: text('user_uid').notNull(),
  userName: text('user_name').notNull(),
  userEmail: text('user_email').notNull(),
  rating: integer('rating').notNull(),
  reviewText: text('review_text').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Define 'page_views' table
export const pageViews = pgTable('page_views', {
  id: serial('id').primaryKey(),
  route: text('route').notNull(),
  visitorId: text('visitor_id').notNull(),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  referrer: text('referrer'),
  userAgent: text('user_agent'),
});

// Define 'page_contents' table
export const pageContents = pgTable('page_contents', {
  id: text('id').primaryKey(), // 'about' or 'contact'
  content: jsonb('content').notNull(),
});

