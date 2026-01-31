const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Create new order from cart (Checkout)
router.post('/checkout', authenticateToken, async (req, res) => {
    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();

        const { delivery_address, phone, payment_method = 'cash', special_instructions } = req.body;

        // Get cart items
        const [cartItems] = await connection.query(
            `SELECT c.*, m.name, m.price, m.image_url
             FROM cart c
             JOIN menu_items m ON c.menu_item_id = m.id
             WHERE c.user_id = ?`,
            [req.user.id]
        );

        if (cartItems.length === 0) {
            await connection.rollback();
            return res.status(400).json({ message: 'Cart is empty.' });
        }

        // Calculate total
        const totalAmount = cartItems.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);

        // Create order
        const [orderResult] = await connection.query(
            `INSERT INTO orders (user_id, total_amount, delivery_address, phone, payment_method, special_instructions)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [req.user.id, totalAmount, delivery_address, phone, payment_method, special_instructions]
        );

        const orderId = orderResult.insertId;

        // Create order items
        for (const item of cartItems) {
            await connection.query(
                `INSERT INTO order_items (order_id, menu_item_id, name, price, quantity, special_instructions)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [orderId, item.menu_item_id, item.name, item.price, item.quantity, item.special_instructions]
            );
        }

        // Clear cart
        await connection.query('DELETE FROM cart WHERE user_id = ?', [req.user.id]);

        await connection.commit();

        res.status(201).json({
            message: 'Order placed successfully!',
            order_id: orderId,
            total: totalAmount,
            payment: { success: true, message: 'Payment gateway placeholder', transaction_id: `TXN_${Date.now()}` }
        });
    } catch (error) {
        await connection.rollback();
        console.error('Checkout error:', error);
        res.status(500).json({ message: 'Server error during checkout.' });
    } finally {
        connection.release();
    }
});

// Get user's orders
router.get('/my-orders', authenticateToken, async (req, res) => {
    try {
        const [orders] = await pool.query(
            `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
            [req.user.id]
        );

        // Get items for each order
        for (const order of orders) {
            const [items] = await pool.query(
                `SELECT oi.*, m.image_url 
                 FROM order_items oi 
                 LEFT JOIN menu_items m ON oi.menu_item_id = m.id 
                 WHERE oi.order_id = ?`,
                [order.id]
            );
            order.items = items;
        }

        res.json(orders);
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ message: 'Server error fetching orders.' });
    }
});

// Get single order details
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const [orders] = await pool.query(
            `SELECT o.*, u.name as customer_name, u.email as customer_email
             FROM orders o
             JOIN users u ON o.user_id = u.id
             WHERE o.id = ?`,
            [req.params.id]
        );

        if (orders.length === 0) {
            return res.status(404).json({ message: 'Order not found.' });
        }

        const order = orders[0];

        // Check authorization
        if (order.user_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied.' });
        }

        // Get order items
        const [items] = await pool.query(
            `SELECT oi.*, m.image_url 
             FROM order_items oi 
             LEFT JOIN menu_items m ON oi.menu_item_id = m.id 
             WHERE oi.order_id = ?`,
            [order.id]
        );
        order.items = items;

        res.json(order);
    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({ message: 'Server error fetching order.' });
    }
});

// Admin: Get all orders
router.get('/admin/all', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { status } = req.query;
        
        let query = `
            SELECT o.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone
            FROM orders o
            JOIN users u ON o.user_id = u.id
        `;
        const params = [];

        if (status) {
            query += ' WHERE o.status = ?';
            params.push(status);
        }

        query += ' ORDER BY o.created_at DESC';

        const [orders] = await pool.query(query, params);

        // Get items for each order
        for (const order of orders) {
            const [items] = await pool.query(
                `SELECT oi.*, m.image_url 
                 FROM order_items oi 
                 LEFT JOIN menu_items m ON oi.menu_item_id = m.id 
                 WHERE oi.order_id = ?`,
                [order.id]
            );
            order.items = items;
        }

        res.json(orders);
    } catch (error) {
        console.error('Get all orders error:', error);
        res.status(500).json({ message: 'Server error fetching orders.' });
    }
});

// Admin: Update order status
router.put('/admin/status/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['pending', 'accepted', 'preparing', 'ready', 'delivered', 'cancelled'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status.' });
        }

        await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ message: `Order status updated to ${status}!` });
    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ message: 'Server error updating order status.' });
    }
});

// Admin: Get order statistics
router.get('/admin/stats', authenticateToken, isAdmin, async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const [[{ totalOrders }]] = await pool.query('SELECT COUNT(*) as totalOrders FROM orders');
        const [[{ pendingOrders }]] = await pool.query("SELECT COUNT(*) as pendingOrders FROM orders WHERE status = 'pending'");
        const [[{ todayOrders }]] = await pool.query('SELECT COUNT(*) as todayOrders FROM orders WHERE DATE(created_at) = CURDATE()');
        const [[{ totalRevenue }]] = await pool.query("SELECT COALESCE(SUM(total_amount), 0) as totalRevenue FROM orders WHERE status != 'cancelled'");
        const [[{ todayRevenue }]] = await pool.query("SELECT COALESCE(SUM(total_amount), 0) as todayRevenue FROM orders WHERE DATE(created_at) = CURDATE() AND status != 'cancelled'");

        res.json({
            totalOrders,
            pendingOrders,
            todayOrders,
            totalRevenue: parseFloat(totalRevenue),
            todayRevenue: parseFloat(todayRevenue)
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ message: 'Server error fetching statistics.' });
    }
});

module.exports = router;
