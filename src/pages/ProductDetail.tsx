import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Star, ArrowLeft, Truck, ShieldCheck, CreditCard, Heart, ShoppingBag, Plus, Minus, User as UserIcon, MessageSquare, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from '../services/api';
import { formatCurrency, cn } from '../lib/utils';
import { useCart, useAuth, useUI, useWishlist } from '../App';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { setIsChatOpen } = useUI();
  const { wishlist, toggleWishlist } = useWishlist();
  const [product, setProduct] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [zoomStyle, setZoomStyle] = useState<any>({});

  // Review Form State
  const [newRating, setNewRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    if (id) {
      Promise.all([
        api.getProduct(id),
        api.getReviews(id),
        api.getProducts()
      ]).then(([productData, reviewsData, allProducts]) => {
        setProduct(productData);
        setReviews(reviewsData);
        // Filter related products by category, excluding current product
        const related = allProducts
          .filter((p: any) => p.category === productData.category && p.id !== id)
          .slice(0, 4);
        setRelatedProducts(related);
        setLoading(false);
      }).catch(err => {
        console.error(err);
        setLoading(false);
      });
    }
  }, [id]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment) return setError('Please write a comment');
    setError('');
    setSubmitting(true);
    try {
      await api.addReview(id!, { rating: newRating, comment });
      // Refresh
      const [productData, reviewsData] = await Promise.all([
        api.getProduct(id!),
        api.getReviews(id!)
      ]);
      setProduct(productData);
      setReviews(reviewsData);
      setComment('');
      setNewRating(5);
    } catch (err: any) {
      setError(err.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.pageX - left) / width) * 100;
    const y = ((e.pageY - top) / height) * 100;
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(1.5)',
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({
      transformOrigin: 'center center',
      transform: 'scale(1)',
    });
  };

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-32 flex flex-col items-center justify-center space-y-4">
      <Music className="animate-bounce text-primary" size={48} />
      <h2 className="text-xl font-bold animate-pulse">Tuning your instrument room...</h2>
    </div>
  );

  if (!product) return (
    <div className="max-w-7xl mx-auto px-4 py-32 text-center">
      <Music className="mx-auto text-muted-foreground mb-4 opacity-20" size={64} />
      <h2 className="text-3xl font-bold mb-4">Instrument Not Found</h2>
      <Link to="/instruments" className="text-primary hover:underline flex items-center justify-center gap-1">
        <ArrowLeft size={16} /> Back to Shop
      </Link>
    </div>
  );

  const discountedPrice = product.price * (1 - (product.discount || 0) / 100);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 md:py-20 lg:py-32">
      <Link to="/instruments" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-white mb-10 transition-colors">
        <ArrowLeft size={16} /> Back to Catalog
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
        {/* Image Gallery */}
        <div className="space-y-6">
          <div 
            className="aspect-[4/5] rounded-3xl overflow-hidden bg-muted group cursor-crosshair relative"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <AnimatePresence mode="wait">
              <motion.img 
                key={activeImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                src={product.images[activeImage]?.url || 'https://via.placeholder.com/600'} 
                className="w-full h-full object-cover transition-transform duration-200"
                style={zoomStyle}
                alt={product.name}
              />
            </AnimatePresence>
            <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-[10px] font-bold px-3 py-1 rounded-full uppercase text-white pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
              Hover to Zoom
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4">
            {product.images.map((img: any, idx: number) => (
              <button 
                key={idx}
                onClick={() => setActiveImage(idx)}
                className={cn(
                  "aspect-square rounded-xl overflow-hidden bg-muted border-2 transition-all",
                  activeImage === idx ? "border-primary" : "border-transparent opacity-60 hover:opacity-100"
                )}
              >
                <img src={img.url} className="w-full h-full object-cover" alt={`${product.name} view ${idx}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="mb-8 border-b border-white/10 pb-8">
            <Link 
              to={`/instruments?cat=${product.category}`}
              className="text-primary font-bold uppercase tracking-widest text-xs mb-4 block hover:underline"
            >
              {product.category}
            </Link>
            <div className="flex justify-between items-start gap-4 mb-4">
              <h1 className="text-4xl md:text-5xl font-display font-bold leading-tight">{product.name}</h1>
              <div className="flex flex-col items-end gap-1">
                <div className="bg-primary/10 px-3 py-1 rounded-full flex items-center gap-1">
                  <Star size={14} className="fill-primary text-primary" />
                  <span className="text-xs font-bold text-primary">{product.rating ? product.rating.toFixed(1) : 'New'} / 5</span>
                </div>
                <span className="text-[10px] text-muted-foreground uppercase font-bold">{product.numReviews || 0} Reviews</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-4xl font-display font-bold">{formatCurrency(discountedPrice)}</span>
              {product.discount > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-xl text-muted-foreground line-through">{formatCurrency(product.price)}</span>
                  <span className="bg-primary text-black text-[10px] font-bold px-3 py-0.5 rounded-full uppercase">-{product.discount}%</span>
                </div>
              )}
            </div>
          </div>

          <p className="text-lg text-muted-foreground leading-relaxed mb-10">
            {product.description}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 py-8 border-y border-white/5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-primary"><Truck size={20} /></div>
              <div>
                <p className="text-sm font-bold">Free Express Shipping</p>
                <p className="text-xs text-muted-foreground">Doorstep delivery in 3-5 days.</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-primary"><ShieldCheck size={20} /></div>
              <div>
                <p className="text-sm font-bold">10-Year Warranty</p>
                <p className="text-xs text-muted-foreground">Peace of mind for every musician.</p>
              </div>
            </div>
          </div>

          <div className="mt-auto space-y-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex items-center border border-white/20 rounded-xl overflow-hidden h-14 bg-muted/20">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-6 h-full hover:bg-muted transition-colors"><Minus size={18} /></button>
                <span className="px-6 font-bold w-12 text-center">{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-6 h-full hover:bg-muted transition-colors"><Plus size={18} /></button>
              </div>
              <button 
                onClick={() => addToCart(product, quantity)}
                className="flex-grow flex items-center justify-center gap-3 h-14 bg-primary text-black font-bold rounded-xl hover:scale-[1.02] transition-transform"
              >
                <ShoppingBag size={22} /> Add to Cart
              </button>
              <button 
                onClick={() => toggleWishlist(product.id)}
                className={cn(
                  "h-14 w-14 flex items-center justify-center border rounded-xl transition-all",
                  wishlist.includes(product.id) 
                    ? "bg-red-500/10 border-red-500/50 text-red-500" 
                    : "border-white/20 text-muted-foreground hover:text-white"
                )}
              >
                <Heart size={22} className={cn(wishlist.includes(product.id) && "fill-red-500")} />
              </button>
            </div>

          <div className="flex items-center justify-center gap-6 text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-4">
            <div className="flex items-center gap-2"><CreditCard size={14} /> Secure Checkout</div>
            <button onClick={() => setIsChatOpen(true)} className="flex items-center gap-2 underline cursor-pointer hover:text-primary transition-colors">Chat with Expert</button>
            <div className="flex items-center gap-2 underline cursor-pointer">Shipping & Returns</div>
          </div>

          {/* Stock Status */}
          <div className="pt-6">
            {product.stock <= 50 && product.stock > 0 ? (
              <div className="flex items-center gap-2 text-red-500 animate-pulse">
                <div className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-xs font-bold uppercase tracking-widest">Only {product.stock} units left in stock!</span>
              </div>
            ) : product.stock > 50 ? (
              <div className="flex items-center gap-2 text-green-500">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-xs font-bold uppercase tracking-widest">In Stock - Ready to play</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-muted-foreground">
                <div className="w-2 h-2 rounded-full bg-muted" />
                <span className="text-xs font-bold uppercase tracking-widest">Out of Stock - Restocking soon</span>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
      
      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-32">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-display font-bold">Related <span className="text-primary">Instruments</span></h2>
              <p className="text-muted-foreground mt-2">More from the {product.category} collection.</p>
            </div>
            <Link to="/instruments" className="text-primary font-bold flex items-center gap-2 group">
              View All <ArrowLeft className="rotate-180 group-hover:translate-x-1 transition-transform" size={20} />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {relatedProducts.map((p) => (
              <motion.div 
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="group cursor-pointer"
              >
                <Link to={`/instruments/${p.id}`}>
                  <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-muted mb-6 relative">
                    <img src={p.images[0]?.url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={p.name} />
                    <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1">
                      <Star size={12} className="fill-primary text-primary" />
                      <span className="text-[10px] font-bold text-white">{p.rating ? p.rating.toFixed(1) : 'New'}</span>
                    </div>
                  </div>
                  <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">{p.name}</h3>
                  <p className="text-primary font-bold">{formatCurrency(p.price)}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Reviews Section */}
      <section className="mt-32 border-t border-white/10 pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          <div className="lg:col-span-1 space-y-8">
            <div>
              <h2 className="text-3xl font-display font-bold mb-2">Customer <span className="text-primary">Reviews</span></h2>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star 
                      key={s} 
                      size={20} 
                      className={cn(
                        "transition-colors",
                        (product.rating || 0) >= s ? "fill-primary text-primary" : "text-muted"
                      )} 
                    />
                  ))}
                </div>
                <span className="text-xl font-bold">{product.rating ? product.rating.toFixed(1) : 'No rating'}</span>
              </div>
              <p className="text-muted-foreground">Based on {product.numReviews || 0} reviews from verified customers.</p>
            </div>

            {/* Review Form */}
            {user ? (
              <form onSubmit={handleReviewSubmit} className="glass p-8 rounded-3xl space-y-6 border-white/5">
                <h3 className="text-xl font-bold">Write a Review</h3>
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setNewRating(s)}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star 
                          size={24} 
                          className={cn(
                            "transition-colors",
                            newRating >= s ? "fill-primary text-primary" : "text-muted"
                          )} 
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Comment</label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience with this instrument..."
                    className="w-full bg-muted/50 border border-white/10 rounded-xl p-4 min-h-[120px] focus:border-primary outline-none transition-colors"
                  />
                </div>
                {error && <p className="text-red-500 text-xs">{error}</p>}
                <button
                  disabled={submitting}
                  className="w-full py-4 bg-primary text-black font-bold rounded-xl hover:bg-opacity-90 transition-all disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Post Review'}
                </button>
              </form>
            ) : (
              <div className="glass p-8 rounded-3xl border-white/5 text-center">
                <MessageSquare className="mx-auto text-muted-foreground mb-4 opacity-30" size={32} />
                <p className="text-sm text-muted-foreground mb-4">You must be logged in to leave a review.</p>
                <Link to="/auth" className="text-primary font-bold hover:underline">Login Now</Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-8">
            {reviews.length > 0 ? (
              reviews.map((review, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  key={review.id} 
                  className="border-b border-white/5 pb-8 last:border-0"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                        <UserIcon size={20} className="text-primary" />
                      </div>
                      <div>
                        <h4 className="font-bold">{review.name}</h4>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{new Date(review.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star 
                          key={s} 
                          size={12} 
                          className={cn(
                            review.rating >= s ? "fill-primary text-primary" : "text-muted"
                          )} 
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-muted-foreground leading-relaxed italic">"{review.comment}"</p>
                </motion.div>
              ))
            ) : (
              <div className="py-20 text-center space-y-4">
                <Music className="mx-auto text-muted-foreground opacity-10" size={64} />
                <p className="text-muted-foreground italic">No reviews yet. Be the first to share your thoughts!</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
