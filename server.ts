import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { db, runWithRetry } from "./src/db/index.ts";
import { products, categories, banners, contactMessages, users, reviews, pageViews, pageContents } from "./src/db/schema.ts";
import { seedDatabase } from "./src/db/seed.ts";
import { requireAuth, AuthRequest } from "./src/db/auth-middleware.ts";
import { eq } from "drizzle-orm";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Seed the database
  try {
    console.log("Checking database seeds...");
    await seedDatabase();
  } catch (err) {
    console.error("Failed to seed database:", err);
  }

  // --- API ROUTES ---

  // 1. Sync logged in user
  app.post("/api/users/sync", requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user?.uid;
      const email = req.user?.email || "";
      if (!uid) {
        return res.status(400).json({ error: "Missing Firebase UID" });
      }

      // Upsert user
      const existing = await runWithRetry(() => db.select().from(users).where(eq(users.uid, uid)));
      if (existing.length === 0) {
        const newUser = await runWithRetry(() => db.insert(users).values({ uid, email }).returning());
        return res.json({ status: "created", user: newUser[0] });
      } else {
        return res.json({ status: "synced", user: existing[0] });
      }
    } catch (error) {
      console.error("Failed to sync user:", error);
      res.status(500).json({ error: "Failed to sync user." });
    }
  });

  // 2. Fetch all products
  app.get("/api/products", async (req, res) => {
    try {
      const allProducts = await runWithRetry(() => db.select().from(products));
      res.json(allProducts);
    } catch (error) {
      console.error("Failed to fetch products:", error);
      res.status(500).json({ error: "Failed to fetch products." });
    }
  });

  // 3. Admin: Create/Upsert product
  app.post("/api/products", requireAuth, async (req, res) => {
    try {
      const payload = req.body;
      if (!payload.id) {
        return res.status(400).json({ error: "Product id is required" });
      }

      // Check if product with given ID already exists for robust upsert behavior
      const existing = await runWithRetry(() => db.select().from(products).where(eq(products.id, payload.id)));
      if (existing.length > 0) {
        const updatedProduct = await runWithRetry(() => db.update(products).set({
          name: payload.name,
          description: payload.description,
          price: Number(payload.price),
          stock: Number(payload.stock),
          category: payload.category,
          imageUrl: payload.imageUrl,
          buyOnAmazonUrl: payload.buyOnAmazonUrl,
          whatsappInquiryUrl: payload.whatsappInquiryUrl,
          isFeatured: Boolean(payload.isFeatured),
          isBestSeller: Boolean(payload.isBestSeller),
          isNewArrival: Boolean(payload.isNewArrival),
          details: payload.details || [],
          specifications: payload.specifications || {},
          deliveryTime: payload.deliveryTime || null,
          returnPolicy: payload.returnPolicy || null,
          additionalImages: payload.additionalImages || [],
        }).where(eq(products.id, payload.id)).returning());
        return res.json(updatedProduct[0]);
      }

      const newProduct = await runWithRetry(() => db.insert(products).values({
        id: payload.id,
        name: payload.name,
        description: payload.description,
        price: Number(payload.price),
        stock: Number(payload.stock),
        category: payload.category,
        imageUrl: payload.imageUrl,
        buyOnAmazonUrl: payload.buyOnAmazonUrl,
        whatsappInquiryUrl: payload.whatsappInquiryUrl,
        isFeatured: Boolean(payload.isFeatured),
        isBestSeller: Boolean(payload.isBestSeller),
        isNewArrival: Boolean(payload.isNewArrival),
        details: payload.details || [],
        specifications: payload.specifications || {},
        deliveryTime: payload.deliveryTime || null,
        returnPolicy: payload.returnPolicy || null,
        additionalImages: payload.additionalImages || [],
      }).returning());
      res.status(201).json(newProduct[0]);
    } catch (error) {
      console.error("Failed to create/upsert product:", error);
      res.status(500).json({ error: "Failed to create or upsert product." });
    }
  });

  // 4. Admin: Update product
  app.put("/api/products/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const payload = req.body;
      const updatedProduct = await runWithRetry(() => db.update(products).set({
        name: payload.name,
        description: payload.description,
        price: Number(payload.price),
        stock: Number(payload.stock),
        category: payload.category,
        imageUrl: payload.imageUrl,
        buyOnAmazonUrl: payload.buyOnAmazonUrl,
        whatsappInquiryUrl: payload.whatsappInquiryUrl,
        isFeatured: Boolean(payload.isFeatured),
        isBestSeller: Boolean(payload.isBestSeller),
        isNewArrival: Boolean(payload.isNewArrival),
        details: payload.details || [],
        specifications: payload.specifications || {},
        deliveryTime: payload.deliveryTime || null,
        returnPolicy: payload.returnPolicy || null,
        additionalImages: payload.additionalImages || [],
      }).where(eq(products.id, id)).returning());
      res.json(updatedProduct[0]);
    } catch (error) {
      console.error("Failed to update product:", error);
      res.status(500).json({ error: "Failed to update product." });
    }
  });

  // 5. Admin: Delete product
  app.delete("/api/products/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      await runWithRetry(() => db.delete(products).where(eq(products.id, id)));
      res.json({ success: true, message: "Product deleted" });
    } catch (error) {
      console.error("Failed to delete product:", error);
      res.status(500).json({ error: "Failed to delete product." });
    }
  });

  // 5.1. Fetch reviews for a specific product
  app.get("/api/products/:productId/reviews", async (req, res) => {
    try {
      const { productId } = req.params;
      const productReviews = await db
        .select()
        .from(reviews)
        .where(eq(reviews.productId, productId));
      
      // Sort reviews descending by id / date
      productReviews.sort((a, b) => b.id - a.id);
      
      res.json(productReviews);
    } catch (error) {
      console.error("Failed to fetch product reviews:", error);
      res.status(500).json({ error: "Failed to fetch reviews." });
    }
  });

  // 5.2. Submit a review for a product (requires login)
  app.post("/api/products/:productId/reviews", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { productId } = req.params;
      const { rating, reviewText, userName: payloadUserName } = req.body;

      if (!rating || typeof rating !== "number" || rating < 1 || rating > 5) {
        return res.status(400).json({ error: "Rating must be an integer between 1 and 5" });
      }

      if (!reviewText || typeof reviewText !== "string" || !reviewText.trim()) {
        return res.status(400).json({ error: "Review text is required" });
      }

      const uid = req.user?.uid;
      const email = req.user?.email || "";
      if (!uid) {
        return res.status(401).json({ error: "Unauthorized: Missing user information" });
      }

      // Try to get user name from Firebase token or default
      const displayName = req.user?.name || payloadUserName || email.split("@")[0] || "Anonymous";

      const newReview = await db.insert(reviews).values({
        productId,
        userUid: uid,
        userName: displayName,
        userEmail: email,
        rating,
        reviewText: reviewText.trim(),
      }).returning();

      res.status(201).json(newReview[0]);
    } catch (error) {
      console.error("Failed to submit review:", error);
      res.status(500).json({ error: "Failed to submit review." });
    }
  });

  // 5.3. Record a pageview for analytics
  app.post("/api/analytics/pageview", async (req, res) => {
    try {
      const { route, visitorId, referrer } = req.body;
      if (!route || !visitorId) {
        return res.status(400).json({ error: "Route and visitorId are required." });
      }

      const userAgent = req.headers["user-agent"] || null;

      await runWithRetry(async () => {
        await db.insert(pageViews).values({
          route,
          visitorId,
          referrer: referrer || null,
          userAgent,
        });
      });

      res.status(201).json({ status: "success" });
    } catch (error) {
      console.error("Failed to log pageview:", error);
      res.status(500).json({ error: "Failed to log pageview." });
    }
  });

  // 5.4. Fetch analytics summary for dashboard
  app.get("/api/analytics/summary", async (req, res) => {
    try {
      const allViews = await db.select().from(pageViews);

      // Total Pageviews
      const totalPageviews = allViews.length;

      // Unique Visitors (unique visitorId)
      const uniqueVisitorsSet = new Set(allViews.map(v => v.visitorId));
      const totalUniqueVisitors = uniqueVisitorsSet.size;

      // Group views by Route
      const routeCounts: Record<string, number> = {};
      allViews.forEach(v => {
        routeCounts[v.route] = (routeCounts[v.route] || 0) + 1;
      });

      const pages = Object.entries(routeCounts).map(([route, count]) => ({
        route,
        views: count,
      })).sort((a, b) => b.views - a.views);

      // Infer device types from userAgent
      let mobileCount = 0;
      let desktopCount = 0;
      allViews.forEach(v => {
        const ua = (v.userAgent || "").toLowerCase();
        if (ua.includes("mobi") || ua.includes("android") || ua.includes("iphone")) {
          mobileCount++;
        } else {
          desktopCount++;
        }
      });

      // Get latest 20 views
      const sortedViews = [...allViews].sort((a, b) => b.id - a.id);
      const latestViews = sortedViews.slice(0, 20).map(v => ({
        id: v.id,
        route: v.route,
        timestamp: v.timestamp,
        referrer: v.referrer || "Direct / Bookmark",
        isMobile: (v.userAgent || "").toLowerCase().includes("mobi") || (v.userAgent || "").toLowerCase().includes("android") || (v.userAgent || "").toLowerCase().includes("iphone"),
      }));

      res.json({
        totalPageviews,
        totalUniqueVisitors,
        pages,
        devices: {
          mobile: mobileCount,
          desktop: desktopCount,
        },
        latestViews,
      });
    } catch (error) {
      console.error("Failed to generate analytics summary:", error);
      res.status(500).json({ error: "Failed to generate analytics summary." });
    }
  });

  // 6. Fetch all categories
  app.get("/api/categories", async (req, res) => {
    try {
      const allCategories = await runWithRetry(() => db.select().from(categories));
      res.json(allCategories);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      res.status(500).json({ error: "Failed to fetch categories." });
    }
  });

  // 7. Admin: Create/Upsert category
  app.post("/api/categories", requireAuth, async (req, res) => {
    try {
      const payload = req.body;
      if (!payload.id) {
        return res.status(400).json({ error: "Category id is required" });
      }

      // Check if category with given ID already exists for robust upsert behavior
      const existing = await runWithRetry(() => db.select().from(categories).where(eq(categories.id, payload.id)));
      if (existing.length > 0) {
        const updatedCategory = await runWithRetry(() => db.update(categories).set({
          name: payload.name,
          description: payload.description,
          imageUrl: payload.imageUrl,
        }).where(eq(categories.id, payload.id)).returning());
        return res.json(updatedCategory[0]);
      }

      const newCategory = await runWithRetry(() => db.insert(categories).values({
        id: payload.id,
        name: payload.name,
        description: payload.description,
        imageUrl: payload.imageUrl,
      }).returning());
      res.status(201).json(newCategory[0]);
    } catch (error) {
      console.error("Failed to create/upsert category:", error);
      res.status(500).json({ error: "Failed to create or upsert collection." });
    }
  });

  // 8. Admin: Update category
  app.put("/api/categories/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const payload = req.body;
      const updatedCategory = await runWithRetry(() => db.update(categories).set({
        name: payload.name,
        description: payload.description,
        imageUrl: payload.imageUrl,
      }).where(eq(categories.id, id)).returning());
      res.json(updatedCategory[0]);
    } catch (error) {
      console.error("Failed to update category:", error);
      res.status(500).json({ error: "Failed to update collection." });
    }
  });

  // 9. Admin: Delete category
  app.delete("/api/categories/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      await runWithRetry(() => db.delete(categories).where(eq(categories.id, id)));
      res.json({ success: true, message: "Collection deleted" });
    } catch (error) {
      console.error("Failed to delete category:", error);
      res.status(500).json({ error: "Failed to delete collection." });
    }
  });

  // 10. Fetch all active banners
  app.get("/api/banners", async (req, res) => {
    try {
      const allBanners = await runWithRetry(() => db.select().from(banners));
      res.json(allBanners);
    } catch (error) {
      console.error("Failed to fetch banners:", error);
      res.status(500).json({ error: "Failed to fetch promotions." });
    }
  });

  // 11. Admin: Create/Upsert banner
  app.post("/api/banners", requireAuth, async (req, res) => {
    try {
      const payload = req.body;
      if (!payload.id) {
        return res.status(400).json({ error: "Banner id is required" });
      }

      // Check if banner with given ID already exists for robust upsert behavior
      const existing = await runWithRetry(() => db.select().from(banners).where(eq(banners.id, payload.id)));
      if (existing.length > 0) {
        const updatedBanner = await runWithRetry(() => db.update(banners).set({
          title: payload.title,
          subtitle: payload.subtitle,
          imageUrl: payload.imageUrl,
          link: payload.link,
          isActive: Boolean(payload.isActive),
        }).where(eq(banners.id, payload.id)).returning());
        return res.json(updatedBanner[0]);
      }

      const newBanner = await runWithRetry(() => db.insert(banners).values({
        id: payload.id,
        title: payload.title,
        subtitle: payload.subtitle,
        imageUrl: payload.imageUrl,
        link: payload.link,
        isActive: Boolean(payload.isActive),
      }).returning());
      res.status(201).json(newBanner[0]);
    } catch (error) {
      console.error("Failed to create/upsert banner:", error);
      res.status(500).json({ error: "Failed to create or upsert promotion banner." });
    }
  });

  // 12. Admin: Update banner
  app.put("/api/banners/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const payload = req.body;
      const updatedBanner = await runWithRetry(() => db.update(banners).set({
        title: payload.title,
        subtitle: payload.subtitle,
        imageUrl: payload.imageUrl,
        link: payload.link,
        isActive: Boolean(payload.isActive),
      }).where(eq(banners.id, id)).returning());
      res.json(updatedBanner[0]);
    } catch (error) {
      console.error("Failed to update banner:", error);
      res.status(500).json({ error: "Failed to update promotion banner." });
    }
  });

  // 13. Admin: Delete banner
  app.delete("/api/banners/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      await runWithRetry(() => db.delete(banners).where(eq(banners.id, id)));
      res.json({ success: true, message: "Promotion deleted" });
    } catch (error) {
      console.error("Failed to delete banner:", error);
      res.status(500).json({ error: "Failed to delete promotion." });
    }
  });

  // 14. Fetch logged messages (Admin only)
  app.get("/api/messages", requireAuth, async (req, res) => {
    try {
      const allMessages = await db.select().from(contactMessages);
      res.json(allMessages);
    } catch (error) {
      console.error("Failed to fetch messages:", error);
      res.status(500).json({ error: "Failed to fetch inquiry messages." });
    }
  });

  // 15. Submit a message
  app.post("/api/messages", async (req, res) => {
    try {
      const payload = req.body;
      const newMessage = await db.insert(contactMessages).values({
        id: payload.id,
        name: payload.name,
        email: payload.email,
        subject: payload.subject,
        message: payload.message,
        date: payload.date || new Date().toISOString().split("T")[0],
      }).returning();
      res.status(201).json(newMessage[0]);
    } catch (error) {
      console.error("Failed to create message:", error);
      res.status(500).json({ error: "Failed to log client inquiry." });
    }
  });

  // --- EDITABLE PAGE CONTENTS & REVIEWS ENDPOINTS ---

  // Get Page Contents by ID (e.g. 'about', 'contact')
  app.get("/api/page-contents/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const content = await runWithRetry(() => db.select().from(pageContents).where(eq(pageContents.id, id)));
      if (content.length === 0) {
        return res.status(404).json({ error: "Page content not found" });
      }
      res.json(content[0]);
    } catch (error) {
      console.error(`Failed to fetch page content ${req.params.id}:`, error);
      res.status(500).json({ error: "Failed to fetch page content." });
    }
  });

  // Update Page Contents by ID (requires auth)
  app.put("/api/page-contents/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { content } = req.body;
      if (!content) {
        return res.status(400).json({ error: "Content object is required" });
      }
      const updated = await db.update(pageContents).set({
        content: content
      }).where(eq(pageContents.id, id)).returning();
      res.json(updated[0]);
    } catch (error) {
      console.error(`Failed to update page content ${req.params.id}:`, error);
      res.status(500).json({ error: "Failed to update page content." });
    }
  });

  // Get All Reviews (requires auth for admin)
  app.get("/api/reviews", requireAuth, async (req, res) => {
    try {
      const allReviews = await db.select().from(reviews);
      allReviews.sort((a, b) => b.id - a.id);
      res.json(allReviews);
    } catch (error) {
      console.error("Failed to fetch all reviews:", error);
      res.status(500).json({ error: "Failed to fetch reviews." });
    }
  });

  // Update Review by ID (requires auth)
  app.put("/api/reviews/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { rating, reviewText, userName } = req.body;
      const reviewId = Number(id);

      if (isNaN(reviewId)) {
        return res.status(400).json({ error: "Invalid review ID" });
      }

      if (rating !== undefined && (typeof rating !== "number" || rating < 1 || rating > 5)) {
        return res.status(400).json({ error: "Rating must be between 1 and 5" });
      }

      const updateData: any = {};
      if (rating !== undefined) updateData.rating = rating;
      if (reviewText !== undefined) updateData.reviewText = reviewText.trim();
      if (userName !== undefined) updateData.userName = userName.trim();

      const updated = await db.update(reviews)
        .set(updateData)
        .where(eq(reviews.id, reviewId))
        .returning();

      if (updated.length === 0) {
        return res.status(404).json({ error: "Review not found" });
      }

      res.json(updated[0]);
    } catch (error) {
      console.error("Failed to update review:", error);
      res.status(500).json({ error: "Failed to update review." });
    }
  });

  // Delete Review by ID (requires auth)
  app.delete("/api/reviews/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const reviewId = Number(id);

      if (isNaN(reviewId)) {
        return res.status(400).json({ error: "Invalid review ID" });
      }

      await db.delete(reviews).where(eq(reviews.id, reviewId));
      res.json({ success: true, message: "Review deleted successfully" });
    } catch (error) {
      console.error("Failed to delete review:", error);
      res.status(500).json({ error: "Failed to delete review." });
    }
  });

  // Helper to verify if an image is valid and active (not 404 or a 1x1 spacer pixel)
  async function isLiveImage(url: string): Promise<boolean> {
    try {
      let res = await fetch(url, {
        method: "HEAD",
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
      });
      
      if (res.status === 405 || res.status === 403) {
        res = await fetch(url, {
          method: "GET",
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Range": "bytes=0-1024"
          },
        });
      }

      if (!res.ok) return false;
      
      const contentType = res.headers.get("content-type");
      if (contentType && !contentType.startsWith("image/")) {
        return false;
      }

      const contentLength = res.headers.get("content-length");
      if (contentLength && parseInt(contentLength, 10) < 1500) {
        return false;
      }

      return true;
    } catch (err) {
      return false;
    }
  }

  function extractAsin(str: string): string | null {
    if (!str) return null;
    const m = str.match(/(?:\/dp\/|\/product\/|\/asin\/|\/d\/|dp\/)([A-Z0-9]{10})/i);
    if (m) return m[1].toUpperCase();
    
    const m2 = str.match(/\/([B][A-Z0-9]{9})(?:[\/?%&\s]|$)/i);
    if (m2) return m2[1].toUpperCase();
    
    return null;
  }

  // 16. Import Images from Amazon Listing URL (Scraper + ASIN Fallback + Verified Live Checks)
  app.post("/api/import-amazon", requireAuth, async (req, res) => {
    try {
      const { url } = req.body;
      if (!url || typeof url !== "string") {
        return res.status(400).json({ error: "Amazon product URL is required." });
      }

      let finalUrl = url;
      let html = "";
      
      // 1. Fetch and Scrape HTML (with modern User-Agent)
      try {
        const response = await fetch(url, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
            "Cache-Control": "no-cache",
            "Pragma": "no-cache"
          }
        });
        
        finalUrl = response.url || url;
        if (response.ok) {
          html = await response.text();
        }
      } catch (err) {
        console.warn("Amazon direct HTML scrape failed:", err);
      }

      // 2. Try to extract ASIN from both original and final redirected URL
      const asin = extractAsin(url) || extractAsin(finalUrl);

      let imageUrls: string[] = [];

      // 3. Find and clean all matches in scraped HTML if successful
      if (html) {
        const imgRegex = /https:\/\/(?:images-na\.ssl-images-amazon\.com|m\.media-amazon\.com|images-amazon\.com)\/images\/I\/[A-Za-z0-9%_\+\.-]+\.(?:jpg|png|jpeg)/gi;
        const matches = html.match(imgRegex) || [];
        
        const cleanedMatches = matches.map(matchUrl => {
          let clean = matchUrl.replace(/\\/g, '');
          // Remove Amazon resize/dimension filters to get the highest resolution raw image
          clean = clean.replace(/\._[A-Za-z0-9%_\+,-]+\.(jpg|jpeg|png)$/i, '.$1');
          return clean;
        });

        // Filter out standard non-product icons/decorations
        const filtered = cleanedMatches.filter(img => {
          const lower = img.toLowerCase();
          return !lower.includes("logo") && !lower.includes("sprite") && !lower.includes("pixel") && !lower.includes("loading") && !lower.includes("icon");
        });

        imageUrls = Array.from(new Set(filtered));
      }

      // 4. Fallback to standard high-res ASIN patterns if scrape returned too few images
      if (imageUrls.length < 2 && asin) {
        const standardAsinImages = [
          `https://images.amazon.com/images/P/${asin}.01.LZZZZZZZ.jpg`,
          `https://images.amazon.com/images/P/${asin}.01.PT01.LZZZZZZZ.jpg`,
          `https://images.amazon.com/images/P/${asin}.01.PT02.LZZZZZZZ.jpg`,
          `https://images.amazon.com/images/P/${asin}.01.PT03.LZZZZZZZ.jpg`,
          `https://images.amazon.com/images/P/${asin}.01.PT04.LZZZZZZZ.jpg`,
          `https://images.amazon.com/images/P/${asin}.01.PT05.LZZZZZZZ.jpg`,
        ];
        imageUrls = Array.from(new Set([...imageUrls, ...standardAsinImages]));
      }

      // Limit to top 12 unique candidates to test live status
      const candidateUrls = imageUrls.slice(0, 12);
      
      // 5. Concurrently verify each image URL is active, not 404, and is not a tiny 1x1 placeholder pixel
      const liveChecks = await Promise.all(
        candidateUrls.map(async (imgUrl) => {
          const live = await isLiveImage(imgUrl);
          return { url: imgUrl, live };
        })
      );

      let verifiedUrls = liveChecks.filter(c => c.live).map(c => c.url);

      // If all images got filtered out (e.g. strict checks blocked active links or offline),
      // we fall back to the first candidate images as a defensive strategy so something always displays
      if (verifiedUrls.length === 0 && candidateUrls.length > 0) {
        verifiedUrls = candidateUrls.slice(0, 4);
      }

      if (verifiedUrls.length === 0) {
        return res.status(404).json({ error: "Could not extract active images from the provided Amazon URL. Please verify the URL or try another." });
      }

      res.json({
        asin,
        images: verifiedUrls,
        mainImage: verifiedUrls[0],
        additionalImages: verifiedUrls.slice(1)
      });
    } catch (error) {
      console.error("Amazon import endpoint error:", error);
      res.status(500).json({ error: "Internal server error during Amazon import." });
    }
  });

  // --- VITE & STATIC FILE MIDDLEWARE ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Zenvaiya Server running on http://localhost:${PORT}`);
  });
}

startServer();
