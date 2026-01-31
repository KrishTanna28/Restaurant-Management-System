import React from 'react';
import { FiShoppingCart } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const MenuCard = ({ item }) => {
    const { addToCart } = useCart();
    const { isAuthenticated } = useAuth();

    const handleAddToCart = () => {
        addToCart(item.id);
    };

    return (
        <div className="card group">
            <div className="relative overflow-hidden">
                <img 
                    src={item.image_url} 
                    alt={item.name} 
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                />
                {item.is_vegetarian && (
                    <span className="absolute top-3 left-3 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                        🥬 Veg
                    </span>
                )}
            </div>
            
            <div className="p-5">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{item.name}</h3>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2">{item.description}</p>
                
                <div className="flex items-center gap-3 text-sm text-gray-500 mb-4">
                    <span className="flex items-center gap-1">⏱️ {item.preparation_time} min</span>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs">{item.category_name}</span>
                </div>
                
                <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-orange-500">₹{item.price}</span>
                    <button 
                        className="btn btn-primary text-sm py-2 px-4"
                        onClick={handleAddToCart}
                        disabled={!isAuthenticated()}
                        title={!isAuthenticated() ? 'Please login to add items' : 'Add to cart'}
                    >
                        <FiShoppingCart /> Add
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MenuCard;
