import { Link } from 'react-router-dom';
import { Heart, ArrowRight, ShoppingBag, Trash2, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useWishlist, useCart } from '../App';
import { api } from '../services/api';
import { useEffect, useState } from 'react';
import { formatCurrency, cn } from '../lib/utils';

export default function Wishlist() {
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getProducts().then(data => {
      setProducts(data.filter((p: any) => wishlist.includes(p.id)));
      setLoading(false);
    });
  }, [wishlist]);

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-32 flex flex-col items-center justify-center space-y-4">
      <Music className="animate-bounce text-primary" size={48} />
      <h2 className="text-xl font-bold animate-pulse">Loading your collection...</h2>
    </div>
  );

  if (wishlist.length === 0) return (
    <div className="max-w-7xl mx-auto px-4 py-32 text-center">
      <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center text-muted-foreground mx-auto mb-6">
        <Heart size={40} />
      </div>
      <h2 className="text-3xl font-bold mb-4">Your wishlist is empty.</h2>
      <p className="text-muted-foreground mb-10 max-w-sm mx-auto">Explore our collection and like instruments to save them for later.</p>
      <Link to="/instruments" className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-black font-bold rounded-lg hover:scale-105 transition-transform">
        Explore Instruments <ArrowRight size={20} />
      </Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-20 lg:py-32">
      <h1 className="text-4xl font-display font-bold mb-12">My <span className="text-primary">Wishlist</span></h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <AnimatePresence>
          {products.map((p) => (
            <motion.div 
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              key={p.id} 
              className="bg-card rounded-2xl overflow-hidden border border-white/5 hover:border-primary/20 transition-all group relative"
            >
              <Link to={`/instruments/${p.id}`} className="block relative aspect-square overflow-hidden bg-muted">
                <img 
                  src={p.images[0]?.url || 'https://via.placeholder.com/400'} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                  alt={p.name}
                />
              </Link>
              
              <button 
                onClick={() => toggleWishlist(p.id)}
                className="absolute top-4 right-4 p-2 bg-red-500/20 border border-red-500/50 text-red-500 rounded-full backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all z-10"
              >
                <Trash2 size={16} />
              </button>

              <div className="p-6">
                <span className="text-xs text-primary font-bold uppercase tracking-wider mb-2 block">{p.category}</span>
                <h3 className="font-bold text-lg mb-4 truncate">{p.name}</h3>
                <p className="text-primary font-display font-bold text-xl mb-6">{formatCurrency(p.price)}</p>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => addToCart(p, 1)}
                    className="flex-grow py-3 bg-white text-black font-bold rounded-xl hover:bg-primary transition-colors text-xs flex items-center justify-center gap-2"
                  >
                    <ShoppingBag size={14} /> Add to Cart
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
