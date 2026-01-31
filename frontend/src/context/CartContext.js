import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState({ items: [], total: 0, itemCount: 0 });
    const [loading, setLoading] = useState(false);
    const { isAuthenticated } = useAuth();

    const fetchCart = useCallback(async () => {
        if (!isAuthenticated()) return;
        
        try {
            setLoading(true);
            const response = await cartAPI.getCart();
            setCart(response.data);
        } catch (error) {
            console.error('Error fetching cart:', error);
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    const addToCart = async (menuItemId, quantity = 1, specialInstructions = '') => {
        if (!isAuthenticated()) {
            toast.error('Please login to add items to cart');
            return false;
        }

        try {
            await cartAPI.addToCart({
                menu_item_id: menuItemId,
                quantity,
                special_instructions: specialInstructions
            });
            await fetchCart();
            toast.success('Item added to cart!');
            return true;
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add item to cart');
            return false;
        }
    };

    const updateQuantity = async (cartItemId, quantity) => {
        try {
            await cartAPI.updateQuantity(cartItemId, quantity);
            await fetchCart();
        } catch (error) {
            toast.error('Failed to update cart');
        }
    };

    const removeFromCart = async (cartItemId) => {
        try {
            await cartAPI.removeFromCart(cartItemId);
            await fetchCart();
            toast.success('Item removed from cart');
        } catch (error) {
            toast.error('Failed to remove item');
        }
    };

    const clearCart = async () => {
        try {
            await cartAPI.clearCart();
            setCart({ items: [], total: 0, itemCount: 0 });
            toast.success('Cart cleared');
        } catch (error) {
            toast.error('Failed to clear cart');
        }
    };

    return (
        <CartContext.Provider value={{
            cart,
            loading,
            addToCart,
            updateQuantity,
            removeFromCart,
            clearCart,
            fetchCart
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
