import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Trash2, Plus, Minus, CreditCard, ShieldCheck, Truck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { useToastStore } from '../store/useToastStore';
import { formatCurrency, cn } from '../lib/utils';
import { api } from '../services/api';
import { OrderSuccessModal } from '../components/OrderSuccessModal';

export default function Cart() {
  const { cart, updateCart, removeFromCart, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const navigate = useNavigate();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastOrderId, setLastOrderId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [shippingType, setShippingType] = useState<'india' | 'international'>('india');
  const [addressData, setAddressData] = useState({
    street: '',
    city: '',
    state: '',
    zip: '',
    phone: ''
  });

  const subtotal = cart.reduce((acc: number, item: any) => acc + (item.price * (1 - (item.discount || 0) / 100)) * item.quantity, 0);
  
  const shippingRates = {
    india: subtotal > 1500 ? 0 : 150,
    international: 4500
  };

  const shipping = shippingRates[shippingType];
  const total = subtotal + shipping;

  const handleCheckout = async () => {
    if (!user) {
      navigate('/auth?redirect=cart');
      return;
    }
    
    const { street, city, state, zip, phone } = addressData;
    if (!street || !city || !state || !zip || !phone) {
      addToast('Please fill in all shipping address fields', 'error');
      return;
    }

    if (phone.length !== 10) {
      addToast('Please enter a valid 10-digit phone number', 'error');
      return;
    }

    const fullAddress = `${street}, ${city}, ${state} - ${zip}. Ph: ${phone}`;

    try {
      setIsCheckingOut(true);
      
      if (paymentMethod === 'razorpay') {
        // Check if Razorpay is loaded
        if (!(window as any).Razorpay) {
          addToast('Payment system (Razorpay) is loading... please wait a moment.', 'info');
          // Try to wait a bit or tell user to refresh
          return;
        }

        // 1. Create Razorpay Order on server
        const rzpOrder = await api.createRazorpayOrder(total);
        
        const options = {
          key: (import.meta as any).env.VITE_RAZORPAY_KEY_ID,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
          name: 'MY MUSIC SHOP',
          description: 'Music Instrument Purchase',
          order_id: rzpOrder.id,
          handler: async (response: any) => {
            try {
              // 2. Verify Payment on server and create Order
              const order = await api.createOrder({
                items: cart.map((i: any) => ({ productId: i.id || i._id, quantity: i.quantity, price: (i.price * (1 - (i.discount || 0) / 100)) })),
                totalAmount: total,
                address: fullAddress,
                paymentMethod: 'razorpay',
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature
              });

              setLastOrderId(order.id || `ORD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`);
              setShowSuccessModal(true);
              addToast('Order placed successfully!', 'success');
              clearCart();
            } catch (err: any) {
              addToast(err.message || 'Verification failed. Please contact support.', 'error');
            }
          },
          prefill: {
            name: user.name,
            email: user.email,
            contact: phone
          },
          notes: {
            address: fullAddress
          },
          theme: {
            color: '#f27d26',
          },
          modal: {
            ondismiss: function() {
              setIsCheckingOut(false);
            }
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } else {
        // Cash on Delivery
        const order = await api.createOrder({
          items: cart.map((i: any) => ({ productId: i.id || i._id, quantity: i.quantity, price: (i.price * (1 - (i.discount || 0) / 100)) })),
          totalAmount: total,
          address: fullAddress,
          paymentMethod: 'cod'
        });

        setLastOrderId(order.id || `ORD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`);
        setShowSuccessModal(true);
        addToast('Order placed successfully! Please keep cash ready.', 'success');
        clearCart();
      }
    } catch (err: any) {
      console.error('Checkout Error:', err);
      addToast(err.message || 'Checkout failed. Please check your internet or contact support.', 'error');
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (cart.length === 0) return (
    <div className="max-w-7xl mx-auto px-4 py-32 text-center">
      <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center text-muted-foreground mx-auto mb-6">
        <ShoppingBag size={40} />
      </div>
      <h2 className="text-3xl font-bold mb-4">Your stage is empty.</h2>
      <p className="text-muted-foreground mb-10 max-w-sm mx-auto">Looks like you haven't added any instruments to your collection yet.</p>
      <Link to="/instruments" className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-black font-bold rounded-lg hover:scale-105 transition-transform">
        Browse Collection <ArrowRight size={20} />
      </Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-20 lg:py-32">
      <OrderSuccessModal 
        isOpen={showSuccessModal} 
        onClose={() => {
          setShowSuccessModal(false);
          navigate('/');
        }}
        orderId={lastOrderId}
      />
      <h1 className="text-4xl font-display font-bold mb-12">Your <span className="text-primary">Cart</span></h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-8">
          <AnimatePresence>
            {cart.map((item: any) => (
              <motion.div 
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                key={item.id} 
                className="flex flex-col md:flex-row gap-6 p-6 bg-card rounded-2xl border border-white/5 group relative"
              >
                <Link to={`/instruments/${item.id}`} className="w-full md:w-32 aspect-square rounded-xl overflow-hidden bg-muted block shrink-0">
                  <img src={item.images[0]?.url || 'https://via.placeholder.com/200'} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={item.name} />
                </Link>
                
                <div className="flex-grow flex flex-col justify-between">
                  <div className="mb-4 md:mb-0">
                    <div className="flex justify-between items-start mb-1">
                       <h3 className="font-bold text-lg leading-tight">{item.name}</h3>
                       <button onClick={() => removeFromCart(item.id)} className="text-muted-foreground hover:text-primary transition-colors p-1">
                         <Trash2 size={18} />
                       </button>
                    </div>
                    <span className="text-xs text-primary font-bold uppercase tracking-widest">{item.category}</span>
                  </div>

                  <div className="flex flex-row justify-between items-center mt-auto">
                    <div className="flex items-center border border-white/10 rounded-lg overflow-hidden h-9 bg-muted/20">
                      <button onClick={() => updateCart(item.id, item.quantity - 1)} className="px-3 h-full hover:bg-muted"><Minus size={14} /></button>
                      <span className="px-2 font-bold text-sm w-10 text-center">{item.quantity}</span>
                      <button onClick={() => updateCart(item.id, item.quantity + 1)} className="px-3 h-full hover:bg-muted"><Plus size={14} /></button>
                    </div>
                    <div className="text-right">
                      <p className="font-display font-bold text-lg">{formatCurrency((item.price * (1 - (item.discount || 0) / 100)) * item.quantity)}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-1">
          <div className="bg-card rounded-3xl border border-white/5 p-8 sticky top-32 space-y-8">
            <h3 className="text-xl font-bold border-b border-white/5 pb-4">Order Summary</h3>
            
            <div className="space-y-4 text-sm font-medium">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal (INR)</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Estimated Shipping (India)</span>
                <span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
              </div>
              <div className="pt-4 border-t border-white/5 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">{formatCurrency(total)}</span>
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-xs uppercase font-bold text-muted-foreground">Shipping Destination</label>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setShippingType('india')}
                  className={cn(
                    "p-4 rounded-xl border flex flex-col items-center gap-2 transition-all",
                    shippingType === 'india' ? "bg-primary/10 border-primary text-primary" : "border-white/10 hover:border-white/20"
                  )}
                >
                  <span className="text-xs font-bold uppercase">India (Standard)</span>
                  <span className="text-[10px] opacity-70">₹150 or FREE above ₹1.5k</span>
                </button>
                <button 
                  onClick={() => setShippingType('international')}
                  className={cn(
                    "p-4 rounded-xl border flex flex-col items-center gap-2 transition-all",
                    shippingType === 'international' ? "bg-primary/10 border-primary text-primary" : "border-white/10 hover:border-white/20"
                  )}
                >
                  <span className="text-xs font-bold uppercase">International</span>
                  <span className="text-[10px] opacity-70">Economy: ₹4,500</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-xs uppercase font-bold text-muted-foreground">Shipping Details</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                  placeholder="Street Address"
                  className="w-full bg-muted/20 border border-white/10 rounded-xl p-4 text-sm focus:border-primary outline-none transition-all md:col-span-2"
                  value={addressData.street}
                  onChange={(e) => setAddressData({...addressData, street: e.target.value})}
                />
                <input 
                  placeholder="City"
                  className="w-full bg-muted/20 border border-white/10 rounded-xl p-4 text-sm focus:border-primary outline-none transition-all"
                  value={addressData.city}
                  onChange={(e) => setAddressData({...addressData, city: e.target.value})}
                />
                <input 
                  placeholder="State"
                  className="w-full bg-muted/20 border border-white/10 rounded-xl p-4 text-sm focus:border-primary outline-none transition-all"
                  value={addressData.state}
                  onChange={(e) => setAddressData({...addressData, state: e.target.value})}
                />
                <input 
                  placeholder="ZIP / Postal Code"
                  className="w-full bg-muted/20 border border-white/10 rounded-xl p-4 text-sm focus:border-primary outline-none transition-all"
                  value={addressData.zip}
                  onChange={(e) => setAddressData({...addressData, zip: e.target.value})}
                />
                <input 
                  placeholder="Phone Number (10 digits)"
                  type="tel"
                  className="w-full bg-muted/20 border border-white/10 rounded-xl p-4 text-sm focus:border-primary outline-none transition-all"
                  value={addressData.phone}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setAddressData({...addressData, phone: val});
                  }}
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="block text-xs uppercase font-bold text-muted-foreground">Payment Method</label>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setPaymentMethod('razorpay')}
                  className={cn(
                    "p-4 rounded-xl border flex flex-col items-center gap-2 transition-all",
                    paymentMethod === 'razorpay' ? "bg-primary/10 border-primary text-primary" : "border-white/10 hover:border-white/20"
                  )}
                >
                  <CreditCard size={20} />
                  <span className="text-xs font-bold uppercase">Online Pay</span>
                </button>
                <button 
                  onClick={() => setPaymentMethod('cod')}
                  className={cn(
                    "p-4 rounded-xl border flex flex-col items-center gap-2 transition-all",
                    paymentMethod === 'cod' ? "bg-primary/10 border-primary text-primary" : "border-white/10 hover:border-white/20"
                  )}
                >
                  <Truck size={20} />
                  <span className="text-xs font-bold uppercase">Cash on Delivery</span>
                </button>
              </div>
            </div>

            <button 
              onClick={handleCheckout}
              disabled={isCheckingOut}
              className="w-full py-4 bg-primary text-black font-bold rounded-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {isCheckingOut ? (
                <>Processing...</>
              ) : (
                <>Checkout Securely <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>

            <div className="flex flex-col gap-3 text-[10px] text-muted-foreground uppercase font-bold tracking-widest text-center">
              <div className="flex items-center justify-center gap-2"><CreditCard size={14} /> Pay with Stripe / UPI</div>
              <div className="flex items-center justify-center gap-2"><ShieldCheck size={14} /> 256-bit SSL Encryption</div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
