import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, Grid, List as ListIcon, Star, MessageSquare, ArrowRight, Heart } from 'lucide-react';
import { api } from '../services/api';
import { formatCurrency, cn } from '../lib/utils';
import { motion } from 'motion/react';
import { useUIStore } from '../store/useUIStore';
import { useWishlistStore } from '../store/useWishlistStore';
import { useSearchHistory } from '../hooks/useSearchHistory';
import { SearchSuggestions } from '../components/SearchSuggestions';

export default function Shop() {
  const { setIsChatOpen } = useUIStore();
  const { wishlist, toggleWishlist } = useWishlistStore();
  const [products, setProducts] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { history, addToHistory, removeFromHistory } = useSearchHistory();

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    show: { opacity: 1, scale: 1, y: 0 }
  };

  const filter = {
    category: searchParams.get('cat') || 'All',
    search: searchParams.get('q') || ''
  };

  useEffect(() => {
    setLoading(true);
    api.getProducts().then(data => {
      setProducts(data);
      setLoading(false);
    });
  }, []);

  const handleCategoryChange = (cat: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (cat === 'All') {
      newParams.delete('cat');
    } else {
      newParams.set('cat', cat);
    }
    // Clear search when explicitly changing category to show ALL instruments in that category
    newParams.delete('q'); 
    setSearchParams(newParams);
  };

  const handleSearchChange = (q: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (!q) {
      newParams.delete('q');
    } else {
      newParams.set('q', q);
    }
    setSearchParams(newParams);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filter.search.trim()) {
      addToHistory(filter.search.trim());
      setShowSuggestions(false);
    }
  };

  const handleSuggestionSelect = (query: string) => {
    handleSearchChange(query);
    addToHistory(query);
    setShowSuggestions(false);
  };

  const filtered = products.filter(p => {
    const matchedCategory = filter.category === 'All' || p.category.toLowerCase() === filter.category.toLowerCase();
    const matchedSearch = p.name.toLowerCase().includes(filter.search.toLowerCase()) || 
                          p.category.toLowerCase().includes(filter.search.toLowerCase());
    return matchedCategory && matchedSearch;
  });

  const categories = ['All', 'Guitar', 'Piano', 'Drums', 'Keyboard', 'Flute', 'Accessories'];

  return (
    <div className="max-w-7xl mx-auto px-4 py-20">
      <div className="flex flex-col md:flex-row gap-12">
        {/* Filters Sidebar */}
        <aside className="w-full md:w-64 space-y-10">
          <div>
            <h3 className="text-xl font-bold mb-6 hidden md:block">Explore</h3>
            <div className="flex md:flex-col gap-3 overflow-x-auto pb-4 md:pb-0 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={cn(
                    "text-left px-4 py-2 rounded-lg transition-all border border-transparent whitespace-nowrap md:whitespace-normal",
                    filter.category === cat ? "bg-primary/10 border-primary/20 text-primary font-bold" : "hover:bg-muted text-muted-foreground"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 bg-muted/20 border border-white/5 rounded-2xl">
            <h4 className="font-bold mb-2">Need help?</h4>
            <p className="text-sm text-muted-foreground mb-4">Our instrument specialists are here to guide your choice.</p>
            <button 
              onClick={() => setIsChatOpen(true)}
              className="w-full flex items-center justify-center gap-2 py-2 bg-white text-black text-sm font-bold rounded-lg hover:bg-muted transition-colors font-sans"
            >
              <MessageSquare size={16} /> Chat Now
            </button>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-grow">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div className="relative w-full md:w-96" onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setShowSuggestions(false);
            }}>
              <form onSubmit={handleSearchSubmit}>
                <button type="submit" className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors z-10" title="Search">
                  <Search size={18} />
                </button>
                <input 
                  type="text" 
                  placeholder="Search instruments..."
                  className="w-full bg-card border border-white/10 rounded-full py-3 pl-12 pr-6 focus:border-primary outline-none transition-all"
                  value={filter.search}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onFocus={() => setShowSuggestions(true)}
                />
              </form>
              <SearchSuggestions 
                history={history}
                isVisible={showSuggestions}
                onSelect={handleSuggestionSelect}
                onRemove={removeFromHistory}
              />
            </div>
            
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>Showing <b>{filtered.length}</b> instruments</span>
              <div className="flex items-center border border-white/10 rounded-lg overflow-hidden">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={cn("p-2 transition-colors", viewMode === 'grid' ? "bg-primary text-black" : "hover:bg-muted")}
                >
                  <Grid size={18} />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={cn("p-2 transition-colors", viewMode === 'list' ? "bg-primary text-black" : "hover:bg-muted")}
                >
                  <ListIcon size={18} />
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className={cn(
              "grid gap-8",
              viewMode === 'grid' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
            )}>
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className={cn("bg-card animate-pulse rounded-2xl", viewMode === 'grid' ? "aspect-square" : "h-48")} />
              ))}
            </div>
          ) : (
            <motion.div 
              variants={container}
              initial="hidden"
              animate="show"
              className={cn(
                "grid gap-8",
                viewMode === 'grid' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
              )}
            >
              {filtered.map(p => (
                <motion.div 
                  variants={item}
                  key={p.id} 
                  className={cn(
                    "bg-card rounded-2xl overflow-hidden border border-white/5 hover:border-primary/20 transition-all group relative",
                    viewMode === 'list' && "flex flex-col md:flex-row"
                  )}
                >
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleWishlist(p.id);
                    }}
                    className={cn(
                      "absolute top-4 right-4 p-2 rounded-full backdrop-blur-md border transition-all z-20",
                      wishlist.includes(p.id)
                        ? "bg-red-500/20 border-red-500/50 text-red-500"
                        : "bg-black/40 border-white/10 text-white hover:bg-black/60",
                      viewMode === 'list' && "right-auto left-[216px] md:left-[216px]"
                    )}
                  >
                    <Heart size={16} className={cn(wishlist.includes(p.id) && "fill-red-500")} />
                  </button>

                  <Link 
                    to={`/instruments/${p.id}`} 
                    className={cn(
                      "block relative overflow-hidden bg-muted",
                      viewMode === 'grid' ? "aspect-[4/5]" : "w-full md:w-64 aspect-square md:aspect-auto"
                    )}
                  >
                    <img 
                      src={p.images[0]?.url || 'https://via.placeholder.com/400'} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                      alt={p.name}
                      referrerPolicy="no-referrer"
                    />
                    {p.discount > 0 && (
                      <span className="absolute top-4 left-4 bg-primary text-black text-xs font-bold px-3 py-1 rounded-full uppercase z-10">
                        - {p.discount}% OFF
                      </span>
                    )}
                    {p.stock <= 50 && p.stock > 0 && (
                      <span className="absolute bottom-4 left-4 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter shadow-lg z-10 border border-white/20">
                        Low Stock: {p.stock} left
                      </span>
                    )}
                    {p.stock === 0 && (
                      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center z-10">
                        <span className="bg-red-500 text-white text-xs font-bold px-4 py-1.5 rounded-xl uppercase tracking-widest shadow-2xl">
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </Link>
                  <div className="p-6 flex-grow flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs text-primary font-bold uppercase tracking-wider">{p.category}</span>
                        <div className="flex items-center gap-1">
                          <Star size={12} className={cn("text-primary", p.rating > 0 ? "fill-primary" : "")} />
                          <span className="text-xs text-foreground">{p.rating > 0 ? p.rating.toFixed(1) : 'New'}</span>
                        </div>
                      </div>
                      <h3 className="font-bold text-lg mb-2 truncate">{p.name}</h3>
                      {viewMode === 'list' && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{p.description}</p>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-auto gap-4">
                       <div className="flex items-baseline gap-2">
                          <p className="text-primary font-display font-bold text-2xl">{formatCurrency(p.price)}</p>
                          {p.discount > 0 && (
                            <p className="text-muted-foreground text-sm line-through">
                              {formatCurrency(p.price * (1 + p.discount/100))}
                            </p>
                          )}
                       </div>
                       <Link 
                        to={`/instruments/${p.id}`}
                        className={cn(
                          "flex items-center justify-center font-bold transition-all",
                          viewMode === 'grid' 
                            ? "w-full mt-4 py-3 bg-white text-black rounded-lg hover:bg-muted" 
                            : "px-6 py-2 bg-muted hover:bg-primary hover:text-black rounded-xl group/btn"
                        )}
                      >
                         {viewMode === 'grid' ? (
                           "View Details"
                         ) : (
                           <>Details <ArrowRight size={18} className="ml-2 group-hover/btn:translate-x-1 transition-transform" /></>
                         )}
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="text-center py-20 border border-dashed border-white/10 rounded-2xl">
              <Search className="mx-auto text-muted-foreground mb-4 opacity-20" size={64} />
              <h3 className="text-xl font-bold mb-2">No matching instruments found.</h3>
              <p className="text-muted-foreground">Try adjusting your filters or search terms.</p>
              <button 
                onClick={() => {
                  handleCategoryChange('All');
                  handleSearchChange('');
                }} 
                className="mt-6 text-primary hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
