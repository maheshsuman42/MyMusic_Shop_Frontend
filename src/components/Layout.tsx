import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, LogOut, Search, Menu, X, LayoutDashboard, Heart, MessageSquare, Music, LogIn } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { useWishlistStore } from '../store/useWishlistStore';
import { useUIStore } from '../store/useUIStore';
import { useSearchHistory } from '../hooks/useSearchHistory';
import { SearchSuggestions } from './SearchSuggestions';
import ChatOverlay from './ChatOverlay';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuthStore();
  const { cart } = useCartStore();
  const { wishlist } = useWishlistStore();
  const { isChatOpen, setIsChatOpen, isScrolled, setIsScrolled, isMenuOpen, setIsMenuOpen } = useUIStore();
  
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { history, addToHistory, removeFromHistory } = useSearchHistory();

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = wishlist.length;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [setIsScrolled]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      addToHistory(searchQuery.trim());
      navigate(`/instruments?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setShowSuggestions(false);
    }
  };

  const handleSuggestionSelect = (query: string) => {
    setSearchQuery(query);
    addToHistory(query);
    navigate(`/instruments?q=${encodeURIComponent(query)}`);
    setSearchQuery('');
    setShowSuggestions(false);
  };

  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <nav className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        isScrolled || !isHome ? "glass h-20 shadow-xl" : "bg-transparent h-24"
      )}>
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-10">
            <Link to="/" className="group text-2xl font-display font-bold text-primary flex items-center gap-2 tracking-tighter">
              <span className="text-3xl transition-transform group-hover:scale-110 uppercase">MY MUSIC SHOP</span>
            </Link>

            <div className="hidden md:flex items-center gap-6 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
              <Link to="/instruments" className={cn("hover:text-primary transition-colors", location.pathname === '/instruments' && "text-primary")}>Instruments</Link>
              <Link to="/about" className={cn("hover:text-primary transition-colors", location.pathname === '/about' && "text-primary")}>Expertise</Link>
              {user?.role === 'admin' && (
                <Link to="/admin" className="flex items-center gap-1 text-primary hover:brightness-125 transition-all">
                  <LayoutDashboard size={14} /> Admin
                </Link>
              )}
            </div>
          </div>

          <div className="hidden lg:flex flex-grow max-w-sm relative group mx-8" onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setShowSuggestions(false);
          }}>
            <form onSubmit={handleSearch} className="w-full">
              <button type="submit" className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors hover:scale-110 active:scale-95" title="Search">
                <Search size={16} />
              </button>
              <input 
                type="text" 
                placeholder="Search catalog..."
                className="w-full bg-muted/20 border border-white/5 rounded-xl py-2 pl-11 pr-4 focus:border-primary/50 focus:bg-muted/40 outline-none transition-all text-sm font-medium"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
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

          <div className="flex items-center gap-1 sm:gap-4">
            <button 
              onClick={() => setIsMenuOpen(true)}
              className="lg:hidden p-2 hover:bg-muted rounded-full transition-colors order-first mr-1"
            >
              <Search size={22} />
            </button>

            <Link to="/wishlist" className="relative p-2 hover:bg-muted rounded-full transition-colors hidden sm:flex">
              <Heart size={22} className={cn(wishlistCount > 0 && "text-primary fill-primary/10")} />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 bg-primary text-black text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-background">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative p-2 hover:bg-muted rounded-full transition-colors">
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 bg-primary text-black text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-background">
                  {cartCount}
                </span>
              )}
            </Link>

            <div className="h-6 w-px bg-white/10 mx-1 hidden sm:block" />

            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/profile" className="flex items-center gap-2 group">
                  <div className="w-8 h-8 rounded-full bg-muted border border-white/10 flex items-center justify-center font-bold text-sm text-primary group-hover:border-primary/50 transition-all">
                    {user.name[0]}
                  </div>
                </Link>
                <button 
                  onClick={logout}
                  className="hidden xl:flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-red-400 transition-colors"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <Link to="/auth" className="px-5 py-2.5 bg-primary text-black text-xs font-bold uppercase tracking-widest rounded-lg hover:scale-105 active:scale-95 transition-all">
                Login
              </Link>
            )}

            <button className="md:hidden ml-1 p-2 hover:bg-muted rounded-full transition-colors" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              <Menu size={24} />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              onClick={() => setIsMenuOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, x: '100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: '100%' }}
              className="md:hidden fixed top-0 right-0 bottom-0 w-[280px] bg-card border-l border-white/10 p-8 z-50 flex flex-col"
            >
              <div className="flex justify-between items-center mb-12">
                <span className="text-xl font-display font-bold text-primary">MY MUSIC SHOP</span>
                <button onClick={() => setIsMenuOpen(false)} className="p-2 hover:bg-muted rounded-xl transition-colors">
                  <X />
                </button>
              </div>
              <div className="flex flex-col gap-8 text-lg font-medium">
                <div className="relative" onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setShowSuggestions(false);
                }}>
                  <form onSubmit={handleSearch} className="relative block">
                    <button type="submit" className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors" title="Search">
                      <Search size={18} />
                    </button>
                    <input 
                      type="text" 
                      placeholder="Search instruments..."
                      className="w-full bg-muted/50 border border-white/10 rounded-xl py-3 pl-12 pr-6 focus:border-primary outline-none transition-all text-sm"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onFocus={() => setShowSuggestions(true)}
                    />
                  </form>
                  <SearchSuggestions 
                    history={history}
                    isVisible={showSuggestions}
                    onSelect={handleSuggestionSelect}
                    onRemove={removeFromHistory}
                    className="static mt-4 shadow-none border-white/5 bg-muted/20"
                  />
                </div>

                <div className="space-y-4">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest pl-1">Navigation</p>
                  <Link 
                    to="/instruments" 
                    onClick={() => setIsMenuOpen(false)} 
                    className={cn("flex items-center gap-2", location.pathname === '/instruments' && "text-primary")}
                  >
                    <Search size={20} /> Shop All
                  </Link>
                  <Link 
                    to="/about" 
                    onClick={() => setIsMenuOpen(false)}
                    className={cn("flex items-center gap-2", location.pathname === '/about' && "text-primary")}
                  >
                    <Music size={20} /> Our Story
                  </Link>
                  <Link 
                    to="/contact" 
                    onClick={() => setIsMenuOpen(false)}
                    className={cn("flex items-center gap-2", location.pathname === '/contact' && "text-primary")}
                  >
                    <MessageSquare size={20} /> Support
                  </Link>
                  {user?.role === 'admin' && (
                    <Link 
                      to="/admin" 
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-2 text-primary"
                    >
                      <LayoutDashboard size={20} /> Admin Dashboard
                    </Link>
                  )}
                </div>

                <div className="space-y-4">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest pl-1">Categories</p>
                  <div className="grid grid-cols-2 gap-2">
                    {['Guitar', 'Piano', 'Keyboard', 'Drums', 'Flute', 'Accessories'].map(cat => (
                      <Link 
                        key={cat}
                        to={`/instruments?cat=${cat}`}
                        onClick={() => setIsMenuOpen(false)}
                        className="p-3 bg-muted/30 rounded-xl text-xs font-bold hover:bg-primary/10 transition-colors"
                      >
                        {cat}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="mt-auto space-y-4">
                {user ? (
                  <>
                    <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-4 bg-muted/50 rounded-2xl">
                      <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center font-bold text-black">
                        {user.name[0]}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-sm">{user.name}</span>
                        <span className="text-[10px] text-muted-foreground uppercase">{user.role}</span>
                      </div>
                    </Link>
                    <button 
                      onClick={() => { logout(); setIsMenuOpen(false); }}
                      className="w-full flex items-center justify-center gap-2 p-4 border border-white/10 rounded-2xl text-red-400 hover:bg-red-400/10 transition-colors"
                    >
                      <LogOut size={18} /> Logout
                    </button>
                  </>
                ) : (
                  <Link 
                    to="/auth" 
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-center gap-2 w-full py-4 bg-primary text-black font-bold rounded-2xl"
                  >
                    <LogIn size={20} /> Login / Register
                  </Link>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className={cn("flex-grow", !isHome && "pt-20")}>
        {children}
      </main>

      {/* Floating Support Button */}
      <button 
        onClick={() => setIsChatOpen(!isChatOpen)}
        className="fixed bottom-8 right-8 z-50 w-14 h-14 bg-primary text-black rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all group"
      >
        <MessageSquare size={24} className="group-hover:rotate-12 transition-transform" />
        <span className="absolute right-full mr-4 px-3 py-1 bg-white text-black text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg">
          Need help? Chat with us
        </span>
      </button>

      <ChatOverlay isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      <footer className="glass border-t border-white/10 py-12 px-4 mt-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-2xl font-display font-bold text-primary mb-4 tracking-tighter uppercase">MY MUSIC SHOP</h3>
            <p className="text-muted-foreground max-w-sm">
              We provide the world's finest musical instruments and accessories to musicians of all levels. From legendary guitars to cutting-edge digital pianos.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Quick Links</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/instruments" className="hover:text-primary transition-colors">All Instruments</Link>
              <Link to="/wishlist" className="hover:text-primary transition-colors">My Wishlist</Link>
              <Link to="/instruments?cat=Guitar" className="hover:text-primary transition-colors">Guitars & Bass</Link>
              <Link to="/instruments?cat=Piano" className="hover:text-primary transition-colors">Pianos & Keyboards</Link>
              <Link to="/instruments?cat=Drums" className="hover:text-primary transition-colors">Drums & Percussion</Link>
            </div>
          </div>
          <div>
            <h4 className="font-bold mb-4">Customer Support</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <span className="text-primary font-bold">9005552233</span>
              <Link to="/contact" className="hover:text-primary transition-colors">Support Center</Link>
              <Link to="/shipping-returns" className="hover:text-primary transition-colors">Shipping & Returns</Link>
              <button onClick={() => setIsChatOpen(true)} className="text-left hover:text-primary transition-colors">Live Chat Assistance</button>
              <Link to="/about" className="hover:text-primary transition-colors">Our Story</Link>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/5 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} MY MUSIC SHOP. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
