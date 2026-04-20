import { useEffect, useState } from 'react';
import React from 'react';
import { useAuth } from '../App';
import { api } from '../services/api';
import { formatCurrency, cn } from '../lib/utils';
import { Package, Clock, CheckCircle, Truck, PackageCheck, AlertCircle, ShoppingBag, CreditCard, MapPin, User as UserIcon, Lock, Plus, Trash2, Home, Briefcase, Mail, Phone, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';

const getStatusIcon = (status: string) => {
  switch (status.toLowerCase()) {
    case 'confirmed': return <CheckCircle className="text-green-500" size={18} />;
    case 'pending': return <Clock className="text-amber-500" size={18} />;
    case 'shipped': return <Truck className="text-blue-500" size={18} />;
    case 'delivered': return <PackageCheck className="text-primary" size={18} />;
    default: return <AlertCircle className="text-muted-foreground" size={18} />;
  }
};

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    'confirmed': 'Order Confirmed',
    'pending': 'Pending Review',
    'shipped': 'On its Way',
    'delivered': 'Delivered',
  };
  return labels[status.toLowerCase()] || status;
};

const OrderTracking = ({ status }: { status: string }) => {
  const steps = ['pending', 'confirmed', 'shipped', 'delivered'];
  const currentStep = steps.indexOf(status.toLowerCase());
  if (status.toLowerCase() === 'cancelled') return null;

  return (
    <div className="w-full pt-8 pb-4">
      <div className="relative flex justify-between">
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/5 -translate-y-1/2" />
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${(Math.max(0, currentStep) / (steps.length - 1)) * 100}%` }}
          className="absolute top-1/2 left-0 h-0.5 bg-primary -translate-y-1/2" 
        />
        {steps.map((step, idx) => {
          const isActive = idx <= currentStep;
          const isCurrent = idx === currentStep;
          return (
            <div key={step} className="relative z-10 flex flex-col items-center">
              <div className={cn(
                "w-4 h-4 rounded-full border-4 transition-all duration-500",
                isActive ? "bg-primary border-primary/20 scale-125" : "bg-background border-white/10"
              )}>
                {isCurrent && <motion.div layoutId="pulse" className="absolute inset-0 rounded-full bg-primary animate-ping opacity-25" />}
              </div>
              <span className={cn(
                "text-[9px] uppercase font-bold mt-3 tracking-tighter whitespace-nowrap",
                isActive ? "text-primary" : "text-muted-foreground opacity-50"
              )}>
                {step === 'confirmed' ? 'Confirmed' : step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default function Profile() {
  const { user: authUser, token, login, logout } = useAuth();
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'settings' | 'addresses'>('orders');
  const [loading, setLoading] = useState(true);

  // Forms
  const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [addressForm, setAddressForm] = useState({ label: 'Home', street: '', city: '', state: '', zip: '', phone: '' });
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [updateMessage, setUpdateMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (authUser) {
      fetchData();
    }
  }, [authUser]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [p, o] = await Promise.all([api.getUserProfile(), api.getMyOrders()]);
      setUserProfile(p);
      setOrders(o);
      setProfileForm({ name: p.name, email: p.email, phone: p.phone || '' });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate 10-digit phone
    const phoneDigits = profileForm.phone.replace(/\D/g, '');
    if (phoneDigits && phoneDigits.length !== 10) {
      setUpdateMessage({ type: 'error', text: 'Please enter a valid 10-digit phone number' });
      return;
    }

    try {
      const data = await api.updateUserProfile({ ...profileForm, phone: phoneDigits });
      setUserProfile(data.user);
      login(data.user, token!);
      setUpdateMessage({ type: 'success', text: 'Profile updated successfully' });
    } catch (err) {
      setUpdateMessage({ type: 'error', text: 'Failed to update profile' });
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setUpdateMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }
    try {
      await api.updatePassword(passwordForm);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setUpdateMessage({ type: 'success', text: 'Password updated successfully' });
    } catch (err) {
      setUpdateMessage({ type: 'error', text: 'Failed to update password' });
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate 10-digit phone
    const phoneDigits = addressForm.phone.replace(/\D/g, '');
    if (phoneDigits.length !== 10) {
      alert('Please enter a valid 10-digit phone number for the address');
      return;
    }

    try {
      const updatedAddresses = await api.addAddress({ ...addressForm, phone: phoneDigits });
      setUserProfile((prev: any) => ({ ...prev, addresses: updatedAddresses }));
      setAddressForm({ label: 'Home', street: '', city: '', state: '', zip: '', phone: '' });
      setIsAddingAddress(false);
    } catch (err) {
      alert('Failed to add address');
    }
  };

  const handleDeleteAddress = async (idx: number) => {
    try {
      const updatedAddresses = await api.deleteAddress(idx);
      setUserProfile((prev: any) => ({ ...prev, addresses: updatedAddresses }));
    } catch (err) {
      alert('Failed to delete address');
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      setUpdateMessage({ type: 'error', text: 'Please select an image file' });
      return;
    }

    try {
      const { url } = await api.uploadImage(file);
      const data = await api.updateUserProfile({ avatar: url });
      setUserProfile(data.user);
      login(data.user, token!);
      setUpdateMessage({ type: 'success', text: 'Profile picture updated' });
    } catch (err) {
      console.error('Avatar upload error:', err);
      setUpdateMessage({ type: 'error', text: 'Failed to upload profile picture' });
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      const data = await api.updateUserProfile({ avatar: null });
      setUserProfile(data.user);
      login(data.user, token!);
      setUpdateMessage({ type: 'success', text: 'Profile picture removed' });
    } catch (err) {
      console.error('Avatar removal error:', err);
      setUpdateMessage({ type: 'error', text: 'Failed to remove profile picture' });
    }
  };

  const handleAccountDelete = async () => {
    const confirmed = window.confirm('Are you absolutely sure you want to delete your account? This action is permanent and cannot be undone.');
    if (!confirmed) return;

    try {
      await api.deleteAccount();
      logout();
      navigate('/');
      alert('Your account has been deleted.');
    } catch (err) {
      alert('Failed to delete account. Please try again.');
    }
  };

  if (!authUser) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-32 text-center">
        <h2 className="text-2xl font-bold mb-4">Please login to view your profile</h2>
        <Link to="/auth" className="text-primary hover:underline">Go to Login</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-20 lg:py-32">
      <div className="flex flex-col md:flex-row gap-12 items-start">
        {/* User Sidebar */}
        <aside className="w-full md:w-80 space-y-8">
          <div className="bg-card rounded-3xl border border-white/5 p-8 text-center group shadow-xl">
            <div className="relative w-24 h-24 mx-auto mb-6">
              <div className="w-full h-full rounded-full bg-primary overflow-hidden flex items-center justify-center text-4xl font-bold text-black group-hover:scale-105 transition-transform">
                {authUser.avatar ? (
                  <img src={authUser.avatar} alt={authUser.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{authUser.name[0]}</span>
                )}
              </div>
              <div className="absolute -bottom-2 -right-2 flex gap-1">
                <label 
                  className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center cursor-pointer shadow-lg hover:scale-110 active:scale-95 transition-transform border-4 border-card"
                  title="Update Profile Picture"
                >
                  <Plus size={16} />
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleAvatarUpload} 
                  />
                </label>
                {authUser.avatar && (
                  <button 
                    onClick={handleRemoveAvatar}
                    className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center cursor-pointer shadow-lg hover:scale-110 active:scale-95 transition-transform border-4 border-card"
                    title="Remove Profile Picture"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
            <h2 className="text-2xl font-display font-bold mb-2">{authUser.name}</h2>
            <p className="text-muted-foreground text-sm mb-6">{authUser.email}</p>
            <div className="pt-6 border-t border-white/5 grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-xl font-bold text-primary">{orders.length}</p>
                <p className="text-[10px] uppercase font-bold text-muted-foreground">Orders</p>
              </div>
              <div className="text-center border-l border-white/5">
                <p className="text-xl font-bold text-primary">{userProfile?.addresses?.length || 0}</p>
                <p className="text-[10px] uppercase font-bold text-muted-foreground">Addresses</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-3xl border border-white/5 overflow-hidden shadow-lg">
            <div className="p-4 border-b border-white/5 bg-muted/20">
              <p className="text-xs uppercase font-bold text-muted-foreground tracking-widest">Navigation</p>
            </div>
            <nav className="flex flex-col">
              {[
                { id: 'orders', label: 'Order History', icon: Package },
                { id: 'settings', label: 'Account Settings', icon: UserIcon },
                { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
              ].map(tab => (
                <button 
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "px-6 py-4 text-left text-sm flex items-center gap-3 transition-colors border-b border-white/5 last:border-0",
                    activeTab === tab.id ? "bg-primary/5 text-primary font-bold" : "hover:bg-muted text-muted-foreground"
                  )}
                >
                  <tab.icon size={16} /> {tab.label}
                </button>
              ))}
              <Link to="/contact" className="px-6 py-4 text-left text-sm flex items-center gap-3 hover:bg-muted text-muted-foreground transition-colors border-b border-white/5">
                <AlertCircle size={16} /> Contact Support
              </Link>
              <button 
                onClick={handleAccountDelete}
                className="px-6 py-4 text-left text-sm flex items-center gap-3 hover:bg-red-500/10 text-red-500/70 hover:text-red-500 transition-colors"
              >
                <Trash2 size={16} /> Delete Account
              </button>
            </nav>
          </div>
        </aside>

        {/* Content Area */}
        <div className="flex-grow space-y-8">
          <AnimatePresence mode="wait">
            {activeTab === 'orders' && (
              <motion.div 
                key="orders"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h1 className="text-3xl font-display font-bold mb-8">My <span className="text-primary">Orders</span></h1>
                {loading ? (
                  <div className="space-y-6">
                    {[1, 2, 3].map(i => <div key={i} className="h-48 w-full bg-card animate-pulse rounded-2xl border border-white/5" />)}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-20 bg-card rounded-3xl border border-white/5 border-dashed">
                    <Package size={48} className="mx-auto text-muted-foreground opacity-20 mb-4" />
                    <h3 className="text-xl font-bold mb-2">No orders yet</h3>
                    <p className="text-muted-foreground mb-8">Ready to start your musical journey?</p>
                    <Link to="/instruments" className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-black font-bold rounded-xl hover:scale-105 transition-transform">
                      Browse Instruments
                    </Link>
                  </div>
                ) : (
                  orders.map(order => (
                    <motion.div key={order.id} className="bg-card rounded-3xl border border-white/5 p-6 md:p-8 hover:border-primary/20 transition-all shadow-md">
                      <div className="flex flex-col md:flex-row justify-between gap-6 border-b border-white/5 pb-8 mb-8">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <span className="px-3 py-1 bg-muted rounded-full text-[10px] font-bold uppercase tracking-widest text-muted-foreground">#{order.id.slice(-6)}</span>
                            <div className="flex items-center gap-2 px-3 py-1 bg-muted rounded-full text-[10px] font-bold uppercase tracking-widest">
                              {getStatusIcon(order.status)}
                              <span className={cn(order.status === 'confirmed' ? "text-green-500" : "text-primary")}>{getStatusLabel(order.status)}</span>
                            </div>
                          </div>
                          <h4 className="font-bold text-lg leading-snug">{order.items_summary}</h4>
                          <div className="flex flex-col gap-2 opacity-70">
                            <div className="flex items-center gap-2 text-xs"><CreditCard size={14} className="text-primary" /> {order.paymentMethod === 'cod' ? 'COD' : 'Online'}</div>
                            <div className="flex items-start gap-2 text-xs"><MapPin size={14} className="text-primary mt-0.5 shrink-0" /> {order.address}</div>
                          </div>
                        </div>
                        <div className="md:text-right flex flex-col justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground uppercase font-bold mb-1">TotalAmount</p>
                            <p className="text-3xl font-display font-bold text-primary">{formatCurrency(order.totalAmount)}</p>
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-2">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <OrderTracking status={order.status} />
                    </motion.div>
                  ))
                )}
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div key="settings" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-12">
                <h1 className="text-3xl font-display font-bold">Account <span className="text-primary">Settings</span></h1>
                
                {updateMessage.text && (
                  <div className={cn("p-4 rounded-xl text-sm font-bold", updateMessage.type === 'success' ? "bg-green-500/10 text-green-500 border border-green-500/20" : "bg-red-500/10 text-red-500 border border-red-500/20")}>
                    {updateMessage.text}
                  </div>
                )}

                <div className="grid lg:grid-cols-2 gap-12">
                  {/* Profile Update */}
                  <div className="bg-card rounded-3xl border border-white/5 p-8 space-y-6">
                    <h3 className="text-xl font-bold flex items-center gap-2"><UserIcon size={20} className="text-primary" /> Profile Details</h3>
                    <form onSubmit={handleUpdateProfile} className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Full Name</label>
                        <input value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} className="w-full bg-muted/20 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-sm" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Email Address</label>
                        <input value={profileForm.email} onChange={e => setProfileForm({...profileForm, email: e.target.value})} className="w-full bg-muted/20 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-sm" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Phone Number</label>
                        <input 
                          value={profileForm.phone} 
                          onChange={e => {
                            const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                            setProfileForm({...profileForm, phone: val});
                          }} 
                          className="w-full bg-muted/20 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-sm" 
                          placeholder="e.g. 9005552233" 
                        />
                      </div>
                      <button className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-primary transition-colors text-sm">Update Profile</button>
                    </form>
                  </div>

                  {/* Password Update */}
                  <div className="bg-card rounded-3xl border border-white/5 p-8 space-y-6">
                    <h3 className="text-xl font-bold flex items-center gap-2"><Lock size={20} className="text-primary" /> Security</h3>
                    <form onSubmit={handleUpdatePassword} className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Current Password</label>
                        <input type="password" value={passwordForm.currentPassword} onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})} className="w-full bg-muted/20 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-sm" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">New Password</label>
                        <input type="password" value={passwordForm.newPassword} onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})} className="w-full bg-muted/20 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-sm" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Confirm New Password</label>
                        <input type="password" value={passwordForm.confirmPassword} onChange={e => setPasswordForm({...passwordForm, confirmPassword: e.target.value})} className="w-full bg-muted/20 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors text-sm" />
                      </div>
                      <button className="w-full py-3 border border-white/10 rounded-xl hover:bg-muted font-bold transition-colors text-sm">Update Password</button>
                    </form>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="bg-red-500/5 border border-red-500/10 rounded-3xl p-8 space-y-6">
                  <div className="flex items-center gap-3 text-red-500">
                    <AlertCircle size={24} />
                    <h3 className="text-xl font-bold font-display">Danger Zone</h3>
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                      <p className="font-bold">Delete Account</p>
                      <p className="text-sm text-muted-foreground">Once you delete your account, there is no going back. Please be certain.</p>
                    </div>
                    <button 
                      onClick={handleAccountDelete}
                      className="px-8 py-3 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20 text-sm"
                    >
                      Delete My Account
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'addresses' && (
              <motion.div key="addresses" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                <div className="flex justify-between items-center">
                  <h1 className="text-3xl font-display font-bold">Saved <span className="text-primary">Addresses</span></h1>
                  <button onClick={() => setIsAddingAddress(!isAddingAddress)} className="flex items-center gap-2 px-4 py-2 bg-primary text-black font-bold rounded-xl hover:scale-105 transition-transform text-sm">
                    <Plus size={16} /> Add New
                  </button>
                </div>

                {isAddingAddress && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="bg-card rounded-3xl border border-primary/20 p-8 overflow-hidden">
                    <form onSubmit={handleAddAddress} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Label (e.g. Home, Office)</label>
                          <input required value={addressForm.label} onChange={e => setAddressForm({...addressForm, label: e.target.value})} className="w-full bg-muted/20 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Phone Number</label>
                          <input 
                            required 
                            value={addressForm.phone} 
                            onChange={e => {
                              const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                              setAddressForm({...addressForm, phone: val});
                            }} 
                            placeholder="10-digit number"
                            className="w-full bg-muted/20 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors" 
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Street Address</label>
                        <input required value={addressForm.street} onChange={e => setAddressForm({...addressForm, street: e.target.value})} className="w-full bg-muted/20 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors" />
                      </div>
                      <div className="grid md:grid-cols-3 gap-6">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">City</label>
                          <input required value={addressForm.city} onChange={e => setAddressForm({...addressForm, city: e.target.value})} className="w-full bg-muted/20 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">State</label>
                          <input required value={addressForm.state} onChange={e => setAddressForm({...addressForm, state: e.target.value})} className="w-full bg-muted/20 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors" />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Zip Code</label>
                          <input required value={addressForm.zip} onChange={e => setAddressForm({...addressForm, zip: e.target.value})} className="w-full bg-muted/20 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors" />
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <button type="submit" className="flex-grow py-3 bg-white text-black font-bold rounded-xl">Save Address</button>
                        <button type="button" onClick={() => setIsAddingAddress(false)} className="px-6 py-3 border border-white/10 rounded-xl hover:bg-muted transition-colors">Cancel</button>
                      </div>
                    </form>
                  </motion.div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                  {userProfile?.addresses?.map((addr: any, i: number) => (
                    <div key={i} className="bg-card rounded-3xl border border-white/5 p-6 space-y-4 hover:border-primary/20 transition-all group">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          {addr.label.toLowerCase() === 'home' ? <Home size={18} className="text-primary" /> : <Briefcase size={18} className="text-primary" />}
                          <h4 className="font-bold">{addr.label}</h4>
                        </div>
                        <button onClick={() => handleDeleteAddress(i)} className="p-2 text-muted-foreground hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={16} /></button>
                      </div>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <p>{addr.street}</p>
                        <p>{addr.city}, {addr.state} {addr.zip}</p>
                        <p className="pt-2 text-xs flex items-center gap-2 font-mono"><Phone size={12} /> {addr.phone}</p>
                      </div>
                    </div>
                  ))}
                  {userProfile?.addresses?.length === 0 && !isAddingAddress && (
                    <div className="col-span-2 text-center py-20 bg-muted/10 rounded-3xl border border-dashed border-white/5">
                      <MapPin size={32} className="mx-auto text-muted-foreground opacity-20 mb-4" />
                      <p className="text-sm text-muted-foreground">No addresses saved yet</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
