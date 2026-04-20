import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from './components/Toast';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';

// Store Imports
import { useAuthStore } from './store/useAuthStore';
import { useCartStore } from './store/useCartStore';
import { useWishlistStore } from './store/useWishlistStore';
import { useUIStore } from './store/useUIStore';
import { useToastStore } from './store/useToastStore';

// Hook Compatibility Layer (for existing components)
export const useAuth = () => useAuthStore();
export const useCart = () => useCartStore();
export const useWishlist = () => useWishlistStore();
export const useUI = () => useUIStore();
export const useToast = () => useToastStore();

// --- Page Imports ---
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Wishlist from './pages/Wishlist';
import Cart from './pages/Cart';
import Auth from './pages/Auth';
import AdminDashboard from './pages/Admin/Dashboard';
import Profile from './pages/Profile';
import Contact from './pages/Contact';
import About from './pages/About';
import ShippingReturns from './pages/ShippingReturns';

export default function App() {
  const { user } = useAuthStore();

  return (
    <Router>
      <ScrollToTop />
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/instruments" element={<Shop />} />
          <Route path="/instruments/:id" element={<ProductDetail />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route path="/shipping-returns" element={<ShippingReturns />} />
        </Routes>
      </Layout>
      <ToastContainer />
    </Router>
  );
}
