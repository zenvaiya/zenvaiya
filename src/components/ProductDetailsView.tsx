/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { Product, ProductReview } from '../types';
import { ArrowLeft, ShoppingCart, Send, ShieldCheck, Truck, RotateCcw, AlertTriangle, Sparkles, Check, Heart, Star, User } from 'lucide-react';
import { handleImageError, getProductGallery } from '../lib/imageHelper';
import { api } from '../lib/api';

interface ProductDetailsViewProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product) => void;
  allProducts: Product[];
  onSelectProduct: (product: Product) => void;
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
  user: any;
  onSignIn: () => Promise<void>;
}

export default function ProductDetailsView({
  product,
  onBack,
  onAddToCart,
  allProducts,
  onSelectProduct,
  wishlist,
  onToggleWishlist,
  user,
  onSignIn
}: ProductDetailsViewProps) {
  const [added, setAdded] = useState(false);
  const gallery = getProductGallery(product);
  const [activeImage, setActiveImage] = useState(product.imageUrl);

  useEffect(() => {
    setActiveImage(product.imageUrl);
  }, [product]);

  // Product Reviews States
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [newRating, setNewRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [newReviewText, setNewReviewText] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Load reviews for the current product
  useEffect(() => {
    let active = true;
    async function fetchProductReviews() {
      setLoadingReviews(true);
      try {
        const data = await api.getReviews(product.id);
        if (active) {
          setReviews(data);
        }
      } catch (err) {
        console.error("Failed to load reviews:", err);
      } finally {
        if (active) {
          setLoadingReviews(false);
        }
      }
    }
    fetchProductReviews();
    return () => { active = false; };
  }, [product.id]);

  // Handle Review Submission
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim()) {
      setReviewError("Please write a review comment.");
      return;
    }
    
    setSubmittingReview(true);
    setReviewError(null);
    setReviewSuccess(false);

    try {
      const token = localStorage.getItem('zen_token') || '';
      const addedReview = await api.createReview(product.id, {
        rating: newRating,
        reviewText: newReviewText,
        userName: user?.displayName || undefined,
      }, token);

      setReviews(prev => [addedReview, ...prev]);
      setNewReviewText('');
      setNewRating(5);
      setReviewSuccess(true);
      setTimeout(() => setReviewSuccess(false), 5000);
    } catch (err: any) {
      console.error(err);
      setReviewError(err.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  // Calculate Average Rating
  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / reviews.length;
  }, [reviews]);

  // Star rendering helper
  const renderStars = (
    rating: number,
    interactive: boolean = false,
    hoverVal: number | null = null,
    onStarClick?: (r: number) => void,
    onStarMouseEnter?: (r: number) => void,
    onStarMouseLeave?: () => void
  ) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => {
          const displayRating = hoverVal !== null ? hoverVal : rating;
          const isFilled = star <= displayRating;
          return (
            <button
              key={star}
              type="button"
              disabled={!interactive}
              onClick={() => onStarClick && onStarClick(star)}
              onMouseEnter={() => onStarMouseEnter && onStarMouseEnter(star)}
              onMouseLeave={() => onStarMouseLeave && onStarMouseLeave()}
              className={`${interactive ? "cursor-pointer hover:scale-110 transition-all" : "cursor-default"}`}
              aria-label={`Rate ${star} out of 5 stars`}
            >
              <Star
                size={interactive ? 24 : 14}
                className={`${
                  isFilled
                    ? "fill-brand-gold text-brand-gold"
                    : "text-stone-300 fill-none"
                }`}
              />
            </button>
          );
        })}
      </div>
    );
  };

  // Cross-sell recommendations (filter same category, excluding active product, limited to 3)
  const relatedProducts = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const handleAdd = () => {
    onAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16 font-sans animate-fade-in" id="product-details-view">
      
      {/* 1. Breadcrumbs / Navigation Back */}
      <div className="flex items-center justify-between border-b border-stone-100 pb-4">
        <button
          onClick={onBack}
          className="group flex items-center gap-2 text-xs uppercase tracking-widest text-stone-500 hover:text-brand-gold transition-colors font-semibold"
          id="product-back-btn"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Collection</span>
        </button>
        <span className="text-[10px] tracking-wider text-stone-400 font-mono">
          Zenvaiya Registry // ID: #{product.id}
        </span>
      </div>

      {/* 2. Main Product Info Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Column: Premium Amazon-style Gallery */}
        <div className="lg:col-span-6 flex flex-col md:flex-row gap-4" id="amazon-gallery-container">
          
          {/* Thumbnails list */}
          <div className="order-2 md:order-1 flex md:flex-col gap-2.5 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0 scrollbar-none shrink-0" id="product-thumbnails-list">
            {gallery.map((imgUrl, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setActiveImage(imgUrl)}
                onMouseEnter={() => setActiveImage(imgUrl)} // Amazon swaps on hover too!
                className={`w-14 h-14 rounded-md overflow-hidden border-2 bg-stone-50 transition-all focus:outline-none shrink-0 ${
                  activeImage === imgUrl 
                    ? 'border-brand-gold shadow-sm ring-1 ring-brand-gold scale-102' 
                    : 'border-stone-200 hover:border-stone-400'
                }`}
                aria-label={`View photo ${index + 1}`}
              >
                <img
                  src={imgUrl}
                  alt={`${product.name} gallery ${index + 1}`}
                  referrerPolicy="no-referrer"
                  onError={(e) => handleImageError(e, product.name, product.category)}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>

          {/* Main Active Image Display */}
          <div className="order-1 md:order-2 flex-grow relative aspect-square rounded-xl bg-stone-50 border border-stone-100 overflow-hidden shadow-sm group">
            <img
              src={activeImage || product.imageUrl}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={(e) => handleImageError(e, product.name, product.category)}
              className="w-full h-full object-cover transition-all duration-700 hover:scale-105"
            />
            {/* Overlay indicators */}
            <div className="absolute top-4 left-4 flex flex-col gap-1.5">
              {product.isFeatured && (
                <span className="bg-brand-green-dark text-white text-[8px] font-bold tracking-widest px-3 py-1 uppercase rounded-full border border-brand-gold/30">
                  Featured
                </span>
              )}
              {product.isBestSeller && (
                <span className="bg-brand-gold text-brand-green-dark text-[8px] font-bold tracking-widest px-3 py-1 uppercase rounded-full">
                  Best Seller
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Descriptions & Actions */}
        <div className="lg:col-span-6 space-y-8 flex flex-col justify-between">
          
          <div className="space-y-6">
            {/* Header info */}
            <div className="space-y-2">
              <span className="text-[10px] tracking-[0.25em] text-brand-gold font-bold uppercase block">
                {product.category.replace('_', ' ')} Collection
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl text-brand-green-dark tracking-wide font-normal">
                {product.name}
              </h1>

              {/* Star Rating Average Summary */}
              <div className="flex items-center gap-2.5 py-0.5">
                {renderStars(Math.round(averageRating))}
                <span className="text-xs text-stone-500 font-mono">
                  {reviews.length > 0 ? (
                    <span>{averageRating.toFixed(1)} / 5.0 ({reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'})</span>
                  ) : (
                    <span className="text-[10px] uppercase tracking-wider text-stone-400">No reviews yet</span>
                  )}
                </span>
              </div>
              
              {/* Price & Stock status */}
              <div className="flex items-center gap-4 pt-2">
                <span className="font-serif text-2xl text-brand-green-dark font-medium">
                  Rs. {product.price.toFixed(2)}
                </span>
                
                {/* Stock Tag */}
                {product.stock === 0 ? (
                  <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 text-[9px] font-semibold tracking-wider px-2.5 py-1 rounded border border-red-200 uppercase">
                    <AlertTriangle size={10} />
                    <span>Out of stock</span>
                  </span>
                ) : product.stock < 5 ? (
                  <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-600 text-[9px] font-semibold tracking-wider px-2.5 py-1 rounded border border-amber-200 uppercase animate-pulse">
                    <AlertTriangle size={10} />
                    <span>Only {product.stock} units left</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-brand-green-light text-brand-green-medium text-[9px] font-semibold tracking-wider px-2.5 py-1 rounded border border-brand-green-medium/10 uppercase">
                    <Check size={10} />
                    <span>In Stock (Ready to dispatch)</span>
                  </span>
                )}
              </div>
            </div>

            {/* Core Description */}
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
              {product.description}
            </p>

            {/* Core merits list */}
            {product.details && product.details.length > 0 && (
              <div className="space-y-3 bg-stone-50 p-5 rounded-lg border border-stone-100">
                <h4 className="text-[10px] tracking-widest uppercase font-bold text-brand-gold flex items-center gap-1.5">
                  <Sparkles size={12} />
                  <span>Product Highlights</span>
                </h4>
                <ul className="space-y-2 text-xs text-stone-600">
                  {product.details.map((detail, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <span className="text-brand-gold font-bold text-sm leading-none">•</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Action Triggers */}
          <div className="space-y-4">
            
            {/* Add to Bag (Cart) Action & Wishlist Toggle */}
            <div className="flex gap-3">
              <button
                onClick={handleAdd}
                disabled={product.stock === 0}
                className={`flex-grow py-4 text-xs font-semibold uppercase tracking-[0.25em] rounded transition-all duration-300 flex items-center justify-center gap-2 border shadow ${
                  product.stock === 0
                    ? 'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed'
                    : added
                    ? 'bg-brand-green-medium border-brand-green-medium text-white'
                    : 'bg-brand-green-dark hover:bg-brand-green-medium text-white border-brand-green-dark hover:scale-101 hover:shadow-lg'
                }`}
                id="details-add-to-cart"
              >
                <ShoppingCart size={14} className="text-brand-gold" />
                <span>{added ? 'Added to Bag' : 'Add to Bag'}</span>
              </button>

              <button
                onClick={() => onToggleWishlist(product.id)}
                className={`p-4 rounded border transition-all duration-300 flex items-center justify-center shadow ${
                  wishlist.includes(product.id)
                    ? 'bg-red-50 border-red-200 text-red-500'
                    : 'bg-white border-stone-200 text-stone-500 hover:text-red-500 hover:border-red-200'
                }`}
                title={wishlist.includes(product.id) ? "Remove from wishlist" : "Save to wishlist"}
                id="details-wishlist-toggle"
              >
                <Heart size={16} className={wishlist.includes(product.id) ? "fill-red-500" : ""} />
              </button>
            </div>

            {/* Buy on Amazon & WhatsApp inquiry */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Buy on Amazon Button */}
              <a
                href={product.buyOnAmazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3.5 px-4 bg-stone-100 hover:bg-stone-200 border border-stone-200 hover:border-brand-gold/40 text-stone-800 text-[11px] uppercase font-semibold tracking-widest rounded text-center transition-all flex items-center justify-center gap-2 shadow-xs"
                id="details-buy-amazon"
              >
                <span className="text-amber-500 font-extrabold text-xs">a</span>
                <span>Buy on Amazon</span>
              </a>

              {/* WhatsApp Inquiry Button */}
              <a
                href={product.whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3.5 px-4 bg-brand-green-light hover:bg-brand-green-medium hover:text-white text-brand-green-medium text-[11px] uppercase font-semibold tracking-widest rounded text-center transition-all flex items-center justify-center gap-2 border border-brand-green-medium/20"
                id="details-whatsapp-inquiry"
              >
                <Send size={12} />
                <span>WhatsApp Inquiry</span>
              </a>
            </div>

            {/* Shipping & Returns Details Grid */}
            <div className="grid grid-cols-3 gap-2 text-center pt-4 border-t border-stone-100 text-[10px] text-stone-500">
              <div className="space-y-1">
                <div className="text-brand-gold flex justify-center"><Truck size={14} /></div>
                <p className="font-semibold text-stone-700">Courier Delivery</p>
                <p className="text-[9px] text-stone-400">{product.deliveryTime || "FedEx Express 3-5d"}</p>
              </div>
              <div className="space-y-1 border-x border-stone-100">
                <div className="text-brand-gold flex justify-center"><RotateCcw size={14} /></div>
                <p className="font-semibold text-stone-700">Easy Returns</p>
                <p className="text-[9px] text-stone-400">{product.returnPolicy || "Unused within 30d"}</p>
              </div>
              <div className="space-y-1">
                <div className="text-brand-gold flex justify-center"><ShieldCheck size={14} /></div>
                <p className="font-semibold text-stone-700">Bespoke Design</p>
                <p className="text-[9px] text-stone-400">Premium Curation</p>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* 3. Specifications Table */}
      <section className="bg-white p-6 sm:p-8 rounded-lg border border-stone-100 space-y-6" id="product-specs">
        <h3 className="font-serif text-xl text-brand-green-dark tracking-wide font-medium border-b border-stone-100 pb-3">
          Product Specifications
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
          {Object.entries(product.specifications).map(([key, val]) => (
            <div key={key} className="flex justify-between items-baseline border-b border-stone-50 pb-2 text-xs">
              <span className="text-stone-400 font-medium">{key}</span>
              <span className="text-stone-700 text-right max-w-xs font-light">{val}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3.5. Customer Reviews and Ratings */}
      <section className="bg-white p-6 sm:p-8 rounded-lg border border-stone-100 space-y-8" id="product-reviews">
        <div className="border-b border-stone-100 pb-3 flex items-center justify-between">
          <div>
            <span className="text-[9px] tracking-widest font-bold text-brand-gold uppercase block">What clients say</span>
            <h3 className="font-serif text-xl sm:text-2xl text-brand-green-dark font-medium">Customer Reviews</h3>
          </div>
          <div className="text-right">
            <span className="text-xs text-stone-400 font-mono">
              Verified Collection
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Rating Summaries */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-stone-50 p-6 rounded-lg border border-stone-100 text-center space-y-3">
              <p className="text-[10px] tracking-widest font-bold uppercase text-brand-gold">Average Rating</p>
              <div className="font-serif text-4xl sm:text-5xl text-brand-green-dark font-semibold">
                {averageRating > 0 ? averageRating.toFixed(1) : "0.0"}
              </div>
              <div className="flex justify-center">
                {renderStars(Math.round(averageRating))}
              </div>
              <p className="text-xs text-stone-500">
                Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </p>
            </div>

            {/* Rating distribution breakdown */}
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((starsCount) => {
                const countOfThisStar = reviews.filter(r => r.rating === starsCount).length;
                const percentage = reviews.length > 0 ? (countOfThisStar / reviews.length) * 100 : 0;
                return (
                  <div key={starsCount} className="flex items-center gap-3 text-xs">
                    <span className="w-12 text-stone-500 font-mono text-right">{starsCount} star</span>
                    <div className="flex-grow bg-stone-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-brand-gold h-full rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-8 text-stone-400 font-mono text-left">
                      {Math.round(percentage)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Write a review form & existing reviews list */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Submit Review Box */}
            <div className="bg-stone-50 p-6 rounded-lg border border-stone-100 space-y-4">
              <h4 className="font-serif text-base text-brand-green-dark font-medium">
                Share Your Experience
              </h4>
              
              {user ? (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  {/* Interactive Star Selection */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-stone-600 block">Your Rating</label>
                    <div className="flex items-center gap-2">
                      {renderStars(
                        newRating,
                        true,
                        hoverRating,
                        (rating) => setNewRating(rating),
                        (rating) => setHoverRating(rating),
                        () => setHoverRating(null)
                      )}
                      <span className="text-xs font-mono text-brand-gold font-bold">
                        {newRating === 5 && "Excellent (5/5)"}
                        {newRating === 4 && "Very Good (4/5)"}
                        {newRating === 3 && "Average (3/5)"}
                        {newRating === 2 && "Poor (2/5)"}
                        {newRating === 1 && "Terrible (1/5)"}
                      </span>
                    </div>
                  </div>

                  {/* Review text input */}
                  <div className="space-y-1.5">
                    <label htmlFor="review-comment" className="text-xs font-semibold text-stone-600 block">Review Comment</label>
                    <textarea
                      id="review-comment"
                      value={newReviewText}
                      onChange={(e) => setNewReviewText(e.target.value)}
                      placeholder="Describe the product details, material quality, packaging, or customer support..."
                      rows={4}
                      className="w-full text-xs p-3 border border-stone-200 rounded focus:ring-1 focus:ring-brand-gold focus:border-brand-gold outline-none bg-white placeholder-stone-400"
                      maxLength={1000}
                    />
                  </div>

                  {/* Submission alerts */}
                  {reviewError && (
                    <div className="text-xs text-red-600 bg-red-50 p-2.5 rounded border border-red-100">
                      {reviewError}
                    </div>
                  )}

                  {reviewSuccess && (
                    <div className="text-xs text-brand-green-medium bg-brand-green-light/30 p-2.5 rounded border border-brand-green-medium/20">
                      Thank you! Your review has been submitted successfully and is live.
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2.5 bg-brand-green-dark hover:bg-brand-green-medium text-white text-[10px] uppercase font-semibold tracking-widest transition-all rounded shadow-xs flex items-center gap-2"
                  >
                    <span>{submittingReview ? "Submitting..." : "Publish Review"}</span>
                  </button>
                </form>
              ) : (
                <div className="p-4 bg-stone-100/50 rounded text-center space-y-3">
                  <p className="text-xs text-stone-500">
                    You must be logged in to submit a rating and write a product review.
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="px-4 py-2 bg-brand-gold text-brand-green-dark text-[10px] uppercase font-semibold tracking-widest rounded hover:bg-brand-gold/80 transition-colors shadow-sm"
                  >
                    Sign In with Google
                  </button>
                </div>
              )}
            </div>

            {/* Existing Reviews List */}
            <div className="space-y-4">
              <h4 className="font-serif text-base text-brand-green-dark font-medium border-b border-stone-100 pb-2">
                Client Reviews ({reviews.length})
              </h4>

              {loadingReviews ? (
                <div className="text-center py-6 text-xs text-stone-400 font-mono animate-pulse">
                  Retrieving review archives...
                </div>
              ) : reviews.length === 0 ? (
                <div className="text-center py-10 bg-stone-50/50 rounded border border-dashed border-stone-200 text-xs text-stone-400 leading-relaxed font-light">
                  No reviews have been written for this curation yet.<br />
                  Be the first to share your thoughts.
                </div>
              ) : (
                <div className="space-y-4 divide-y divide-stone-100 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin">
                  {reviews.map((review, index) => {
                    const initials = review.userName
                      ? review.userName.slice(0, 2).toUpperCase()
                      : "AN";
                    const isCurrentUser = user && user.uid === review.userUid;
                    return (
                      <div key={review.id || index} className="pt-4 first:pt-0 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {/* Avatar */}
                            <div className="w-8 h-8 rounded-full bg-brand-green-dark text-white flex items-center justify-center font-mono text-[10px] font-bold border border-brand-gold/20">
                              {initials}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-stone-800">{review.userName}</span>
                                {isCurrentUser && (
                                  <span className="bg-brand-gold/10 text-brand-gold text-[8px] font-bold tracking-wider px-2 py-0.5 rounded font-mono uppercase">
                                    Your Review
                                  </span>
                                )}
                                <span className="bg-stone-100 text-stone-500 text-[8px] tracking-wider px-2 py-0.5 rounded uppercase font-mono">
                                  Verified Client
                                </span>
                              </div>
                              <p className="text-[10px] text-stone-400">
                                {new Date(review.createdAt).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })}
                              </p>
                            </div>
                          </div>
                          
                          {/* Rating display */}
                          <div>
                            {renderStars(review.rating)}
                          </div>
                        </div>

                        <p className="text-xs text-stone-600 leading-relaxed font-light pl-11">
                          {review.reviewText}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

        </div>
      </section>

      {/* 4. Cross Sell Related Products Section */}
      {relatedProducts.length > 0 && (
        <section className="space-y-8" id="related-products">
          <div className="border-b border-stone-100 pb-3">
            <span className="text-[9px] tracking-widest font-bold text-brand-gold uppercase block">Complete the look</span>
            <h3 className="font-serif text-xl sm:text-2xl text-brand-green-dark font-medium">Related Products</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {relatedProducts.map((p) => (
              <div
                key={p.id}
                onClick={() => {
                  onSelectProduct(p);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group cursor-pointer bg-white border border-stone-100 rounded-lg overflow-hidden hover:shadow-lg hover:border-brand-gold/30 transition-all duration-300 flex flex-col justify-between"
              >
                <div className="relative h-48 overflow-hidden bg-stone-50">
                  {/* Heart button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(p.id);
                    }}
                    className="absolute top-3 right-3 z-20 p-2 bg-white/95 hover:bg-red-50 text-stone-600 hover:text-red-500 rounded-full shadow-md transition-all duration-200 border border-stone-100/50 hover:scale-110"
                    title={wishlist.includes(p.id) ? "Remove from wishlist" : "Save to wishlist"}
                  >
                    <Heart 
                      size={12} 
                      className={wishlist.includes(p.id) ? "fill-red-500 text-red-500" : "text-stone-500"} 
                    />
                  </button>
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => handleImageError(e, p.name, p.category)}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <span className="text-[8px] tracking-wider uppercase text-brand-gold font-bold">
                    Related Product
                  </span>
                  <h4 className="font-serif text-sm text-brand-green-dark font-medium tracking-wide">
                    {p.name}
                  </h4>
                  <div className="flex justify-between items-center text-xs pt-1">
                    <span className="font-serif font-semibold text-brand-green-medium">Rs. {p.price.toFixed(2)}</span>
                    <span className="text-[10px] tracking-wider uppercase font-bold text-brand-gold group-hover:text-brand-green-medium">View specs</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
