import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMapPin, FiPhone, FiCreditCard, FiCheck, FiAlertCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { ordersAPI } from '../../services/api';

const Checkout = () => {
    const { cart, fetchCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        delivery_address: user?.address || '',
        phone: user?.phone || '',
        payment_method: 'cash',
        special_instructions: ''
    });
    const [loading, setLoading] = useState(false);
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [orderId, setOrderId] = useState(null);

    const deliveryFee = cart.total >= 500 ? 0 : 49;
    const tax = Math.round(cart.total * 0.05);
    const grandTotal = cart.total + deliveryFee + tax;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.delivery_address || !formData.phone) {
            toast.error('Please fill in all required fields');
            return;
        }

        setLoading(true);
        try {
            const response = await ordersAPI.checkout(formData);
            setOrderId(response.data.order_id);
            setOrderPlaced(true);
            await fetchCart();
            toast.success('Order placed successfully!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to place order');
        } finally {
            setLoading(false);
        }
    };

    if (orderPlaced) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center py-16">
                <div className="max-w-md mx-auto px-4 text-center">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <FiCheck className="text-green-500" size={40} />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800 mb-4">Order Placed Successfully!</h1>
                    <p className="text-gray-600 mb-2">Your order #{orderId} has been received</p>
                    <p className="text-gray-500 mb-8">
                        We're preparing your delicious food. You'll receive updates on your order status.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button onClick={() => navigate('/orders')} className="btn btn-primary">
                            View My Orders
                        </button>
                        <button onClick={() => navigate('/menu')} className="btn btn-outline">
                            Order More
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (cart.items.length === 0) {
        navigate('/cart');
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">Checkout</h1>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Checkout Form */}
                    <form className="flex-1 space-y-6" onSubmit={handleSubmit}>
                        {/* Delivery Details */}
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                <FiMapPin className="text-orange-500" /> Delivery Details
                            </h3>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Delivery Address *
                                    </label>
                                    <textarea
                                        name="delivery_address"
                                        placeholder="Enter your complete delivery address"
                                        value={formData.delivery_address}
                                        onChange={handleChange}
                                        rows="3"
                                        required
                                        className="input-field"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Phone Number *
                                    </label>
                                    <div className="relative">
                                        <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="tel"
                                            name="phone"
                                            placeholder="Enter your phone number"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            required
                                            className="input-field pl-12"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                <FiCreditCard className="text-orange-500" /> Payment Method
                            </h3>
                            
                            <div className="space-y-3">
                                <label className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-colors ${formData.payment_method === 'cash' ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}>
                                    <input
                                        type="radio"
                                        name="payment_method"
                                        value="cash"
                                        checked={formData.payment_method === 'cash'}
                                        onChange={handleChange}
                                        className="w-5 h-5 text-orange-500"
                                    />
                                    <span className="font-medium">💵 Cash on Delivery</span>
                                </label>

                                <label className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-colors ${formData.payment_method === 'card' ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}>
                                    <input
                                        type="radio"
                                        name="payment_method"
                                        value="card"
                                        checked={formData.payment_method === 'card'}
                                        onChange={handleChange}
                                        className="w-5 h-5 text-orange-500"
                                    />
                                    <span className="font-medium">💳 Credit/Debit Card / UPI</span>
                                </label>
                            </div>

                            {formData.payment_method === 'card' && (
                                <div className="mt-4 p-4 bg-blue-50 rounded-lg flex items-start gap-3">
                                    <FiAlertCircle className="text-blue-500 mt-0.5" />
                                    <p className="text-sm text-blue-700">
                                        <strong>Payment Gateway Placeholder:</strong> In production, this would integrate 
                                        with a payment provider like Razorpay or Paytm.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Special Instructions */}
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Special Instructions</h3>
                            <textarea
                                name="special_instructions"
                                placeholder="Any special requests? (e.g., no onions, extra spicy, etc.)"
                                value={formData.special_instructions}
                                onChange={handleChange}
                                rows="2"
                                className="input-field"
                            />
                        </div>

                        <button 
                            type="submit" 
                            className="btn btn-primary w-full py-4 text-lg"
                            disabled={loading}
                        >
                            {loading ? 'Placing Order...' : `Place Order - ₹${grandTotal}`}
                        </button>
                    </form>

                    {/* Order Summary */}
                    <div className="lg:w-96">
                        <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
                            <h3 className="text-xl font-bold text-gray-800 mb-6">Order Summary</h3>
                            
                            <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                                {cart.items.map(item => (
                                    <div key={item.id} className="flex items-center gap-3">
                                        <img 
                                            src={item.image_url} 
                                            alt={item.name}
                                            className="w-16 h-16 object-cover rounded-lg"
                                        />
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-800">{item.name}</p>
                                            <p className="text-sm text-gray-500">x{item.quantity}</p>
                                        </div>
                                        <span className="font-semibold text-gray-800">
                                            ₹{(item.price * item.quantity).toFixed(0)}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t pt-4 space-y-3">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal</span>
                                    <span>₹{cart.total.toFixed(0)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Delivery Fee</span>
                                    <span className={deliveryFee === 0 ? 'text-green-500' : ''}>
                                        {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                                    </span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>GST (5%)</span>
                                    <span>₹{tax}</span>
                                </div>
                                <div className="border-t pt-3">
                                    <div className="flex justify-between text-xl font-bold text-gray-800">
                                        <span>Total</span>
                                        <span>₹{grandTotal}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
