import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle response errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getProfile: () => api.get('/auth/profile'),
    updateProfile: (data) => api.put('/auth/profile', data)
};

// Menu API
export const menuAPI = {
    getCategories: () => api.get('/menu/categories'),
    getItems: (params) => api.get('/menu', { params }),
    getItem: (id) => api.get(`/menu/${id}`),
    addItem: (data) => api.post('/menu', data),
    updateItem: (id, data) => api.put(`/menu/${id}`, data),
    deleteItem: (id) => api.delete(`/menu/${id}`),
    getAllItems: () => api.get('/menu/admin/all'),
    addCategory: (data) => api.post('/menu/categories', data)
};

// Cart API
export const cartAPI = {
    getCart: () => api.get('/cart'),
    addToCart: (data) => api.post('/cart/add', data),
    updateQuantity: (id, quantity) => api.put(`/cart/update/${id}`, { quantity }),
    removeFromCart: (id) => api.delete(`/cart/remove/${id}`),
    clearCart: () => api.delete('/cart/clear')
};

// Orders API
export const ordersAPI = {
    checkout: (data) => api.post('/orders/checkout', data),
    getMyOrders: () => api.get('/orders/my-orders'),
    getOrder: (id) => api.get(`/orders/${id}`),
    getAllOrders: (params) => api.get('/orders/admin/all', { params }),
    updateStatus: (id, status) => api.put(`/orders/admin/status/${id}`, { status }),
    getStats: () => api.get('/orders/admin/stats')
};

export default api;
