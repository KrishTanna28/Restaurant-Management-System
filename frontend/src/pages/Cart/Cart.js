import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingBag, FiTrash2, FiArrowRight } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import CartItem from '../../components/Cart/CartItem';

const Cart = () => {
    const { cart, clearCart, loading } = useCart();
    const navigate = useNavigate();

    const deliveryFee = cart.total >= 500 ? 0 : 49;
    const tax = Math.round(cart.total * 0.05);
    const grandTotal = cart.total + deliveryFee + tax;

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
            </div>
        );
    }

    if (cart.items.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 py-16">
                <div className="max-w-2xl mx-auto px-4 text-center">
                    <FiShoppingBag className="mx-auto text-gray-300 mb-6" size={80} />
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
                    <p className="text-gray-500 mb-8">Looks like you haven't added anything to your cart yet</p>
                    <Link to="/menu" className="btn btn-primary">
                        Browse Menu <FiArrowRight />
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Your Cart</h1>
                    <button 
                        onClick={clearCart}
                        className="flex items-center gap-2 text-red-500 hover:text-red-600 font-medium"
                    >
                        <FiTrash2 /> Clear Cart
                    </button>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Cart Items */}
                    <div className="flex-1 space-y-4">
                        {cart.items.map(item => (
                            <CartItem key={item.id} item={item} />
                        ))}
                    </div>

                    {/* Order Summary */}
                    <div className="lg:w-96">
                        <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
                            <h3 className="text-xl font-bold text-gray-800 mb-6">Order Summary</h3>
                            
                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal ({cart.itemCount} items)</span>
                                    <span>₹{cart.total.toFixed(0)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Delivery Fee</span>
                                    <span className={deliveryFee === 0 ? 'text-green-500 font-medium' : ''}>
                                        {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                                    </span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>GST (5%)</span>
                                    <span>₹{tax}</span>
                                </div>
                                <div className="border-t pt-4">
                                    <div className="flex justify-between text-lg font-bold text-gray-800">
                                        <span>Total</span>
                                        <span>₹{grandTotal}</span>
                                    </div>
                                </div>
                            </div>

                            {cart.total < 500 && (
                                <p className="text-sm text-orange-600 bg-orange-50 p-3 rounded-lg mb-4">
                                    Add ₹{500 - cart.total} more for free delivery!
                                </p>
                            )}

                            <button 
                                onClick={() => navigate('/checkout')}
                                className="btn btn-primary w-full py-4"
                            >
                                Proceed to Checkout <FiArrowRight />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
