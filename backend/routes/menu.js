const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all categories
router.get('/categories', async (req, res) => {
    try {
        const [categories] = await pool.query(
            'SELECT * FROM categories WHERE is_active = TRUE ORDER BY name'
        );
        res.json(categories);
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ message: 'Server error fetching categories.' });
    }
});

// Get all menu items
router.get('/', async (req, res) => {
    try {
        const { category, vegetarian, search } = req.query;
        
        let query = `
            SELECT m.*, c.name as category_name 
            FROM menu_items m 
            LEFT JOIN categories c ON m.category_id = c.id 
            WHERE m.is_available = TRUE
        `;
        const params = [];

        if (category) {
            query += ' AND m.category_id = ?';
            params.push(category);
        }
        if (vegetarian === 'true') {
            query += ' AND m.is_vegetarian = TRUE';
        }
        if (search) {
            query += ' AND (m.name LIKE ? OR m.description LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        query += ' ORDER BY c.name, m.name';

        const [items] = await pool.query(query, params);
        res.json(items);
    } catch (error) {
        console.error('Get menu error:', error);
        res.status(500).json({ message: 'Server error fetching menu.' });
    }
});

// Get single menu item
router.get('/:id', async (req, res) => {
    try {
        const [items] = await pool.query(
            `SELECT m.*, c.name as category_name 
             FROM menu_items m 
             LEFT JOIN categories c ON m.category_id = c.id 
             WHERE m.id = ?`,
            [req.params.id]
        );

        if (items.length === 0) {
            return res.status(404).json({ message: 'Menu item not found.' });
        }

        res.json(items[0]);
    } catch (error) {
        console.error('Get menu item error:', error);
        res.status(500).json({ message: 'Server error fetching menu item.' });
    }
});

// Admin: Add new menu item
router.post('/', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { name, description, price, image_url, category_id, is_vegetarian, preparation_time } = req.body;

        if (!name || !price) {
            return res.status(400).json({ message: 'Name and price are required.' });
        }

        const [result] = await pool.query(
            `INSERT INTO menu_items (name, description, price, image_url, category_id, is_vegetarian, preparation_time) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [name, description, price, image_url, category_id, is_vegetarian || false, preparation_time || 15]
        );

        res.status(201).json({ message: 'Menu item added successfully!', id: result.insertId });
    } catch (error) {
        console.error('Add menu item error:', error);
        res.status(500).json({ message: 'Server error adding menu item.' });
    }
});

// Admin: Update menu item
router.put('/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { name, description, price, image_url, category_id, is_vegetarian, is_available, preparation_time } = req.body;

        await pool.query(
            `UPDATE menu_items SET name = ?, description = ?, price = ?, image_url = ?, 
             category_id = ?, is_vegetarian = ?, is_available = ?, preparation_time = ? 
             WHERE id = ?`,
            [name, description, price, image_url, category_id, is_vegetarian, is_available, preparation_time, req.params.id]
        );

        res.json({ message: 'Menu item updated successfully!' });
    } catch (error) {
        console.error('Update menu item error:', error);
        res.status(500).json({ message: 'Server error updating menu item.' });
    }
});

// Admin: Delete menu item
router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        await pool.query('DELETE FROM menu_items WHERE id = ?', [req.params.id]);
        res.json({ message: 'Menu item deleted successfully!' });
    } catch (error) {
        console.error('Delete menu item error:', error);
        res.status(500).json({ message: 'Server error deleting menu item.' });
    }
});

// Admin: Get all items including unavailable
router.get('/admin/all', authenticateToken, isAdmin, async (req, res) => {
    try {
        const [items] = await pool.query(
            `SELECT m.*, c.name as category_name 
             FROM menu_items m 
             LEFT JOIN categories c ON m.category_id = c.id 
             ORDER BY c.name, m.name`
        );
        res.json(items);
    } catch (error) {
        console.error('Get all menu error:', error);
        res.status(500).json({ message: 'Server error fetching menu.' });
    }
});

// Admin: Add category
router.post('/categories', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { name, description, image_url } = req.body;
        if (!name) {
            return res.status(400).json({ message: 'Category name is required.' });
        }

        const [result] = await pool.query(
            'INSERT INTO categories (name, description, image_url) VALUES (?, ?, ?)',
            [name, description, image_url]
        );

        res.status(201).json({ message: 'Category added successfully!', id: result.insertId });
    } catch (error) {
        console.error('Add category error:', error);
        res.status(500).json({ message: 'Server error adding category.' });
    }
});

module.exports = router;
