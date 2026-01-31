import React, { useState, useEffect } from 'react';
import { FiPackage, FiClock, FiShoppingBag, FiTrendingUp, FiPlus, FiEdit, FiTrash2, FiCheck, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { ordersAPI, menuAPI } from '../../services/api';

const Admin = () => {
    const [activeTab, setActiveTab] = useState('orders');
    const [stats, setStats] = useState(null);
    const [orders, setOrders] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({
        name: '', description: '', price: '', image_url: '',
        category_id: '', is_vegetarian: false, is_available: true, preparation_time: 15
    });

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [statsRes, categoriesRes] = await Promise.all([
                ordersAPI.getStats(),
                menuAPI.getCategories()
            ]);
            setStats(statsRes.data);
            setCategories(categoriesRes.data);

            if (activeTab === 'orders') {
                const ordersRes = await ordersAPI.getAllOrders();
                setOrders(ordersRes.data);
            } else {
                const menuRes = await menuAPI.getAllItems();
                setMenuItems(menuRes.data);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (orderId, status) => {
        try {
            await ordersAPI.updateStatus(orderId, status);
            toast.success(`Order ${status}!`);
            fetchData();
        } catch (error) {
            toast.error('Failed to update order status');
        }
    };

    const handleFormChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
    };

    const handleAddItem = () => {
        setEditingItem(null);
        setFormData({
            name: '', description: '', price: '', image_url: '',
            category_id: categories[0]?._id || '', is_vegetarian: false, is_available: true, preparation_time: 15
        });
        setShowModal(true);
    };

    const handleEditItem = (item) => {
        setEditingItem(item);
        setFormData({
            name: item.name, description: item.description || '', price: item.price,
            image_url: item.image_url || '', category_id: item.category_id || '',
            is_vegetarian: item.is_vegetarian, is_available: item.is_available,
            preparation_time: item.preparation_time || 15
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingItem) {
                await menuAPI.updateItem(editingItem.id, formData);
                toast.success('Menu item updated!');
            } else {
                await menuAPI.addItem(formData);
                toast.success('Menu item added!');
            }
            setShowModal(false);
            fetchData();
        } catch (error) {
            toast.error('Failed to save menu item');
        }
    };

    const handleDeleteItem = async (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await menuAPI.deleteItem(id);
                toast.success('Menu item deleted!');
                fetchData();
            } catch (error) {
                toast.error('Failed to delete menu item');
            }
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    const getStatusColor = (status) => {
        const colors = {
            pending: 'bg-yellow-100 text-yellow-700',
            accepted: 'bg-blue-100 text-blue-700',
            preparing: 'bg-purple-100 text-purple-700',
            ready: 'bg-green-100 text-green-700',
            delivered: 'bg-green-100 text-green-700',
            cancelled: 'bg-red-100 text-red-700'
        };
        return colors[status] || 'bg-gray-100 text-gray-700';
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>

                {/* Stats Cards */}
                {stats && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-100 rounded-lg">
                                    <FiPackage className="text-blue-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-gray-800">{stats.totalOrders}</p>
                                    <p className="text-sm text-gray-500">Total Orders</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-yellow-100 rounded-lg">
                                    <FiClock className="text-yellow-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-gray-800">{stats.pendingOrders}</p>
                                    <p className="text-sm text-gray-500">Pending</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-green-100 rounded-lg">
                                    <FiShoppingBag className="text-green-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-gray-800">{stats.todayOrders}</p>
                                    <p className="text-sm text-gray-500">Today's Orders</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-orange-100 rounded-lg">
                                    <FiTrendingUp className="text-orange-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-gray-800">₹{parseFloat(stats.totalRevenue).toFixed(0)}</p>
                                    <p className="text-sm text-gray-500">Total Revenue</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Tabs */}
                <div className="flex gap-2 mb-6">
                    <button
                        onClick={() => setActiveTab('orders')}
                        className={`px-6 py-3 rounded-lg font-medium transition-colors ${activeTab === 'orders' ? 'bg-orange-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
                    >
                        <FiPackage className="inline mr-2" /> Orders
                    </button>
                    <button
                        onClick={() => setActiveTab('menu')}
                        className={`px-6 py-3 rounded-lg font-medium transition-colors ${activeTab === 'menu' ? 'bg-orange-500 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
                    >
                        <FiShoppingBag className="inline mr-2" /> Inventory
                    </button>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
                    </div>
                ) : (
                    <>
                        {/* Orders Tab */}
                        {activeTab === 'orders' && (
                            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Order ID</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Customer</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Items</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Total</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Date</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {orders.map(order => (
                                                <tr key={order.id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 text-sm">#{order.id?.toString().slice(-8)}</td>
                                                    <td className="px-6 py-4">
                                                        <p className="font-medium text-gray-800">{order.customer_name}</p>
                                                        <p className="text-sm text-gray-500">{order.customer_phone}</p>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {order.items?.slice(0, 2).map((item, i) => (
                                                            <span key={i} className="inline-block px-2 py-1 bg-gray-100 rounded text-xs mr-1 mb-1">
                                                                {item.name} x{item.quantity}
                                                            </span>
                                                        ))}
                                                        {order.items?.length > 2 && (
                                                            <span className="text-xs text-gray-500">+{order.items.length - 2} more</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 font-semibold">₹{parseFloat(order.total_amount).toFixed(0)}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                                                            {order.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-500">{formatDate(order.created_at)}</td>
                                                    <td className="px-6 py-4">
                                                        {order.status === 'pending' && (
                                                            <div className="flex gap-2">
                                                                <button
                                                                    onClick={() => handleStatusChange(order.id, 'accepted')}
                                                                    className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"
                                                                    title="Accept"
                                                                >
                                                                    <FiCheck size={16} />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleStatusChange(order.id, 'cancelled')}
                                                                    className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                                                                    title="Cancel"
                                                                >
                                                                    <FiX size={16} />
                                                                </button>
                                                            </div>
                                                        )}
                                                        {['accepted', 'preparing', 'ready'].includes(order.status) && (
                                                            <select
                                                                value={order.status}
                                                                onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                                                className="px-3 py-2 border rounded-lg text-sm"
                                                            >
                                                                <option value="accepted">Accepted</option>
                                                                <option value="preparing">Preparing</option>
                                                                <option value="ready">Ready</option>
                                                                <option value="delivered">Delivered</option>
                                                            </select>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* Menu Tab */}
                        {activeTab === 'menu' && (
                            <div>
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-xl font-semibold text-gray-800">Menu Items</h2>
                                    <button onClick={handleAddItem} className="btn btn-primary">
                                        <FiPlus /> Add New Item
                                    </button>
                                </div>

                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    {menuItems.map(item => (
                                        <div key={item.id} className={`bg-white rounded-xl shadow-sm overflow-hidden ${!item.is_available ? 'opacity-60' : ''}`}>
                                            <img src={item.image_url} alt={item.name} className="w-full h-40 object-cover" />
                                            <div className="p-4">
                                                <div className="flex items-center justify-between mb-2">
                                                    <h4 className="font-semibold text-gray-800">{item.name}</h4>
                                                    {item.is_vegetarian && (
                                                        <span className="px-2 py-0.5 bg-green-100 text-green-600 text-xs rounded">Veg</span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-500 mb-2">{item.category_name}</p>
                                                <p className="text-lg font-bold text-orange-500 mb-3">₹{parseFloat(item.price).toFixed(0)}</p>
                                                {!item.is_available && (
                                                    <span className="inline-block px-2 py-1 bg-red-100 text-red-600 text-xs rounded mb-3">Unavailable</span>
                                                )}
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleEditItem(item)}
                                                        className="flex-1 p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200"
                                                    >
                                                        <FiEdit className="mx-auto" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteItem(item.id)}
                                                        className="flex-1 p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                                                    >
                                                        <FiTrash2 className="mx-auto" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Add/Edit Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
                            <div className="p-6 border-b">
                                <h3 className="text-xl font-semibold text-gray-800">
                                    {editingItem ? 'Edit Menu Item' : 'Add New Item'}
                                </h3>
                            </div>
                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                                    <input
                                        type="text" name="name" value={formData.name}
                                        onChange={handleFormChange} required
                                        className="input-field"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                    <textarea
                                        name="description" value={formData.description}
                                        onChange={handleFormChange} rows="2"
                                        className="input-field"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
                                        <input
                                            type="number" name="price" value={formData.price}
                                            onChange={handleFormChange} required min="0"
                                            className="input-field"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Prep Time (min)</label>
                                        <input
                                            type="number" name="preparation_time" value={formData.preparation_time}
                                            onChange={handleFormChange} min="1"
                                            className="input-field"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                                    <input
                                        type="url" name="image_url" value={formData.image_url}
                                        onChange={handleFormChange}
                                        className="input-field"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                    <select
                                        name="category_id" value={formData.category_id}
                                        onChange={handleFormChange}
                                        className="input-field"
                                    >
                                        {categories.map(cat => (
                                            <option key={cat._id} value={cat._id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox" name="is_vegetarian"
                                            checked={formData.is_vegetarian}
                                            onChange={handleFormChange}
                                            className="w-4 h-4 text-green-500"
                                        />
                                        <span className="text-sm">Vegetarian</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox" name="is_available"
                                            checked={formData.is_available}
                                            onChange={handleFormChange}
                                            className="w-4 h-4 text-orange-500"
                                        />
                                        <span className="text-sm">Available</span>
                                    </label>
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button type="button" onClick={() => setShowModal(false)} className="flex-1 btn btn-outline">
                                        Cancel
                                    </button>
                                    <button type="submit" className="flex-1 btn btn-primary">
                                        {editingItem ? 'Update' : 'Add'} Item
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Admin;
