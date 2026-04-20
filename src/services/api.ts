import { useAuthStore } from '../store/useAuthStore';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const fetcher = async (url: string, options: RequestInit = {}) => {
  const token = useAuthStore.getState().token;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };
  
  if (options.body instanceof FormData) {
    delete (headers as any)['Content-Type'];
  }

  const response = await fetch(`${API_URL}${url}`, { ...options, headers });
  
  let data;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    // If not JSON, it's likely an HTML error page or plain text
    const text = await response.text();
    if (!response.ok) {
      throw new Error(`Server Error (${response.status}): ${text.slice(0, 100)}...`);
    }
    return text; // Fallback for non-JSON success responses
  }

  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
};

export const api = {
  // Auth
  login: (credentials: any) => fetcher('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (data: any) => fetcher('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  // Products
  getProducts: () => fetcher('/products'),
  getProduct: (id: string) => fetcher(`/products/${id}`),
  adminAddProduct: (data: any) => fetcher('/admin/products', { method: 'POST', body: JSON.stringify(data) }),
  adminUpdateProduct: (id: string, data: any) => fetcher(`/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminDeleteProduct: (id: string) => fetcher(`/admin/products/${id}`, { method: 'DELETE' }),
  getReviews: (productId: string) => fetcher(`/products/${productId}/reviews`),
  addReview: (productId: string, data: { rating: number; comment: string }) => fetcher(`/products/${productId}/reviews`, { method: 'POST', body: JSON.stringify(data) }),
  getAdminStats: () => fetcher('/admin/stats'),
  adminGetOrders: () => fetcher('/admin/orders'),
  adminUpdateOrderStatus: (id: string, status: string) => fetcher(`/admin/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  adminGetUsers: () => fetcher('/admin/users'),
  adminUpdateUserRole: (id: string, role: string) => fetcher(`/admin/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),
  adminGetSupport: () => fetcher('/admin/support'),
  adminUpdateSupportStatus: (id: string, status: string) => fetcher(`/admin/support/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  adminDeleteSupport: (id: string) => fetcher(`/admin/support/${id}`, { method: 'DELETE' }),

  // User Settings & Support
  createSupportTicket: (data: any) => fetcher('/support', { method: 'POST', body: JSON.stringify(data) }),
  getUserProfile: () => fetcher('/user/profile'),
  updateUserProfile: (data: any) => fetcher('/user/profile', { method: 'PUT', body: JSON.stringify(data) }),
  deleteAccount: () => fetcher('/user/profile', { method: 'DELETE' }),
  updatePassword: (data: any) => fetcher('/user/password', { method: 'PUT', body: JSON.stringify(data) }),
  addAddress: (data: any) => fetcher('/user/addresses', { method: 'POST', body: JSON.stringify(data) }),
  deleteAddress: (idx: number) => fetcher(`/user/addresses/${idx}`, { method: 'DELETE' }),

  // Orders
  createRazorpayOrder: (amount: number) => fetcher('/checkout/create-razorpay-order', { method: 'POST', body: JSON.stringify({ amount }) }),
  createOrder: (data: any) => fetcher('/orders', { method: 'POST', body: JSON.stringify(data) }),
  getMyOrders: () => fetcher('/orders/my'),
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return fetcher('/upload', { method: 'POST', body: formData });
  },
};
