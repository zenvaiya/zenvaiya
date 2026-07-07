/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Category, Banner } from '../types';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'kitchen',
    name: 'Kitchen & Dining',
    description: 'Sleek premium kettles, Japanese Damascus steel chef blades, and luxury copper cookware engineered for modern culinary artists.',
    imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'home_cleaning',
    name: 'Home & Cleaning',
    description: 'Whisper-quiet True HEPA air purifiers, botanical-scented steam mops, and luxury organizers for a pristine, restorative atmosphere.',
    imageUrl: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'bathroom',
    name: 'Bathroom & Spa',
    description: 'Extra-heavy organic long-staple cotton towels, solid brass filtration fixtures, and spa-grade bathing accessories.',
    imageUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'electronics',
    name: 'Electronics & Tech',
    description: 'High-fidelity acoustic speakers, wireless charging beds, and minimalist lifestyle tech made with gold-gilded accents.',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'automotive',
    name: 'Automotive & Travel',
    description: 'Sleek cabin purifiers, bespoke Alcantara seating supports, and travel essentials designed for first-class journeys.',
    imageUrl: 'https://images.unsplash.com/photo-1486496146582-9ffcd0b2b2b7?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'beauty',
    name: 'Beauty & Grooming',
    description: 'Thermostatic high-speed ceramic styling dryers, natural grade-A face rollers, and premium grooming accessories.',
    imageUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'pet_supplies',
    name: 'Pet Supplies',
    description: 'Gilded elevated ceramic pet feeding bowls and orthopedic memory foam canvas beds for your companion\'s supreme comfort.',
    imageUrl: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'office',
    name: 'Office & Stationery',
    description: 'Hand-crafted vegetable-tanned leather desk liners, custom fountain pens, and solid brass workspace organizers.',
    imageUrl: 'https://images.unsplash.com/photo-1527891751199-7225231a68dd?auto=format&fit=crop&q=80&w=800'
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'k1',
    name: 'Aura Premium Smart Kettle',
    description: 'A double-wall vacuum-insulated stainless steel kettle finished with hand-painted gold bolting. Features variable temperature controls with a sleek real-time OLED display to boil water to perfect tea-brewing temperatures.',
    price: 145.00,
    stock: 25,
    category: 'kitchen',
    imageUrl: 'https://images.unsplash.com/photo-1577976894576-34ab40c2e0a4?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=premium+minimalist+water+kettle+white',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20Aura%20Premium%20Smart%20Kettle%20(%24145).',
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: false,
    details: [
      'Double-wall vacuum insulation to keep water hot for hours.',
      'Food-grade stainless steel interior with premium brass-plated finishes.',
      'Variable temperature dial with precise real-time OLED indicator.',
      'Whisper-quiet boiling technology with auto shut-off safety.'
    ],
    specifications: {
      'Volume': '1.2 Liters',
      'Materials': '304 Stainless Steel, Brass Accents',
      'Power': '1200 Watts',
      'Origin': 'Designed in Cupertino, USA'
    }
  },
  {
    id: 'k2',
    name: 'Zenvaiya Damascus Chef Knife',
    description: 'A professional chef\'s knife boasting 67 layers of folded high-carbon Damascus steel. Features a hand-polished tsuchime hammered pattern and an ergonomic octagonal ebony wood handle with a gold bolster accent.',
    price: 220.00,
    stock: 14,
    category: 'kitchen',
    imageUrl: 'https://images.unsplash.com/photo-1614362943268-3b2cd3c95e5b?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=damascus+chef+knife+ebony+handle',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20Zenvaiya%20Damascus%20Chef%20Knife%20(Rs.%20220).',
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    details: [
      '67 layers of folded high-carbon Japanese Damascus steel.',
      'Stunning hand-polished tsuchime hammered pattern that releases food easily.',
      'Premium octagonal ebony wood handle with gold bolster accent.',
      'Exceptional 15-degree double-bevel razor sharp edge.'
    ],
    specifications: {
      'Blade Length': '8.5 inches',
      'Core Steel': 'VG-10 Japanese Steel',
      'Rockwell Hardness': '61±1 HRC',
      'Handle Material': 'Premium Ebony Wood'
    }
  },
  {
    id: 'hc1',
    name: 'AeroPure HEPA Air Purifier',
    description: 'A medical-grade H13 True HEPA air purifier engineered to capture 99.97% of airborne micro-particles. Styled in a clean cylindrical matte shell with a premium vegan leather carrying strap and brass rivet accents.',
    price: 295.00,
    stock: 18,
    category: 'home_cleaning',
    imageUrl: 'https://images.unsplash.com/photo-1621360841013-c7683c659ec6?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=minimalist+HEPA+air+purifier+white',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20AeroPure%20HEPA%20Air%20Purifier%20(%24295).',
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: false,
    details: [
      'Medical-grade H13 True HEPA filter capturing 99.97% of airborne particles.',
      'Ultra-quiet night mode (only 22dB) with subtle golden ambient glow.',
      'Sleek column design with premium vegan leather carrying strap and brass rivets.',
      'Smart air quality laser sensor with real-time automatic speed adaptation.'
    ],
    specifications: {
      'Room Coverage': 'Up to 450 sq ft',
      'Filter Stages': '3-Stage True HEPA',
      'CADR Rating': '250 m³/h',
      'Materials': 'Alloy Steel, Vegan Leather'
    }
  },
  {
    id: 'hc2',
    name: 'Verdant Aura Sonic Steam Mop',
    description: 'A steam mop that dissolves stubborn kitchen spills and sanitizes hard floors with high-frequency sonic vibrations and micro-heated steam. Accented with brass control levers and a minimalist white shaft.',
    price: 180.00,
    stock: 20,
    category: 'home_cleaning',
    imageUrl: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=white+minimalist+steam+mop',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20Verdant%20Aura%20Sonic%20Steam%20Mop%20(%24180).',
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    details: [
      'Super-heated sonic steam melts sticky messes and sanitizes 99.9% of germs.',
      'Engineered with polished brass levers and a matte-white aluminum shaft.',
      'Dual-sided microfiber scrub pads that are machine washable and durable.',
      'Adjustable steam output optimized for hardwood, marble, and tile.'
    ],
    specifications: {
      'Tank Capacity': '420ml',
      'Heat-up Time': '20 seconds',
      'Cord Length': '25 feet',
      'Power': '1500 Watts'
    }
  },
  {
    id: 'b1',
    name: 'Silken Spa Ribbed Towel Set',
    description: 'An extra-heavy 700 GSM towel set woven entirely from 100% GOTS-certified Aegean organic cotton. Features a lush ribbed weave for elevated absorption and is beautifully finished with a hand-stitched gold silk border.',
    price: 110.00,
    stock: 32,
    category: 'bathroom',
    imageUrl: 'https://images.unsplash.com/photo-1616627547584-bf28cee262db?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=organic+luxury+ribbed+towels+green',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20Silken%20Spa%20Ribbed%20Towel%20Set%20(%24110).',
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    details: [
      'Woven from 100% long-staple organic Aegean cotton.',
      'Extra-heavy 700 GSM weight for unmatched luxury, absorbency, and loft.',
      'Sophisticated ribbed texture finished with a hand-stitched gold silk border.',
      'Certified organic (GOTS) and free from harmful chemicals or synthetic dyes.'
    ],
    specifications: {
      'Set Includes': '2 Bath Towels, 2 Hand Towels, 2 Washcloths',
      'Weight': '700 GSM',
      'Fabric': '100% Organic Aegean Cotton',
      'Certifications': 'GOTS Certified Organic'
    }
  },
  {
    id: 'b2',
    name: 'Aura Sonic Massage Showerhead',
    description: 'A therapeutic showerhead machined from heavy, lead-free solid brass and coated with brushed gold. Features integrated bio-active jade filtration beads that filter chlorine and heavy metals to condition hair and skin.',
    price: 165.00,
    stock: 15,
    category: 'bathroom',
    imageUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=brushed+gold+filtered+showerhead',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20Aura%20Sonic%20Massage%20Showerhead%20(%24165).',
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    details: [
      'Machined from solid, heavy lead-free brass with a brushed gold coating.',
      'Integrated bio-active jade beads that filter chlorine and heavy metals.',
      'Advanced micro-nozzle tech increases water pressure by 150% while saving 30% water.',
      'Three customizable therapy modes: Rain, Pulsating Massage, and Soft Mist.'
    ],
    specifications: {
      'Connection': 'Standard 1/2-inch IPS',
      'Finish': 'Brushed Gold',
      'Material': 'Solid Brass, Jade Beads',
      'Flow Rate': '1.8 GPM'
    }
  },
  {
    id: 'e1',
    name: 'SoundSphere Minimalist Speaker',
    description: 'A 360-degree wireless acoustic speaker encased in sandblasted aluminum with a 24k gold-electroplated circular base stand. Features a premium Kvadrat woven wool grill and incredible acoustic fidelity.',
    price: 350.00,
    stock: 12,
    category: 'electronics',
    imageUrl: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=luxury+minimalist+bluetooth+speaker',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20SoundSphere%20Minimalist%20Speaker%20(%24350).',
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: false,
    details: [
      'True 360-degree high-fidelity acoustics tuned by master sound engineers.',
      'Brushed aluminum outer shell with a real 24k gold-electroplated base stand.',
      'Premium acoustically-transparent woven wool grill cover by Kvadrat.',
      'Wireless Bluetooth 5.2 and AirPlay 2 support with 18-hour rechargeable battery.'
    ],
    specifications: {
      'Output Power': '60 Watts RMS',
      'Battery Life': 'Up to 18 Hours',
      'Connectivity': 'Bluetooth 5.2, Wi-Fi, AirPlay 2',
      'Weight': '2.4 lbs'
    }
  },
  {
    id: 'e2',
    name: 'AirSense MagSafe Charger Stand',
    description: 'An elegant MagSafe wireless charging stand made from solid hand-turned American walnut wood and weighted brushed brass. Powers up your iPhone and AirPods simultaneously on independent fast-charging coils.',
    price: 85.00,
    stock: 40,
    category: 'electronics',
    imageUrl: 'https://images.unsplash.com/photo-1622445262465-2481c4574875?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=wooden+magsafe+charging+stand+brass',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20AirSense%20MagSafe%20Charger%20Stand%20(%2485).',
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    details: [
      'Hand-turned organic walnut wood base with sandblasted brass support arm.',
      'Strong N52 neodymium magnets align iPhone instantly for stable charging.',
      'Dual-charging pad: 15W fast MagSafe for phone and 5W secondary pad for AirPods.',
      'Weighted non-slip rubber base keeps the stand securely in place.'
    ],
    specifications: {
      'Fast Charge': '15W MagSafe Compatible',
      'Dimensions': '4.5 x 3.5 x 5.5 inches',
      'Input': 'USB-C (PD 20W required)',
      'Materials': 'Solid Walnut, Brushed Brass'
    }
  },
  {
    id: 'a1',
    name: 'Carbon Aero Car Air Purifier',
    description: 'An active carbon cup-holder car purifier. Utilizing a cylindrical alloy shell with a real gold trim, it processes cabin air through active HEPA matrices and releases soft negative ion clouds.',
    price: 95.00,
    stock: 22,
    category: 'automotive',
    imageUrl: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=cup+holder+car+air+purifier+hepa',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20Carbon%20Aero%20Car%20Air%20Purifier%20(%2495).',
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    details: [
      'Cylindrical aluminum construction engineered to fit any standard cup holder.',
      'True HEPA filtration combined with active carbon and a built-in negative ionizer.',
      'Whisper-quiet dual-speed turbine fans filter the cabin air in just 5 minutes.',
      'Integrated solid brass aromatherapy capsule to gently diffuse pure essential oils.'
    ],
    specifications: {
      'Dimensions': '2.8 x 2.8 x 6.2 inches',
      'Filter Lifespan': '500 hours (approx. 6 months)',
      'Input': 'USB-C (Power cord included)',
      'Noise Level': '< 28dB'
    }
  },
  {
    id: 'a2',
    name: 'Alcantara Travel Cushion Set',
    description: 'An ergonomic travel bolster and lumbar support pillow set styled in genuine Italian Alcantara microfiber. Accented with custom double-stitched gold-coated borders to offer first-class seating ergonomics.',
    price: 135.00,
    stock: 15,
    category: 'automotive',
    imageUrl: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=alcantara+neck+pillow+car',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20Alcantara%20Travel%20Cushion%20Set%20(%24135).',
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    details: [
      'Hand-crafted from genuine Italian Alcantara microfiber, soft and breathable.',
      'Filled with aerospace-grade slow-rebound memory foam for ultimate spinal support.',
      'Finished with custom double-stitched gold-coated thread borders.',
      'Equipped with adjustable premium elastic bands and micro-suede non-slip backing.'
    ],
    specifications: {
      'Set Includes': '1 Neck Pillow, 1 Lumbar Cushion',
      'Fabric': 'Genuine Italian Alcantara',
      'Filler': '100% Density Memory Foam',
      'Color': 'Forest Green Cover, Gold Stitching'
    }
  },
  {
    id: 'by1',
    name: 'Aura Ceramic Styling Dryer',
    description: 'A whisper-quiet high-speed styling dryer running on a 110,000 RPM BLDC motor. Hand-finished with an elegant matte-white ceramic shell and brushed gold metallic filter rings.',
    price: 260.00,
    stock: 16,
    category: 'beauty',
    imageUrl: 'https://images.unsplash.com/photo-1522335939885-8715702504e7?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=high+speed+brushless+hair+dryer+white+gold',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20Aura%20Ceramic%20Styling%20Dryer%20(%24260).',
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: false,
    details: [
      '110,000 RPM ultra-high-speed brushless BLDC motor dries hair 3x faster.',
      'Advanced smart thermostatic sensor measures airflow temp 100x/second to prevent heat damage.',
      'Equipped with built-in negative ion generator emitting 200 million ions/cm³.',
      'White ceramic housing adorned with brushed gold filter rings and magnetic nozzles.'
    ],
    specifications: {
      'Motor Speed': '110,000 RPM',
      'Power': '1400 Watts',
      'Weight': '0.85 lbs (ultralight)',
      'Accessories': 'Magnetic Styling Concentrator & Diffuser'
    }
  },
  {
    id: 'by2',
    name: 'Jade Face Roller & Gua Sha Set',
    description: 'A luxurious anti-aging face roller and contoured gua sha tool carved from authentic Taiwanese Grade-A natural nephrite jade. Frames and brackets are reinforced with heavy 24k gold-plated zinc alloys.',
    price: 55.00,
    stock: 50,
    category: 'beauty',
    imageUrl: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=natural+jade+roller+gua+sha+set+gold',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20Jade%20Face%20Roller%20%26%20Gua%20Sha%20Set%20(%2455).',
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    details: [
      'Crafted from 100% authentic, hand-carved natural grade-A nephrite jade.',
      'Double-sided squeak-free roller with reinforced gold-gilded zinc alloy frames.',
      'Polished jade gua sha designed to follow the natural contours of the face and jaw.',
      'Promotes lymphatic drainage, boosts blood circulation, and eases muscle tension.'
    ],
    specifications: {
      'Stone Type': '100% Genuine Nephrite Jade',
      'Frame Material': '24k Gold-Plated Zinc Alloy',
      'Packaging': 'Lined satin gift box with gold-foil seal',
      'Origin': 'Ethically mined in Taiwan'
    }
  },
  {
    id: 'p1',
    name: 'Gilded Ceramic Pet Bowl Set',
    description: 'An elevated bamboo stand fitted with heavy white lead-free ceramic bowls. The food and water bowls are highlighted with real hand-painted 24k gold leaf rims.',
    price: 75.00,
    stock: 30,
    category: 'pet_supplies',
    imageUrl: 'https://images.unsplash.com/photo-1615678815958-5910c6811c25?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=elevated+ceramic+dog+bowls+gold+rim',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20Gilded%20Ceramic%20Pet%20Bowl%20Set%20(%2475).',
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    details: [
      'Premium white lead-free ceramic bowls featuring hand-painted 24k gold leaf rims.',
      'Ergonomic raised stand made of water-resistant, durable organic bamboo wood.',
      'Heavy-weight construction with anti-slip silicone feet to prevent spills.',
      'Dishwasher-safe ceramic bowls (hand-wash bamboo stand only).'
    ],
    specifications: {
      'Stand Height': '4.5 inches',
      'Bowl Capacity': '650ml per bowl',
      'Bowl Diameter': '6 inches',
      'Materials': 'Lead-free Ceramic, Raw Bamboo'
    }
  },
  {
    id: 'p2',
    name: 'Orthopedic memory foam pet bed',
    description: 'An orthopedic medical-grade memory foam pet bed covered in ultra-durable 12oz forest green cotton canvas. Features custom tan leather handles and gilded solid brass buckles.',
    price: 155.00,
    stock: 10,
    category: 'pet_supplies',
    imageUrl: 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=orthopedic+canvas+dog+bed+green',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20Orthopedic%20memory%20foam%20pet%20bed%20(%24155).',
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    details: [
      '4-inch therapeutic medical-grade orthopedic foam base to support pet joints.',
      'Ultra-durable, tear-resistant heavy cotton canvas cover in rich forest green.',
      'Accented with genuine tan leather handles and gilded metallic hardware.',
      'Removable, water-resistant inner liner and fully machine-washable outer cover.'
    ],
    specifications: {
      'Dimensions': '36 x 28 x 7 inches (Medium/Large)',
      'Foam Type': 'Orthopedic Egg-Crate Foam',
      'Fabric': '100% Cotton Canvas (12oz)',
      'Hardware': 'Solid Brass Buckles'
    }
  },
  {
    id: 'o1',
    name: 'Scribe Brass Fountain Pen',
    description: 'A solid brass body pen with a rich forest green matte lacquered coating. Outfitted with a premium German 18k gold-plated medium-sized nib, providing effortless, fluid ink release.',
    price: 120.00,
    stock: 25,
    category: 'office',
    imageUrl: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=solid+brass+fountain+pen+green',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20Scribe%20Brass%20Fountain%20Pen%20(%24120).',
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: false,
    details: [
      'Sleek solid brass body with a rich forest green matte lacquered finish.',
      'Custom hand-polished 18k gold-plated medium-sized nib made in Germany.',
      'Perfectly balanced center of gravity designed for smooth, effortless writing.',
      'Includes a premium ink converter and an elegant leather travel sleeve.'
    ],
    specifications: {
      'Nib Size': 'Medium (0.5mm)',
      'Weight': '42g (perfectly weighted)',
      'Materials': 'Solid Brass, 18k Gold Plating',
      'Cartridge System': 'Standard International Converter'
    }
  },
  {
    id: 'o2',
    name: 'Leather Desk Pad & Organizer',
    description: 'A vegetable-tanned full-grain leather desk liner, developed to age gracefully with a beautiful patina. Accented with gold-leaf borders and equipped with integrated magnetic cord anchors.',
    price: 140.00,
    stock: 18,
    category: 'office',
    imageUrl: 'https://images.unsplash.com/photo-1632292224971-0d45778bd364?auto=format&fit=crop&q=80&w=800',
    buyOnAmazonUrl: 'https://www.amazon.com/s?k=leather+desk+pad+green+gold',
    whatsappInquiryUrl: 'https://wa.me/917359292925?text=Hi%20Zenvaiya%2C%20I%20am%20interested%20in%20the%20Leather%20Desk%20Pad%20%26%20Organizer%20(%24140).',
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    details: [
      'Crafted from vegetable-tanned full-grain leather that develops a beautiful patina.',
      'Spacious desk mat surface accented by a subtle gold-leaf embossed logo.',
      'Built-in top magnetic cable organizer band and document storage flap.',
      'Non-slip natural cork backing protects your table surfaces from any scratching.'
    ],
    specifications: {
      'Dimensions': '31.5 x 15.7 inches',
      'Leather Origin': 'Tuscany, Italy',
      'Thickness': '2.5 mm',
      'Backing': '100% Eco-Friendly Cork'
    }
  }
];

export const INITIAL_BANNERS: Banner[] = [
  {
    id: 'b1',
    title: 'Minimalist Tech & Sound Essentials',
    subtitle: 'Nourish your space with the flawless engineering of our sandblasted aluminum and gold-gilded high-fidelity speakers.',
    imageUrl: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&q=80&w=1200',
    link: '/categories?category=electronics',
    isActive: true
  },
  {
    id: 'b2',
    title: 'The Modern Chef\'s Sanctuary',
    subtitle: 'Upgrade your culinary rituals with hand-forged 67-layer Japanese Damascus blades and variable-temp smart kettles.',
    imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=1200',
    link: '/categories?category=kitchen',
    isActive: true
  },
  {
    id: 'b3',
    title: 'Refined Writing & Workspaces',
    subtitle: 'Scribe your legacy with solid brass German-nib fountain pens and full-grain Italian leather desk organizers.',
    imageUrl: 'https://images.unsplash.com/photo-1527891751199-7225231a68dd?auto=format&fit=crop&q=80&w=1200',
    link: '/categories?category=office',
    isActive: true
  }
];
