import React, { useState, useEffect } from 'react';
import { FiPackage, FiClock, FiCheck, FiX } from 'react-icons/fi';
import { ordersAPI } from '../../services/api';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await ordersAPI.getMyOrders();
            setOrders(response.data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'delivered': return <FiCheck />;
            case 'cancelled': return <FiX />;
            default: return <FiClock />;
        }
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

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">My Orders</h1>

                {orders.length === 0 ? (
                    <div className="text-center py-16">
                        <FiPackage className="mx-auto text-gray-300 mb-6" size={80} />
                        <h2 className="text-2xl font-bold text-gray-800 mb-4">No orders yet</h2>
                        <p className="text-gray-500">You haven't placed any orders yet</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map(order => (
                            <div key={order.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                                <div className="p-6 border-b border-gray-100">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-800">
                                                Order #{order.id?.toString().slice(-8)}
                                            </h3>
                                            <p className="text-sm text-gray-500">{formatDate(order.created_at)}</p>
                                        </div>
                                        <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                                            {getStatusIcon(order.status)}
                                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-6 space-y-4">
                                    {order.items?.map((item, index) => (
                                        <div key={index} className="flex items-center gap-4">
                                            <img 
                                                src={item.image_url} 
                                                alt={item.name}
                                                className="w-16 h-16 object-cover rounded-lg"
                                            />
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-800">{item.name}</p>
                                                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                            </div>
                                            <span className="font-semibold text-gray-800">
                                                ₹{(item.price * item.quantity).toFixed(0)}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="px-6 py-4 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <p className="text-sm text-gray-600">
                                        <strong>Delivery:</strong> {order.delivery_address}
                                    </p>
                                    <div className="text-right">
                                        <span className="text-gray-500">Total: </span>
                                        <span className="text-xl font-bold text-orange-500">
                                            ₹{parseFloat(order.total_amount).toFixed(0)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Orders;
