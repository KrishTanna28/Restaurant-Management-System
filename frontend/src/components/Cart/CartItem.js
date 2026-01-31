import React from 'react';
import { FiPlus, FiMinus, FiTrash2 } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';

const CartItem = ({ item }) => {
    const { updateQuantity, removeFromCart } = useCart();

    const handleIncrease = () => {
        updateQuantity(item.id, item.quantity + 1);
    };

    const handleDecrease = () => {
        if (item.quantity > 1) {
            updateQuantity(item.id, item.quantity - 1);
        }
    };

    return (
        <div className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm">
            <img 
                src={item.image_url} 
                alt={item.name} 
                className="w-24 h-24 object-cover rounded-lg"
            />
            
            <div className="flex-1">
                <h4 className="font-semibold text-gray-800">{item.name}</h4>
                {item.is_vegetarian && (
                    <span className="inline-block mt-1 text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded">
                        Veg
                    </span>
                )}
                <p className="text-orange-500 font-semibold mt-1">₹{item.price}</p>
            </div>

            <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-2 py-1">
                <button 
                    onClick={handleDecrease}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                >
                    <FiMinus size={16} />
                </button>
                <span className="w-8 text-center font-semibold">{item.quantity}</span>
                <button 
                    onClick={handleIncrease}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                >
                    <FiPlus size={16} />
                </button>
            </div>

            <div className="text-right min-w-[80px]">
                <p className="font-bold text-gray-800">₹{(item.price * item.quantity).toFixed(0)}</p>
            </div>

            <button 
                onClick={() => removeFromCart(item.id)}
                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            >
                <FiTrash2 size={20} />
            </button>
        </div>
    );
};

export default CartItem;
