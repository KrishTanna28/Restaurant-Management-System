const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get user's cart
router.get('/', authenticateToken, async (req, res) => {
    try {
        const [items] = await pool.query(
            `SELECT c.id, c.menu_item_id, c.quantity, c.special_instructions,
                    m.name, m.description, m.price, m.image_url, m.is_vegetarian
             FROM cart c
             JOIN menu_items m ON c.menu_item_id = m.id
             WHERE c.user_id = ?`,
            [req.user.id]
        );

        const total = items.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
        const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

        res.json({ items, total: parseFloat(total.toFixed(2)), itemCount });
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ message: 'Server error fetching cart.' });
    }
});

// Add item to cart
router.post('/add', authenticateToken, async (req, res) => {
    try {
        const { menu_item_id, quantity = 1, special_instructions } = req.body;

        if (!menu_item_id) {
            return res.status(400).json({ message: 'Menu item ID is required.' });
        }

        // Check if item exists and is available
        const [menuItem] = await pool.query(
            'SELECT id FROM menu_items WHERE id = ? AND is_available = TRUE',
            [menu_item_id]
        );

        if (menuItem.length === 0) {
            return res.status(404).json({ message: 'Menu item not found or unavailable.' });
        }

        // Check if item already in cart
        const [existing] = await pool.query(
            'SELECT id, quantity FROM cart WHERE user_id = ? AND menu_item_id = ?',
            [req.user.id, menu_item_id]
        );

        if (existing.length > 0) {
            // Update quantity
            await pool.query(
                'UPDATE cart SET quantity = quantity + ?, special_instructions = COALESCE(?, special_instructions) WHERE id = ?',
                [quantity, special_instructions, existing[0].id]
            );
        } else {
            // Insert new item
            await pool.query(
                'INSERT INTO cart (user_id, menu_item_id, quantity, special_instructions) VALUES (?, ?, ?, ?)',
                [req.user.id, menu_item_id, quantity, special_instructions]
            );
        }

        res.json({ message: 'Item added to cart!' });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ message: 'Server error adding to cart.' });
    }
});

// Update cart item quantity
router.put('/update/:id', authenticateToken, async (req, res) => {
    try {
        const { quantity } = req.body;

        if (quantity < 1) {
            // Remove item if quantity is 0
            await pool.query(
                'DELETE FROM cart WHERE id = ? AND user_id = ?',
                [req.params.id, req.user.id]
            );
        } else {
            await pool.query(
                'UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?',
                [quantity, req.params.id, req.user.id]
            );
        }

        res.json({ message: 'Cart updated!' });
    } catch (error) {
        console.error('Update cart error:', error);
        res.status(500).json({ message: 'Server error updating cart.' });
    }
});

// Remove item from cart
router.delete('/remove/:id', authenticateToken, async (req, res) => {
    try {
        await pool.query(
            'DELETE FROM cart WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );
        res.json({ message: 'Item removed from cart.' });
    } catch (error) {
        console.error('Remove from cart error:', error);
        res.status(500).json({ message: 'Server error removing from cart.' });
    }
});

// Clear entire cart
router.delete('/clear', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM cart WHERE user_id = ?', [req.user.id]);
        res.json({ message: 'Cart cleared!' });
    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({ message: 'Server error clearing cart.' });
    }
});

module.exports = router;
