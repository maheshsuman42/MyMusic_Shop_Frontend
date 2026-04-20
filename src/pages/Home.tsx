import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Music, ArrowRight, Star, ShieldCheck, Truck, Heart, Mail } from 'lucide-react';
import { api } from '../services/api';
import { formatCurrency, cn } from '../lib/utils';
import { useWishlistStore } from '../store/useWishlistStore';
import { useToastStore } from '../store/useToastStore';

export default function Home() {
  const [featured, setFeatured] = useState<any[]>([]);
  const { wishlist, toggleWishlist } = useWishlistStore();
  const { addToast } = useToastStore();
  const [email, setEmail] = useState('');

  useEffect(() => {
    api.getProducts().then(data => setFeatured(data.slice(0, 4)));
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    addToast('Successfully subscribed to newsletter!', 'success');
    setEmail('');
  };

  const categories = [
    { name: 'Guitar', icon: Music, image: 'https://images.unsplash.com/photo-1549213821-4708d624e1d1?auto=format&fit=crop&q=80&w=800' },
    { name: 'Piano', icon: Music, image: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?auto=format&fit=crop&q=80&w=800' },
    { name: 'Keyboard', icon: Music, image: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&q=80&w=800' },
    { name: 'Flute', icon: Music, image: 'https://images.unsplash.com/photo-1596568297003-8e9a6e14a66a?auto=format&fit=crop&q=80&w=800' },
    { name: 'Drums', icon: Music, image: 'https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?auto=format&fit=crop&q=80&w=800' },
    { name: 'Accessories', icon: Music, image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&q=80&w=800' },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative h-[90vh] overflow-hidden">
        <div className="absolute inset-0">
            <img 
              src="https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&q=80&w=2000" 
              className="w-full h-full object-cover opacity-40"
              alt="Hero Background"
              referrerPolicy="no-referrer"
            />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 h-full flex flex-col justify-center items-start">
          <motion.h1 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl sm:text-6xl md:text-8xl font-display font-bold leading-tight mb-6"
          >
            Where <span className="gradient-text">Music</span> <br /> Finds Its Soul.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-muted-foreground max-w-xl mb-10"
          >
            Experience the finest collection of professional instruments. From legendary electric guitars to artisan digital pianos.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Link to="/instruments" className="px-8 py-4 bg-primary text-black font-bold text-lg rounded-full hover:scale-105 transition-transform flex items-center gap-2">
              Explore Collection <ArrowRight size={20} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-display font-bold mb-10">Select Your <span className="text-primary">Passion</span></h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4 md:gap-6">
          {categories.map((cat, idx) => (
            <Link to={`/instruments?cat=${cat.name}`} key={idx} className="group relative h-48 md:h-80 rounded-2xl overflow-hidden block">
              <img 
                src={cat.image} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                alt={cat.name} 
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
              <div className="absolute inset-0 p-4 md:p-6 flex flex-col justify-end">
                <h3 className="text-lg md:text-2xl font-bold">{cat.name}</h3>
                <p className="text-xs md:text-sm text-primary flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  View All <ArrowRight size={14} />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-display font-bold">Featured <span className="text-primary">Instruments</span></h2>
            <p className="text-muted-foreground mt-2">Curated for exceptional performance and tone.</p>
          </div>
          <Link to="/instruments" className="text-primary font-bold flex items-center gap-1 hover:underline">
            View All <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {featured.map((p) => (
            <motion.div 
              whileHover={{ y: -10 }}
              key={p.id} 
              className="bg-card rounded-2xl overflow-hidden border border-white/5 hover:border-primary/20 transition-all group relative"
            >
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  toggleWishlist(p.id);
                }}
                className={cn(
                  "absolute top-4 right-4 p-2 rounded-full backdrop-blur-md border transition-all z-20",
                  wishlist.includes(p.id)
                    ? "bg-red-500/20 border-red-500/50 text-red-500"
                    : "bg-black/40 border-white/10 text-white hover:bg-black/60 opacity-0 group-hover:opacity-100"
                )}
              >
                <Heart size={16} className={cn(wishlist.includes(p.id) && "fill-red-500")} />
              </button>

              <Link to={`/instruments/${p.id}`} className="block relative aspect-square overflow-hidden bg-muted">
                <img 
                  src={p.images[0]?.url || 'https://via.placeholder.com/400'} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                  alt={p.name}
                  referrerPolicy="no-referrer"
                />
              </Link>
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs text-primary font-bold uppercase tracking-wider">{p.category}</span>
                  <div className="flex items-center gap-1">
                    <Star size={12} className={cn("text-primary", p.rating > 0 ? "fill-primary" : "")} />
                    <span className="text-xs text-foreground">{p.rating > 0 ? p.rating.toFixed(1) : 'New'}</span>
                  </div>
                </div>
                <h3 className="font-bold text-lg mb-2 truncate">{p.name}</h3>
                <p className="text-primary font-display font-bold text-xl">{formatCurrency(p.price)}</p>
                <Link to={`/instruments/${p.id}`} className="mt-4 w-full block py-2 text-center text-sm font-bold border border-white/10 rounded-lg hover:border-primary hover:text-primary transition-colors">
                  View Details
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-muted/30 py-20">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6">
              <ShieldCheck size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">Certified Authentic</h3>
            <p className="text-muted-foreground text-sm">Every instrument is inspected and certified by our expert luthiers.</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6">
              <Truck size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">Secure Global Shipping</h3>
            <p className="text-muted-foreground text-sm">Insured shipping with professional-grade protective packaging.</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6">
              <Star size={32} />
            </div>
            <h3 className="text-xl font-bold mb-2">Lifetime Support</h3>
            <p className="text-muted-foreground text-sm">Join our community and get lifetime guidance on gear maintenance.</p>
          </div>
        </div>
      </section>
      {/* Newsletter */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="glass p-12 md:p-20 rounded-[3rem] border-white/5 relative overflow-hidden text-center scale-up-hover transition-all">
          <div className="absolute inset-0 bg-primary/5 -z-10" />
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-5xl font-display font-bold mb-6">Join the <span className="text-primary italic">Backstage</span></h2>
            <p className="text-muted-foreground mb-10 text-lg">Receive exclusive offers, rare instrument drops, and expert curations directly in your inbox.</p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4">
              <div className="flex-grow relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address" 
                  className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-6 outline-none focus:border-primary transition-all text-sm font-medium"
                  required
                />
              </div>
              <button className="px-10 py-4 bg-primary text-black font-bold rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-xl shadow-primary/20">
                Subscribe Now
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
