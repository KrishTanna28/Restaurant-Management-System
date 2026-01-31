import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiClock, FiTruck, FiStar } from 'react-icons/fi';

const Home = () => {
    const features = [
        { icon: <FiClock className="w-8 h-8" />, title: 'Fast Delivery', description: 'Get your food delivered within 30 minutes' },
        { icon: <FiStar className="w-8 h-8" />, title: 'Quality Food', description: 'Fresh ingredients and authentic recipes' },
        { icon: <FiTruck className="w-8 h-8" />, title: 'Free Delivery', description: 'Free delivery on orders above ₹500' }
    ];

    const popularDishes = [
        { name: 'Butter Chicken', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400', price: 349 },
        { name: 'Paneer Tikka', image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400', price: 199 },
        { name: 'Biryani', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400', price: 299 },
        { name: 'Margherita Pizza', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400', price: 299 }
    ];

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="bg-gradient-to-br from-orange-50 to-orange-100 py-16 lg:py-24">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex flex-col lg:flex-row items-center gap-12">
                        <div className="flex-1 text-center lg:text-left">
                            <h1 className="text-4xl lg:text-6xl font-bold text-gray-800 leading-tight mb-6">
                                Delicious Food,
                                <span className="text-orange-500"> Delivered</span> to You
                            </h1>
                            <p className="text-lg text-gray-600 mb-8 max-w-xl">
                                Experience the finest cuisine from our kitchen to your doorstep. 
                                Fresh ingredients, authentic recipes, and fast delivery.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                                <Link to="/menu" className="btn btn-primary text-lg px-8 py-4">
                                    Order Now <FiArrowRight />
                                </Link>
                                <Link to="/menu" className="btn btn-outline text-lg px-8 py-4">
                                    View Menu
                                </Link>
                            </div>
                        </div>
                        <div className="flex-1">
                            <img 
                                src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600" 
                                alt="Delicious Food"
                                className="rounded-2xl shadow-2xl w-full max-w-lg mx-auto"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid md:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <div key={index} className="text-center p-8 rounded-2xl bg-gray-50 hover:bg-orange-50 transition-colors">
                                <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 text-orange-500 rounded-full mb-4">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-semibold text-gray-800 mb-2">{feature.title}</h3>
                                <p className="text-gray-600">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Popular Dishes Section */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-800 mb-4">Popular Dishes</h2>
                        <p className="text-gray-600">Our most loved dishes by customers</p>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {popularDishes.map((dish, index) => (
                            <div key={index} className="card group cursor-pointer">
                                <div className="overflow-hidden">
                                    <img 
                                        src={dish.image} 
                                        alt={dish.name}
                                        className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                </div>
                                <div className="p-4">
                                    <h4 className="font-semibold text-gray-800">{dish.name}</h4>
                                    <span className="text-orange-500 font-bold text-lg">₹{dish.price}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="text-center mt-10">
                        <Link to="/menu" className="btn btn-primary">
                            View All Menu <FiArrowRight />
                        </Link>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 bg-gradient-to-r from-orange-500 to-orange-600">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <h2 className="text-3xl font-bold text-white mb-4">Ready to order your favorite food?</h2>
                    <p className="text-orange-100 mb-8">Sign up now and get 10% off on your first order!</p>
                    <Link to="/register" className="btn bg-white text-orange-500 hover:bg-gray-100 text-lg px-8 py-4">
                        Get Started <FiArrowRight />
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-gray-400 py-12">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid md:grid-cols-4 gap-8">
                        <div>
                            <h3 className="text-white text-xl font-bold mb-4">🍽️ FoodieHub</h3>
                            <p className="text-sm">Delivering happiness to your doorstep with the finest cuisine.</p>
                        </div>
                        <div>
                            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
                            <ul className="space-y-2 text-sm">
                                <li><Link to="/menu" className="hover:text-orange-500 transition-colors">Menu</Link></li>
                                <li><Link to="/orders" className="hover:text-orange-500 transition-colors">Track Order</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-white font-semibold mb-4">Contact</h4>
                            <ul className="space-y-2 text-sm">
                                <li>📞 +91 99999 99999</li>
                                <li>📧 hello@foodiehub.com</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-white font-semibold mb-4">Hours</h4>
                            <ul className="space-y-2 text-sm">
                                <li>Mon-Fri: 10AM - 10PM</li>
                                <li>Sat-Sun: 9AM - 11PM</li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
                        <p>&copy; 2026 FoodieHub. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;
