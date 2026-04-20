import React from 'react';
import { motion } from 'motion/react';
import { Truck, RotateCcw, ShieldCheck, Globe, Package, Clock, CreditCard, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ShippingReturns() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-20 md:py-32">
      <Link to="/instruments" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-white mb-10 transition-colors">
        <ArrowLeft size={16} /> Back to Catalog
      </Link>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-16"
      >
        <header className="border-b border-white/10 pb-10">
          <h1 className="text-4xl md:text-6xl font-display font-bold mb-4">Shipping & <span className="text-primary">Returns</span></h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            We understand that musical instruments are personal. Our policies are designed to ensure your gear arrives safely and you stay satisfied.
          </p>
        </header>

        {/* Shipping Section */}
        <section className="space-y-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <Truck size={24} />
            </div>
            <h2 className="text-2xl font-bold">Shipping Policy</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="glass p-8 rounded-3xl border-white/5 space-y-4">
              <h3 className="font-bold flex items-center gap-2"><Globe size={18} className="text-primary" /> Global Reach</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We ship to over 50 countries. Every instrument is professionally packed in climate-controlled, shock-absorbent containers to protect the wood and electronics.
              </p>
            </div>
            <div className="glass p-8 rounded-3xl border-white/5 space-y-4">
              <h3 className="font-bold flex items-center gap-2"><Clock size={18} className="text-primary" /> Processing Time</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Standard orders are processed within 24-48 hours. Custom shop instruments and vintage pieces undergo a final 48-hour inspection before shipping.
              </p>
            </div>
          </div>

          <div className="bg-muted/30 rounded-3xl p-8 border border-white/5">
            <h3 className="font-bold mb-4">Shipping Rates (INR)</h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between py-3 border-b border-white/5">
                <span className="text-muted-foreground">Domestic (India)</span>
                <span className="font-bold text-primary">₹150 (FREE over ₹1,500)</span>
              </div>
              <div className="flex justify-between py-3 border-b border-white/5">
                <span className="text-muted-foreground">International Economy</span>
                <span className="font-bold">₹4,500</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-muted-foreground">International Express (Insured)</span>
                <span className="font-bold">₹9,000</span>
              </div>
            </div>
          </div>
        </section>

        {/* Returns Section */}
        <section className="space-y-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <RotateCcw size={24} />
            </div>
            <h2 className="text-2xl font-bold">Returns & Exchanges</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 space-y-3">
              <div className="w-10 h-10 rounded-full bg-muted mx-auto flex items-center justify-center text-primary"><Package size={20} /></div>
              <h4 className="font-bold">45-Day Window</h4>
              <p className="text-xs text-muted-foreground">Try it at home. If it's not the right "vibe", return it within 45 days.</p>
            </div>
            <div className="text-center p-6 space-y-3">
              <div className="w-10 h-10 rounded-full bg-muted mx-auto flex items-center justify-center text-primary"><ShieldCheck size={20} /></div>
              <h4 className="font-bold">Full Refund</h4>
              <p className="text-xs text-muted-foreground">Money back guarantee on all non-custom shop instruments. No restocking fees.</p>
            </div>
            <div className="text-center p-6 space-y-3">
              <div className="w-10 h-10 rounded-full bg-muted mx-auto flex items-center justify-center text-primary"><CreditCard size={20} /></div>
              <h4 className="font-bold">Fast Processing</h4>
              <p className="text-xs text-muted-foreground">Refunds are processed back to your original method within 3-5 business days.</p>
            </div>
          </div>
        </section>

        {/* Footer Info */}
        <div className="p-8 rounded-3xl bg-primary/5 border border-primary/10">
          <h4 className="font-bold mb-2">Damaged in Transit?</h4>
          <p className="text-sm text-muted-foreground mb-4">
            If your instrument arrives with even the slightest blemish from shipping, take photos immediately and contact us. We will arrange a priority replacement or full refund at no cost to you.
          </p>
          <Link to="/contact" className="text-primary font-bold text-sm hover:underline">Contact Claims Team →</Link>
        </div>
      </motion.div>
    </div>
  );
}
