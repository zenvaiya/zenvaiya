/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, MapPin, Phone, Mail, Clock, HelpCircle, ChevronDown, CheckCircle, Loader2 } from 'lucide-react';
import { ContactMessage } from '../types';

interface ContactViewProps {
  onAddMessage: (msg: Omit<ContactMessage, 'id' | 'date'>) => void;
}

export default function ContactView({ onAddMessage }: ContactViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // FAQ Accordion State
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Db state
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchContactContent() {
      try {
        const res = await fetch('/api/page-contents/contact');
        if (res.ok) {
          const json = await res.json();
          setData(json.content);
        }
      } catch (err) {
        console.error("Failed to fetch Contact content from db:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchContactContent();
  }, []);

  // Safe fallback defaults
  const intro = {
    tagline: data?.intro?.tagline || "Customer Relations",
    title: data?.intro?.title || "Connect with Zenvaiya",
    description: data?.intro?.description || "Whether inquiring about custom sizes, wholesale options, corporate gifting collections, or shipping logistics, our design concierge is at your service."
  };

  const coordinates = {
    ateliers: {
      title: data?.coordinates?.ateliers?.title || "Design Ateliers",
      address: data?.coordinates?.ateliers?.address || "Zenvaiya House, Alkapuri, Vadodara, Gujarat, 390007, India",
      support: data?.coordinates?.ateliers?.support || "With support offices in Cupertino, CA"
    },
    email: {
      title: data?.coordinates?.email?.title || "Digital Mail",
      address: data?.coordinates?.email?.address || "concierge@zenvaiya.com",
      response: data?.coordinates?.email?.response || "Direct response within 12 hours"
    },
    whatsapp: {
      title: data?.coordinates?.whatsapp?.title || "WhatsApp Line",
      number: data?.coordinates?.whatsapp?.number || "+91 73592 92925 (Concierge Consultation)",
      link: data?.coordinates?.whatsapp?.link || "https://wa.me/917359292925?text=Hello%20Zenvaiya%20Concierge"
    },
    hours: {
      title: data?.coordinates?.hours?.title || "Studio Hours",
      schedule: data?.coordinates?.hours?.schedule || "Monday – Friday: 09:00 – 18:00 JST",
      note: data?.coordinates?.hours?.note || "Support closed during international holiday seasons"
    }
  };

  const bespoke = {
    title: data?.bespoke?.title || "Bespoke Customization & Events",
    description: data?.bespoke?.description || "We offer bespoke custom finishes, laser engraving, and custom-scented botanical diffusers for clean premium spaces, hotels, and retreats. Contact us to receive our private physical catalog."
  };

  const faqs = data?.faqs || [
    {
      q: 'Do you offer worldwide carbon-neutral delivery?',
      a: 'Absolutely. We dispatch all global orders via secure, carbon-neutral courier partnerships. Delivery usually takes 3 to 5 business days, with real-time digital tracking provided upon shipment.'
    },
    {
      q: 'Where are your 24k gold leaf details sourced?',
      a: 'Our custom gilding is executed by certified master metal-beating studios in Vadodara and Ahmedabad, Gujarat, India. We use authentic 24-karat mineral gold leaf for all custom hand-applied accents.'
    },
    {
      q: 'Are your electronic items compatible with global voltage standards?',
      a: 'Yes, our electronic and technology products are designed with smart dual-voltage transformers (110V–240V) to operate seamlessly in any country, and ship with country-specific adapter cables.'
    },
    {
      q: 'What is your return policy on premium collections?',
      a: 'We accept returns on unused, unopened products in their original packaging with gold safety seals intact within 30 days of receipt.'
    }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) return;

    onAddMessage({ name, email, subject, message });
    
    // Reset form & show elegant success
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setSubmitted(true);

    setTimeout(() => {
      setSubmitted(false);
    }, 5000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-20 font-sans animate-fade-in" id="contact-view">
      {loading && (
        <div className="flex items-center justify-center gap-2 py-4 text-xs text-stone-400 font-mono">
          <Loader2 className="animate-spin text-brand-gold" size={14} />
          Loading Contact Credentials...
        </div>
      )}

      {/* 1. Header Intro */}
      <section className="text-center max-w-2xl mx-auto space-y-3" id="contact-intro">
        <span className="text-[10px] tracking-[0.35em] text-brand-gold uppercase font-bold block">{intro.tagline}</span>
        <h1 className="font-serif text-3xl sm:text-5xl text-brand-green-dark tracking-wide font-normal">{intro.title}</h1>
        <p className="text-xs sm:text-sm text-stone-500 leading-relaxed font-light">
          {intro.description}
        </p>
      </section>

      {/* 2. Main Contact Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12" id="contact-details-grid">
        
        {/* Left Column: Coordinates & Information */}
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-2">
            <span className="text-[10px] tracking-widest text-brand-gold font-bold uppercase block">Our Coordinates</span>
            <h2 className="font-serif text-xl sm:text-2xl text-brand-green-dark font-normal">Concierge & Design Studio</h2>
          </div>

          <div className="space-y-6 text-xs sm:text-sm text-stone-600">
            <div className="flex items-start gap-4">
              <div className="p-2.5 bg-brand-green-light rounded-full text-brand-green-medium border border-brand-green-medium/10 mt-1">
                <MapPin size={16} className="text-brand-gold" />
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-brand-green-dark font-serif text-sm">{coordinates.ateliers.title}</p>
                <p className="font-light leading-relaxed">{coordinates.ateliers.address}</p>
                <p className="font-light text-stone-400">{coordinates.ateliers.support}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2.5 bg-brand-green-light rounded-full text-brand-green-medium border border-brand-green-medium/10 mt-1">
                <Mail size={16} className="text-brand-gold" />
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-brand-green-dark font-serif text-sm">{coordinates.email.title}</p>
                <p className="font-light hover:text-brand-gold cursor-pointer">{coordinates.email.address}</p>
                <p className="text-[10px] text-stone-400 font-light">{coordinates.email.response}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2.5 bg-brand-green-light rounded-full text-brand-green-medium border border-brand-green-medium/10 mt-1">
                <Phone size={16} className="text-brand-gold" />
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-brand-green-dark font-serif text-sm">{coordinates.whatsapp.title}</p>
                <a 
                  href={coordinates.whatsapp.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-light text-brand-green-medium hover:text-brand-gold transition-colors font-medium flex items-center gap-1 font-mono text-xs"
                >
                  {coordinates.whatsapp.number}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2.5 bg-brand-green-light rounded-full text-brand-green-medium border border-brand-green-medium/10 mt-1">
                <Clock size={16} className="text-brand-gold" />
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-brand-green-dark font-serif text-sm">{coordinates.hours.title}</p>
                <p className="font-light leading-relaxed">{coordinates.hours.schedule}</p>
                <p className="text-[10px] text-stone-400 font-light">{coordinates.hours.note}</p>
              </div>
            </div>
          </div>

          <div className="p-5 bg-brand-green-dark text-white rounded-lg border border-brand-gold/30 space-y-3 shadow-md">
            <h4 className="font-serif text-sm text-brand-gold font-medium">{bespoke.title}</h4>
            <p className="text-xs text-stone-300 leading-relaxed font-light">
              {bespoke.description}
            </p>
          </div>
        </div>

        {/* Right Column: Interactive Form */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-xl border border-stone-100 shadow-sm space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] tracking-widest text-brand-gold font-bold uppercase block">Inquiry Portal</span>
            <h2 className="font-serif text-xl sm:text-2xl text-brand-green-dark font-normal">Contact Our Concierge</h2>
          </div>

          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-brand-green-light border border-brand-green-medium/20 rounded-lg p-6 text-center space-y-3"
              >
                <div className="text-brand-green-medium flex justify-center"><CheckCircle size={40} className="text-brand-gold" /></div>
                <h3 className="font-serif text-lg text-brand-green-dark font-medium">Message Received Successfully</h3>
                <p className="text-xs text-stone-500 max-w-md mx-auto leading-relaxed font-light">
                  Thank you. Your inquiry has been routed directly to our Concierge Team. A specialist will review your details and respond to you shortly at the email address provided.
                </p>
                <p className="text-[10px] text-stone-400 font-mono">Reference: #ZNV-{Math.floor(1000 + Math.random() * 9000)}</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" id="contact-form">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500 block">Your Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Eleanor Vance"
                      className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none placeholder-stone-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500 block">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="eleanor@luxury.com"
                      className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none placeholder-stone-400"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500 block">Subject / Product Collection *</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Inquiry regarding Zenvaiya Damascus Knife"
                    className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none placeholder-stone-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500 block">Your Message / Request details *</label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Provide specific details about your query or requested order customization..."
                    className="w-full bg-stone-50 border border-stone-200 focus:border-brand-gold p-3 rounded text-xs focus:outline-none placeholder-stone-400 leading-relaxed resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-brand-green-dark hover:bg-brand-green-medium text-white text-xs font-semibold uppercase tracking-[0.25em] transition-all rounded shadow-md flex items-center justify-center gap-2 border border-brand-green-dark text-center"
                  id="contact-submit"
                >
                  <Send size={12} className="text-brand-gold" />
                  <span>Submit Inquiry</span>
                </button>
              </form>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* 3. FAQ Accordion Section */}
      <section className="space-y-8" id="contact-faq">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-[9px] tracking-widest text-brand-gold font-bold uppercase block">Answers to common inquiries</span>
          <h2 className="font-serif text-2xl sm:text-3.5xl text-brand-green-dark tracking-wide font-normal">Frequently Asked Questions</h2>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq: any, idx: number) => {
            const isOpen = activeFaq === idx;
            return (
              <div 
                key={idx} 
                className="bg-white border border-stone-100 rounded-lg overflow-hidden transition-all duration-300 shadow-xs"
              >
                <button
                  onClick={() => setActiveFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between text-xs sm:text-sm font-medium text-brand-green-dark hover:text-brand-gold transition-colors focus:outline-none"
                >
                  <span className="font-serif tracking-wide">{faq.q}</span>
                  <ChevronDown 
                    size={16} 
                    className={`text-brand-gold transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="px-6 pb-5 pt-1 text-xs text-stone-500 leading-relaxed font-light border-t border-stone-50">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
