import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMenu, FiX, FiShoppingCart, FiUser, FiLogOut, FiSettings } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { user, isAuthenticated, logout } = useAuth();
    const { cart } = useCart();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
        setIsOpen(false);
    };

    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2">
                        <span className="text-2xl">🍽️</span>
                        <span className="text-xl font-bold text-orange-500">FoodieHub</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-8">
                        <Link to="/" className="text-gray-600 hover:text-orange-500 transition-colors font-medium">
                            Home
                        </Link>
                        <Link to="/menu" className="text-gray-600 hover:text-orange-500 transition-colors font-medium">
                            Menu
                        </Link>
                        
                        {isAuthenticated() ? (
                            <>
                                <Link to="/orders" className="text-gray-600 hover:text-orange-500 transition-colors font-medium">
                                    My Orders
                                </Link>
                                <Link to="/cart" className="relative text-gray-600 hover:text-orange-500 transition-colors">
                                    <FiShoppingCart size={22} />
                                    {cart.itemCount > 0 && (
                                        <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                                            {cart.itemCount}
                                        </span>
                                    )}
                                </Link>
                                
                                {user?.role === 'admin' && (
                                    <Link to="/admin" className="flex items-center gap-1 text-gray-600 hover:text-orange-500 transition-colors font-medium">
                                        <FiSettings size={18} /> Admin
                                    </Link>
                                )}
                                
                                <div className="flex items-center gap-3">
                                    <span className="text-gray-700 font-medium flex items-center gap-2">
                                        <FiUser /> {user?.name}
                                    </span>
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center gap-1 text-gray-600 hover:text-red-500 transition-colors"
                                    >
                                        <FiLogOut /> Logout
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center gap-4">
                                <Link to="/login" className="text-gray-600 hover:text-orange-500 transition-colors font-medium">
                                    Login
                                </Link>
                                <Link to="/register" className="btn btn-primary text-sm py-2 px-4">
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button className="md:hidden text-gray-600" onClick={() => setIsOpen(!isOpen)}>
                        {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
                    </button>
                </div>

                {/* Mobile Navigation */}
                {isOpen && (
                    <div className="md:hidden py-4 border-t border-gray-100">
                        <div className="flex flex-col gap-4">
                            <Link to="/" onClick={() => setIsOpen(false)} className="text-gray-600 hover:text-orange-500 font-medium">
                                Home
                            </Link>
                            <Link to="/menu" onClick={() => setIsOpen(false)} className="text-gray-600 hover:text-orange-500 font-medium">
                                Menu
                            </Link>
                            
                            {isAuthenticated() ? (
                                <>
                                    <Link to="/cart" onClick={() => setIsOpen(false)} className="text-gray-600 hover:text-orange-500 font-medium flex items-center gap-2">
                                        <FiShoppingCart /> Cart ({cart.itemCount})
                                    </Link>
                                    <Link to="/orders" onClick={() => setIsOpen(false)} className="text-gray-600 hover:text-orange-500 font-medium">
                                        My Orders
                                    </Link>
                                    {user?.role === 'admin' && (
                                        <Link to="/admin" onClick={() => setIsOpen(false)} className="text-gray-600 hover:text-orange-500 font-medium">
                                            Admin Dashboard
                                        </Link>
                                    )}
                                    <button onClick={handleLogout} className="text-left text-red-500 font-medium flex items-center gap-2">
                                        <FiLogOut /> Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" onClick={() => setIsOpen(false)} className="text-gray-600 hover:text-orange-500 font-medium">
                                        Login
                                    </Link>
                                    <Link to="/register" onClick={() => setIsOpen(false)} className="btn btn-primary text-center">
                                        Sign Up
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
