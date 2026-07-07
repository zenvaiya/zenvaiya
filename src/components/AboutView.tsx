/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Award, Compass, Heart, ShieldAlert, Sparkles, BookOpen, Loader2 } from 'lucide-react';

export default function AboutView() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAboutContent() {
      try {
        const res = await fetch('/api/page-contents/about');
        if (res.ok) {
          const json = await res.json();
          setData(json.content);
        }
      } catch (err) {
        console.error("Failed to fetch About Us content from db:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAboutContent();
  }, []);

  // Safe fallback defaults
  const intro = {
    tagline: data?.intro?.tagline || "Our Heritage & Philosophy",
    title: data?.intro?.title || "Elevating daily objects with absolute design purity",
    description: data?.intro?.description || "Founded at the intersection of professional materials, modern ergonomics, and timeless minimal aesthetics, Zenvaiya creates high-fidelity premium goods. Our name represents Zenith (ultimate potential) and Vaiya (vitality, dynamic motion). We deliver products that turn standard home environments into sanctuaries."
  };

  const sourcing = {
    tagline: data?.sourcing?.tagline || "Material Purity",
    title: data?.sourcing?.title || "The Sourcing Ritual",
    description1: data?.sourcing?.description1 || "We work with small, boutique craft guilds and certified high-technology workshops around the globe. Our materials, such as genuine Italian Alcantara microfiber, full-grain vegetable-tanned leather, lead-free white ceramic, and Japanese VG-10 Damascus steel, are sourced with immaculate standards.",
    quote: data?.sourcing?.quote || "We believe that real luxury is silent. It doesn't rush. By respecting the raw purity of natural wood, stone, metals, and fine fibers, we curate objects that perform in complete harmony with your daily routines.",
    description2: data?.sourcing?.description2 || "This deliberate slow selection process guarantees that every item retains its structural vitality, remaining durable, beautiful, and deeply satisfying to touch and use.",
    imageUrl: data?.sourcing?.imageUrl || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800"
  };

  const pillars = {
    tagline: data?.pillars?.tagline || "The Pillars of Zenvaiya",
    title: data?.pillars?.title || "Our Quality Covenant",
    pillar1: {
      title: data?.pillars?.pillar1?.title || "Impeccable Finishes",
      description: data?.pillars?.pillar1?.description || "We accent our items with active 24k gold leaf, brushed brass, and matte sandblasted aluminum. These features catch natural sunlight, elevate standard rooms, and reflect exquisite design purity."
    },
    pillar2: {
      title: data?.pillars?.pillar2?.title || "True Traceability",
      description: data?.pillars?.pillar2?.description || "We stand by our material chains. From the forest of origin for our American walnut desk stands to the specific alloy furnaces, we maintain an uncompromising standard of high-fidelity tracking."
    },
    pillar3: {
      title: data?.pillars?.pillar3?.title || "Zero Toxins & Fillers",
      description: data?.pillars?.pillar3?.description || "We specify non-toxic finishes, water-based varnishes, food-grade steel alloys, and organic natural textiles. No harmful chemical outgassing or heavy petrochemical polymers. Only pure physical materials."
    }
  };

  const engineering = {
    tagline: data?.engineering?.tagline || "Exceptional Engineering",
    title: data?.engineering?.title || "The Alchemy of Metal & Leather",
    description1: data?.engineering?.description1 || "In modern design, less is more. At Zenvaiya, we merge ancient materials with Apple-like minimalism and Amazon-like delivery ease. Our design laboratory ensures optimal weight distribution, crisp magnetic connections, and fluid tactile responses for each product.",
    description2: data?.engineering?.description2 || "By avoiding bloated feature sets and focusing on pristine core functionality, we build timeless products that stand as beautiful monuments inside your living space.",
    imageUrl: data?.engineering?.imageUrl || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800"
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-20 font-sans" id="about-view">
      {loading && (
        <div className="flex items-center justify-center gap-2 py-4 text-xs text-stone-400 font-mono">
          <Loader2 className="animate-spin text-brand-gold" size={14} />
          Loading Heritage Data...
        </div>
      )}

      {/* Section 1: Editorial Title */}
      <section className="text-center max-w-3xl mx-auto space-y-4" id="about-intro">
        <motion.span 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-[10px] tracking-[0.35em] text-brand-gold uppercase font-bold block"
        >
          {intro.tagline}
        </motion.span>
        <motion.h1 
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-serif text-3xl sm:text-5xl tracking-wide text-brand-green-dark font-normal leading-tight"
        >
          {intro.title}
        </motion.h1>
        <div className="h-[2px] w-12 bg-brand-gold mx-auto my-6" />
        <motion.p 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="text-stone-500 text-xs sm:text-sm leading-relaxed font-light"
        >
          {intro.description}
        </motion.p>
      </section>

      {/* Section 2: Splendid Split Layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center" id="about-sourcing">
        <div className="lg:col-span-6 space-y-6">
          <span className="text-[9px] tracking-widest text-brand-gold font-bold uppercase block">{sourcing.tagline}</span>
          <h2 className="font-serif text-2xl sm:text-3.5xl text-brand-green-dark tracking-wide font-normal leading-tight">
            {sourcing.title}
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
            {sourcing.description1}
          </p>
          <blockquote className="border-l-2 border-brand-gold pl-4 py-1 italic text-xs text-brand-green-medium font-medium leading-relaxed">
            "{sourcing.quote}"
          </blockquote>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
            {sourcing.description2}
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="relative rounded-xl overflow-hidden shadow-lg h-96 group">
            <img
              src={sourcing.imageUrl}
              alt="Premium Materials"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
            />
            <div className="absolute inset-0 bg-brand-green-dark/15 mix-blend-multiply" />
          </div>
        </div>
      </section>

      {/* Section 3: Value Pillars Grid */}
      <section className="bg-brand-green-light rounded-xl p-8 sm:p-12 border border-brand-green-medium/10 space-y-12" id="about-pillars">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-[9px] tracking-widest text-brand-gold font-bold uppercase block">{pillars.tagline}</span>
          <h2 className="font-serif text-2xl sm:text-3.5xl text-brand-green-dark tracking-wide font-normal">{pillars.title}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg border border-stone-100 space-y-4 shadow-xs">
            <div className="p-3 bg-brand-green-light rounded-full text-brand-green-medium w-fit border border-brand-green-medium/10">
              <Sparkles size={18} className="text-brand-gold" />
            </div>
            <h3 className="font-serif text-base text-brand-green-dark font-medium">{pillars.pillar1.title}</h3>
            <p className="text-xs text-stone-500 leading-relaxed font-light">
              {pillars.pillar1.description}
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg border border-stone-100 space-y-4 shadow-xs">
            <div className="p-3 bg-brand-green-light rounded-full text-brand-green-medium w-fit border border-brand-green-medium/10">
              <Compass size={18} className="text-brand-gold" />
            </div>
            <h3 className="font-serif text-base text-brand-green-dark font-medium">{pillars.pillar2.title}</h3>
            <p className="text-xs text-stone-500 leading-relaxed font-light">
              {pillars.pillar2.description}
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg border border-stone-100 space-y-4 shadow-xs">
            <div className="p-3 bg-brand-green-light rounded-full text-brand-green-medium w-fit border border-brand-green-medium/10">
              <BookOpen size={18} className="text-brand-gold" />
            </div>
            <h3 className="font-serif text-base text-brand-green-dark font-medium">{pillars.pillar3.title}</h3>
            <p className="text-xs text-stone-500 leading-relaxed font-light">
              {pillars.pillar3.description}
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: Materials Integration Editorial Callout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center" id="about-gold">
        <div className="lg:col-span-6 order-2 lg:order-1">
          <div className="relative rounded-xl overflow-hidden shadow-lg h-96 group">
            <img
              src={engineering.imageUrl}
              alt="Exquisite design process"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
            />
            <div className="absolute inset-0 bg-stone-900/10" />
          </div>
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2 space-y-6">
          <span className="text-[9px] tracking-widest text-brand-gold font-bold uppercase block">{engineering.tagline}</span>
          <h2 className="font-serif text-2xl sm:text-3.5xl text-brand-green-dark tracking-wide font-normal leading-tight">
            {engineering.title}
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
            {engineering.description1}
          </p>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
            {engineering.description2}
          </p>
          <div className="flex items-center gap-4 pt-2">
            <div className="text-center">
              <h4 className="font-serif text-2xl text-brand-gold font-medium">100%</h4>
              <p className="text-[9px] text-stone-400 uppercase tracking-widest font-semibold">Quality Monitored</p>
            </div>
            <div className="h-8 w-[1px] bg-stone-200" />
            <div className="text-center">
              <h4 className="font-serif text-2xl text-brand-gold font-medium">Global</h4>
              <p className="text-[9px] text-stone-400 uppercase tracking-widest font-semibold">Artisan Sourced</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
