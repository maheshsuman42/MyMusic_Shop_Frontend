import React from 'react';
import { motion } from 'motion/react';
import { Music, Award, Users, Globe, Play, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function About() {
  const stats = [
    { label: 'Years Experience', value: '25+', icon: Award },
    { label: 'Happy Musicians', value: '50k+', icon: Users },
    { label: 'Worldwide Stores', value: '12', icon: Globe },
    { label: 'Instruments Sold', value: '100k+', icon: Music },
  ];

  return (
    <div className="pb-20">
      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=2070&auto=format&fit=crop" 
            alt="Music Studio" 
            className="w-full h-full object-cover opacity-30 scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/50 to-background" />
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.span 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-primary font-bold uppercase tracking-[0.3em] text-sm mb-4 block"
          >
            Since 1998
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-display font-bold mb-6 italic"
          >
            Crafting the Future of <span className="text-primary">Sound</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground leading-relaxed"
          >
            MY MUSIC SHOP is more than a music store. We are a community of artisans, musicians, and dreamers dedicated to the pursuit of acoustic perfection.
          </motion.p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-4 -mt-16 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
          {stats.map((stat, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="glass p-8 rounded-3xl text-center group hover:border-primary/50 transition-colors"
            >
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary group-hover:text-black transition-all">
                <stat.icon size={24} />
              </div>
              <p className="text-3xl font-display font-bold mb-1">{stat.value}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Story Section */}
      <section className="max-w-7xl mx-auto px-4 py-32 grid lg:grid-cols-2 gap-20 items-center">
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="space-y-8"
        >
          <h2 className="text-4xl font-display font-bold">Our <span className="text-primary">Legacy</span></h2>
          <div className="space-y-6 text-muted-foreground text-lg leading-relaxed">
            <p>
              Founded in a small workshop in 1998, MY MUSIC SHOP began with a simple mission: to provide musicians with instruments that don't just produce sound, but evoke emotion.
            </p>
            <p>
              What started as a boutique guitar shop has grown into a global destination for instrument connoisseurs. We've spent decades building relationships with legendary luthiers and pioneering manufacturers to curate a collection that is unparalleled in quality.
            </p>
            <p>
              Every instrument that leaves our showroom undergoes a rigorous 50-point inspection by our master technicians, ensuring it arrives at your doorstep ready to make magic.
            </p>
          </div>
          <button className="flex items-center gap-2 text-primary font-bold group">
            Learn more about our craftsmanship <ChevronRight className="group-hover:translate-x-2 transition-transform" />
          </button>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative aspect-square rounded-[3rem] overflow-hidden group"
        >
          <img 
            src="https://images.unsplash.com/photo-1550985616-10810253b84d?q=80&w=2040&auto=format&fit=crop" 
            alt="Workshop" 
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
          />
          <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
             <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-black">
                <Play fill="currentColor" size={32} className="ml-1" />
             </div>
          </div>
        </motion.div>
      </section>

      {/* Approach Section */}
      <section className="bg-card py-32 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-20">
          <div className="max-w-2xl mx-auto space-y-4">
             <h2 className="text-4xl font-display font-bold italic">The <span className="text-primary">Music Shop</span> Standard</h2>
             <p className="text-muted-foreground">We believe that every musician deserves an instrument that reflects their unique artistic voice.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {[
              { 
                title: 'Curated Selection', 
                desc: 'We only stock instruments that meet our strict standards for tone, playability, and aesthetic beauty.',
                icon: Music 
              },
              { 
                title: 'Expert Guidance', 
                desc: 'Our staff are all active musicians who understand the soul of the instruments they sell.',
                icon: Users 
              },
              { 
                title: 'Lifetime Support', 
                desc: 'When you buy from us, you join our family. We provide ongoing maintenance and advice.',
                icon: Award 
              }
            ].map((item, idx) => (
              <div key={idx} className="space-y-6">
                <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto text-primary">
                  <item.icon size={32} />
                </div>
                <h4 className="text-xl font-bold">{item.title}</h4>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-4 py-32 text-center">
        <div className="glass p-16 rounded-[3rem] space-y-8 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
           <h2 className="text-4xl md:text-5xl font-display font-bold">Ready to find your <span className="text-primary">perfect match?</span></h2>
           <p className="text-muted-foreground text-lg">Explore our collection of hand-picked instruments today.</p>
           <div className="flex flex-col sm:flex-row gap-4 justify-center">
             <Link to="/instruments" className="px-10 py-4 bg-primary text-black font-bold rounded-2xl hover:scale-105 transition-transform flex items-center justify-center">
                Browse Shop
             </Link>
             <Link to="/contact" className="px-10 py-4 border border-white/10 rounded-2xl font-bold hover:bg-white hover:text-black transition-all flex items-center justify-center">
                Visit Showroom
             </Link>
           </div>
        </div>
      </section>
    </div>
  );
}
