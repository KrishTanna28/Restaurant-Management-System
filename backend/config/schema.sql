-- Restaurant Management System Database Schema
-- Run this SQL on your MySQL server to create the required tables

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    role ENUM('customer', 'admin') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Menu Items table
CREATE TABLE IF NOT EXISTS menu_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(500),
    category_id INT,
    is_vegetarian BOOLEAN DEFAULT FALSE,
    is_available BOOLEAN DEFAULT TRUE,
    preparation_time INT DEFAULT 15,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Cart table
CREATE TABLE IF NOT EXISTS cart (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    menu_item_id INT NOT NULL,
    quantity INT DEFAULT 1,
    special_instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE,
    UNIQUE KEY unique_cart_item (user_id, menu_item_id)
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'accepted', 'preparing', 'ready', 'delivered', 'cancelled') DEFAULT 'pending',
    delivery_address TEXT NOT NULL,
    phone VARCHAR(20) NOT NULL,
    payment_method ENUM('cash', 'card') DEFAULT 'cash',
    payment_status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
    special_instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Order Items table
CREATE TABLE IF NOT EXISTS order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    menu_item_id INT,
    name VARCHAR(200) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL,
    special_instructions TEXT,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL
);

-- Insert default admin user (password: admin123)
INSERT IGNORE INTO users (name, email, password, role) VALUES 
('Admin', 'admin@restaurant.com', '$2a$10$rDkPvvAFV8kqwL7Uh0bLAOQZbZKhL1v0JXQZ6Y5e4z4HqR.TqMhOe', 'admin');

-- Insert categories
INSERT IGNORE INTO categories (id, name, description, image_url) VALUES 
(1, 'Appetizers', 'Start your meal with our delicious appetizers', 'https://images.unsplash.com/photo-1541014741259-de529411b96a?w=400'),
(2, 'Main Course', 'Hearty and satisfying main dishes', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'),
(3, 'Desserts', 'Sweet treats to end your meal', 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400'),
(4, 'Beverages', 'Refreshing drinks and beverages', 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400'),
(5, 'Pizza', 'Authentic Italian pizzas', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400'),
(6, 'Burgers', 'Juicy and flavorful burgers', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400');

-- Insert menu items with Indian Rupee prices
INSERT IGNORE INTO menu_items (id, name, description, price, image_url, category_id, is_vegetarian, preparation_time) VALUES 
(1, 'Spring Rolls', 'Crispy vegetable spring rolls served with sweet chili sauce', 149, 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400', 1, TRUE, 10),
(2, 'Chicken Wings', 'Spicy buffalo chicken wings with ranch dip', 249, 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=400', 1, FALSE, 15),
(3, 'Garlic Bread', 'Toasted bread with garlic butter and herbs', 99, 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=400', 1, TRUE, 8),
(4, 'Paneer Tikka', 'Marinated cottage cheese grilled to perfection', 199, 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400', 1, TRUE, 15),
(5, 'Grilled Salmon', 'Fresh Atlantic salmon with lemon butter sauce', 549, 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400', 2, FALSE, 25),
(6, 'Butter Chicken', 'Creamy tomato-based curry with tender chicken', 349, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400', 2, FALSE, 20),
(7, 'Paneer Butter Masala', 'Rich and creamy paneer curry', 299, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400', 2, TRUE, 20),
(8, 'Biryani', 'Fragrant basmati rice with aromatic spices', 299, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400', 2, FALSE, 25),
(9, 'Dal Makhani', 'Slow-cooked black lentils in creamy gravy', 249, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400', 2, TRUE, 20),
(10, 'Gulab Jamun', 'Deep-fried milk dumplings in sugar syrup', 99, 'https://images.unsplash.com/photo-1666190050267-a14caf628ac9?w=400', 3, TRUE, 5),
(11, 'Chocolate Brownie', 'Rich chocolate brownie with ice cream', 149, 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=400', 3, TRUE, 5),
(12, 'Rasmalai', 'Soft cottage cheese patties in sweet milk', 129, 'https://images.unsplash.com/photo-1601303516133-58c3734c8b67?w=400', 3, TRUE, 5),
(13, 'Mango Lassi', 'Refreshing yogurt drink with mango', 79, 'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?w=400', 4, TRUE, 5),
(14, 'Masala Chai', 'Traditional Indian spiced tea', 49, 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400', 4, TRUE, 5),
(15, 'Fresh Lime Soda', 'Refreshing lime drink - sweet or salted', 59, 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400', 4, TRUE, 5),
(16, 'Margherita Pizza', 'Classic tomato, mozzarella, and basil', 299, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400', 5, TRUE, 20),
(17, 'Pepperoni Pizza', 'Loaded with pepperoni and cheese', 399, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400', 5, FALSE, 20),
(18, 'Veggie Supreme Pizza', 'Loaded with fresh vegetables', 349, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', 5, TRUE, 20),
(19, 'Classic Burger', 'Juicy beef patty with fresh veggies', 199, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', 6, FALSE, 15),
(20, 'Veggie Burger', 'Crispy vegetable patty with special sauce', 179, 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400', 6, TRUE, 15),
(21, 'Chicken Burger', 'Grilled chicken with lettuce and mayo', 229, 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400', 6, FALSE, 15);
