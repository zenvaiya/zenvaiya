import { db, runWithRetry } from './index.ts';
import { products, categories, banners, pageContents } from './schema.ts';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES, INITIAL_BANNERS } from '../data/initialData.ts';

export async function seedDatabase() {
  try {
    await runWithRetry(async () => {
      // Check if pageContents are empty
      const existingContents = await db.select().from(pageContents);
    if (existingContents.length === 0) {
      console.log('Seeding page contents...');
      await db.insert(pageContents).values([
        {
          id: 'about',
          content: {
            intro: {
              tagline: "Our Heritage & Philosophy",
              title: "Elevating daily objects with absolute design purity",
              description: "Founded at the intersection of professional materials, modern ergonomics, and timeless minimal aesthetics, Zenvaiya creates high-fidelity premium goods. Our name represents Zenith (ultimate potential) and Vaiya (vitality, dynamic motion). We deliver products that turn standard home environments into sanctuaries."
            },
            sourcing: {
              tagline: "Material Purity",
              title: "The Sourcing Ritual",
              description1: "We work with small, boutique craft guilds and certified high-technology workshops around the globe. Our materials, such as genuine Italian Alcantara microfiber, full-grain vegetable-tanned leather, lead-free white ceramic, and Japanese VG-10 Damascus steel, are sourced with immaculate standards.",
              quote: "We believe that real luxury is silent. It doesn't rush. By respecting the raw purity of natural wood, stone, metals, and fine fibers, we curate objects that perform in complete harmony with your daily routines.",
              description2: "This deliberate slow selection process guarantees that every item retains its structural vitality, remaining durable, beautiful, and deeply satisfying to touch and use.",
              imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800"
            },
            pillars: {
              tagline: "The Pillars of Zenvaiya",
              title: "Our Quality Covenant",
              pillar1: {
                title: "Impeccable Finishes",
                description: "We accent our items with active 24k gold leaf, brushed brass, and matte sandblasted aluminum. These features catch natural sunlight, elevate standard rooms, and reflect exquisite design purity."
              },
              pillar2: {
                title: "True Traceability",
                description: "We stand by our material chains. From the forest of origin for our American walnut desk stands to the specific alloy furnaces, we maintain an uncompromising standard of high-fidelity tracking."
              },
              pillar3: {
                title: "Zero Toxins & Fillers",
                description: "We specify non-toxic finishes, water-based varnishes, food-grade steel alloys, and organic natural textiles. No harmful chemical outgassing or heavy petrochemical polymers. Only pure physical materials."
              }
            },
            engineering: {
              tagline: "Exceptional Engineering",
              title: "The Alchemy of Metal & Leather",
              description1: "In modern design, less is more. At Zenvaiya, we merge ancient materials with Apple-like minimalism and Amazon-like delivery ease. Our design laboratory ensures optimal weight distribution, crisp magnetic connections, and fluid tactile responses for each product.",
              description2: "By avoiding bloated feature sets and focusing on pristine core functionality, we build timeless products that stand as beautiful monuments inside your living space.",
              imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800"
            }
          }
        },
        {
          id: 'contact',
          content: {
            intro: {
              tagline: "Customer Relations",
              title: "Connect with Zenvaiya",
              description: "Whether inquiring about custom sizes, wholesale options, corporate gifting collections, or shipping logistics, our design concierge is at your service."
            },
            coordinates: {
              ateliers: {
                title: "Design Ateliers",
                address: "Zenvaiya House, Alkapuri, Vadodara, Gujarat, 390007, India",
                support: "With support offices in Cupertino, CA"
              },
              email: {
                title: "Digital Mail",
                address: "concierge@zenvaiya.com",
                response: "Direct response within 12 hours"
              },
              whatsapp: {
                title: "WhatsApp Line",
                number: "+91 73592 92925 (Concierge Consultation)",
                link: "https://wa.me/917359292925?text=Hello%20Zenvaiya%20Concierge"
              },
              hours: {
                title: "Studio Hours",
                schedule: "Monday – Friday: 09:00 – 18:00 JST",
                note: "Support closed during international holiday seasons"
              }
            },
            bespoke: {
              title: "Bespoke Customization & Events",
              description: "We offer bespoke custom finishes, laser engraving, and custom-scented botanical diffusers for clean premium spaces, hotels, and retreats. Contact us to receive our private physical catalog."
            },
            faqs: [
              {
                q: "Do you offer worldwide carbon-neutral delivery?",
                a: "Absolutely. We dispatch all global orders via secure, carbon-neutral courier partnerships. Delivery usually takes 3 to 5 business days, with real-time digital tracking provided upon shipment."
              },
              {
                q: "Where are your 24k gold leaf details sourced?",
                a: "Our custom gilding is executed by certified master metal-beating studios in Vadodara and Ahmedabad, Gujarat, India. We use authentic 24-karat mineral gold leaf for all custom hand-applied accents."
              },
              {
                q: "Are your electronic items compatible with global voltage standards?",
                a: "Yes, our electronic and technology products are designed with smart dual-voltage transformers (110V–240V) to operate seamlessly in any country, and ship with country-specific adapter cables."
              },
              {
                q: "What is your return policy on premium collections?",
                a: "We accept returns on unused, unopened products in their original packaging with gold safety seals intact within 30 days of receipt."
              }
            ]
          }
        }
      ]);
      console.log('Page contents seeded successfully!');
    }

    // Check if categories are empty
    const existingCategories = await db.select().from(categories);
    if (existingCategories.length === 0) {
      console.log('Seeding categories...');
      await db.insert(categories).values(
        INITIAL_CATEGORIES.map(c => ({
          id: c.id,
          name: c.name,
          description: c.description,
          imageUrl: c.imageUrl,
        }))
      );
      console.log('Categories seeded successfully!');
    }

    // Check if products are empty
    const existingProducts = await db.select().from(products);
    if (existingProducts.length === 0) {
      console.log('Seeding products...');
      await db.insert(products).values(
        INITIAL_PRODUCTS.map(p => ({
          id: p.id,
          name: p.name,
          description: p.description,
          price: p.price,
          stock: p.stock,
          category: p.category,
          imageUrl: p.imageUrl,
          buyOnAmazonUrl: p.buyOnAmazonUrl,
          whatsappInquiryUrl: p.whatsappInquiryUrl,
          isFeatured: p.isFeatured || false,
          isBestSeller: p.isBestSeller || false,
          isNewArrival: p.isNewArrival || false,
          details: p.details || [],
          specifications: p.specifications || {},
          deliveryTime: p.deliveryTime || null,
          returnPolicy: p.returnPolicy || null,
        }))
      );
      console.log('Products seeded successfully!');
    }

    // Check if banners are empty
    const existingBanners = await db.select().from(banners);
    if (existingBanners.length === 0) {
      console.log('Seeding banners...');
      await db.insert(banners).values(
        INITIAL_BANNERS.map(b => ({
          id: b.id,
          title: b.title,
          subtitle: b.subtitle,
          imageUrl: b.imageUrl,
          link: b.link,
          isActive: b.isActive !== undefined ? b.isActive : true,
        }))
      );
      console.log('Banners seeded successfully!');
    }
    });
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}
