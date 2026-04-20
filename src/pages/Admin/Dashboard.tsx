import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Users, Music, AlertTriangle, PlusCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuthStore } from '../../store/useAuthStore';
import { api } from '../../services/api';
import { formatCurrency, cn } from '../../lib/utils';

// Modular Components
import InventoryTable from '../../components/Admin/InventoryTable';
import OrdersTable from '../../components/Admin/OrdersTable';
import UsersTable from '../../components/Admin/UsersTable';
import SupportTable from '../../components/Admin/SupportTable';
import ProductModal from '../../components/Admin/ProductModal';

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [dbStats, setDbStats] = useState({ revenue: 0, orders: 0, customers: 0, inventory: 0, tickets: 0 });
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'inventory' | 'orders' | 'users' | 'support'>('inventory');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Guitar',
    stock: '',
  });
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [currentUrl, setCurrentUrl] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchProducts();
    fetchStats();
    if (activeTab === 'orders') fetchOrders();
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'support') fetchTickets();
  }, [user, activeTab, navigate]);

  const fetchProducts = async () => {
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (err: any) {
      console.error('Fetch products error:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await api.getAdminStats();
      setDbStats(data);
    } catch (err: any) {
      console.error('Fetch stats error:', err);
    }
  };

  const fetchOrders = async () => {
    try {
      const data = await api.adminGetOrders();
      setOrders(data);
    } catch (err: any) {
      console.error('Fetch orders error:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await api.adminGetUsers();
      setUsers(data);
    } catch (err: any) {
      console.error('Fetch users error:', err);
    }
  };

  const fetchTickets = async () => {
    try {
      const data = await api.adminGetSupport();
      setTickets(data);
    } catch (err: any) {
      console.error('Fetch support error:', err);
      alert('Failed to fetch support tickets: ' + err.message);
    }
  };

  const handleUpdateSupportStatus = async (id: string, status: string) => {
    try {
      await api.adminUpdateSupportStatus(id, status);
      fetchTickets();
      fetchStats();
      alert('Support ticket updated');
    } catch (err: any) {
      console.error('Support update error:', err);
      alert('Failed to update support status');
    }
  };

  const handleDeleteSupport = async (id: string) => {
    try {
      await api.adminDeleteSupport(id);
      fetchTickets();
      fetchStats();
      alert('Support ticket deleted');
    } catch (err: any) {
      console.error('Support delete error:', err);
      alert('Failed to delete support ticket');
    }
  };

  const handleUpdateOrderStatus = async (id: string, status: string) => {
    try {
      await api.adminUpdateOrderStatus(id, status);
      fetchOrders();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleUpdateUserRole = async (id: string, role: string) => {
    try {
      await api.adminUpdateUserRole(id, role);
      fetchUsers();
      alert('User role updated successfully');
    } catch (err: any) {
      alert(err.message || 'Failed to update user role');
    }
  };

  const addImageUrl = () => {
    if (currentUrl.trim()) {
      setImageUrls(prev => [...prev, currentUrl]);
      setCurrentUrl('');
    }
  };

  const removeImage = (idx: number) => {
    setImageUrls(imageUrls.filter((_, i) => i !== idx));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setIsLoading(true);
    try {
      const urls = [];
      for (let i = 0; i < files.length; i++) {
        const { url } = await api.uploadImage(files[i]);
        urls.push(url);
      }
      setImageUrls(prev => [...prev, ...urls]);
    } catch (err) {
      console.error('Product image upload error:', err);
      alert('Failed to upload images');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (product: any) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      stock: product.stock.toString(),
    });
    setImageUrls(product.images.map((img: any) => img.url));
    setIsAdding(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await api.adminDeleteProduct(id);
      fetchProducts();
      fetchStats();
    } catch (err: any) {
      console.error('Delete error:', err);
      alert('Failed to delete product: ' + err.message);
    }
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormData({ name: '', description: '', price: '', category: 'Guitar', stock: '' });
    setImageUrls([]);
    setCurrentUrl('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (imageUrls.length === 0) {
      alert('Please add at least one image URL');
      return;
    }
    setIsLoading(true);

    try {
      const data = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        images: imageUrls
      };

      if (editingId) {
        await api.adminUpdateProduct(editingId, data);
        alert('Product Updated Successfully!');
      } else {
        await api.adminAddProduct(data);
        alert('Product Added Successfully!');
      }
      
      resetForm();
      fetchProducts();
      fetchStats();
    } catch (err) {
      alert('Failed to save product');
    } finally {
      setIsLoading(false);
    }
  };

  const stats = [
    { label: 'Total Revenue', value: formatCurrency(dbStats.revenue), icon: Music, color: 'text-primary' },
    { label: 'Orders', value: dbStats.orders.toString(), icon: ShoppingCart, color: 'text-blue-400' },
    { label: 'Customers', value: dbStats.customers.toString(), icon: Users, color: 'text-green-400' },
    { label: 'Open Tickets', value: dbStats.tickets.toString(), icon: AlertTriangle, color: 'text-red-400' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-32 space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-display font-bold">Admin <span className="text-primary">Console</span></h1>
          <p className="text-muted-foreground mt-2">Manage your inventory, customers, and operations from one central dashboard.</p>
        </div>
        <button 
          onClick={() => {
            resetForm();
            setIsAdding(true);
          }}
          className="flex items-center gap-2 px-6 py-3 bg-primary text-black font-bold rounded-xl hover:scale-105 transition-transform"
        >
          <PlusCircle size={20} /> Add New Product
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s, idx) => (
          <div key={idx} className="bg-card glass border border-white/10 p-6 rounded-2xl flex items-center gap-6">
            <div className={cn("w-12 h-12 rounded-xl bg-muted flex items-center justify-center", s.color)}>
              <s.icon size={24} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">{s.label}</p>
              <p className="text-2xl font-bold">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Tabs */}
      <div className="bg-card border border-white/10 rounded-3xl overflow-hidden glass">
        <div className="flex border-b border-white/10 overflow-x-auto no-scrollbar">
          {(['inventory', 'orders', 'users', 'support'] as const).map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-8 py-5 text-sm font-bold uppercase tracking-widest transition-all relative shrink-0",
                activeTab === tab ? "text-primary" : "text-muted-foreground hover:text-white"
              )}
            >
              {tab}
              {activeTab === tab && (
                <motion.div layoutId="tab" className="absolute bottom-0 inset-x-0 h-1 bg-primary" />
              )}
            </button>
          ))}
        </div>

        <div className="p-8">
          {activeTab === 'inventory' && (
            <InventoryTable 
              products={products} 
              onEdit={handleEdit} 
              onDelete={handleDelete} 
            />
          )}

          {activeTab === 'orders' && (
            <OrdersTable 
              orders={orders} 
              onUpdateStatus={handleUpdateOrderStatus} 
            />
          )}

          {activeTab === 'users' && (
            <UsersTable 
              users={users} 
              currentUser={user} 
              onUpdateRole={handleUpdateUserRole} 
            />
          )}

          {activeTab === 'support' && (
            <SupportTable 
              tickets={tickets} 
              onUpdateStatus={handleUpdateSupportStatus} 
              onDelete={handleDeleteSupport} 
            />
          )}
        </div>
      </div>

      {/* Modals */}
      <ProductModal 
        isOpen={isAdding}
        editingId={editingId}
        formData={formData}
        setFormData={setFormData}
        imageUrls={imageUrls}
        currentUrl={currentUrl}
        setCurrentUrl={setCurrentUrl}
        onClose={resetForm}
        onSubmit={handleSubmit}
        onFileUpload={handleFileUpload}
        onAddImageUrl={addImageUrl}
        onRemoveImage={removeImage}
        isLoading={isLoading}
      />
    </div>
  );
}
