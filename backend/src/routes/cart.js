const express = require('express');
const { query, isDbConnected, memoryStore } = require('../config/db');
const { optionalAuth } = require('../middleware/auth');
const { logEvent } = require('../utils/logger');

const router = express.Router();

router.get('/cart', optionalAuth, async (req, res, next) => {
    try {
        const userId = req.user?.id || 'guest';
        if (isDbConnected() && req.user?.id) {
            const result = await query('SELECT product_id, quantity FROM Carts WHERE user_id = $1', [userId]);
            return res.json({ items: result.rows });
        }
        return res.json({ items: memoryStore.carts[userId] || {} });
    } catch (err) {
        err.module = 'cart';
        return next(err);
    }
});

router.post('/cart', optionalAuth, async (req, res, next) => {
    try {
        const { productId, quantity = 1 } = req.body;
        if (!productId) {
            return res.status(400).json({ error: 'productId is required', requestId: req.requestId });
        }
        const userId = req.user?.id || 'guest';

        if (isDbConnected() && req.user?.id) {
            await query(
                `INSERT INTO Carts (user_id, product_id, quantity)
                 VALUES ($1, $2, $3)
                 ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = Carts.quantity + $3, updated_at = NOW()`,
                [userId, productId, quantity]
            );
        } else {
            const userCart = memoryStore.carts[userId] || {};
            userCart[productId] = (userCart[productId] || 0) + Number(quantity);
            memoryStore.carts[userId] = userCart;
        }

        await logEvent({ module: 'cart', severity: 'INFO', message: `Added ${productId} (qty ${quantity}) to cart`, requestId: req.requestId });
        return res.status(201).json({ cart: memoryStore.carts[userId] || {} });
    } catch (err) {
        err.module = 'cart';
        return next(err);
    }
});

router.put('/cart', optionalAuth, async (req, res, next) => {
    try {
        const { productId, quantity } = req.body;
        if (!productId || quantity === undefined) {
            return res.status(400).json({ error: 'productId and quantity are required', requestId: req.requestId });
        }
        const userId = req.user?.id || 'guest';

        if (isDbConnected() && req.user?.id) {
            if (quantity <= 0) {
                await query('DELETE FROM Carts WHERE user_id = $1 AND product_id = $2', [userId, productId]);
            } else {
                await query('UPDATE Carts SET quantity = $1, updated_at = NOW() WHERE user_id = $2 AND product_id = $3', [quantity, userId, productId]);
            }
        } else {
            const userCart = memoryStore.carts[userId] || {};
            if (quantity <= 0) delete userCart[productId];
            else userCart[productId] = Number(quantity);
            memoryStore.carts[userId] = userCart;
        }

        return res.json({ cart: memoryStore.carts[userId] || {} });
    } catch (err) {
        err.module = 'cart';
        return next(err);
    }
});

router.delete('/cart', optionalAuth, async (req, res, next) => {
    try {
        const productId = req.body?.productId || req.query?.productId;
        const userId = req.user?.id || 'guest';

        if (isDbConnected() && req.user?.id) {
            if (productId) {
                await query('DELETE FROM Carts WHERE user_id = $1 AND product_id = $2', [userId, productId]);
            } else {
                await query('DELETE FROM Carts WHERE user_id = $1', [userId]);
            }
        } else {
            if (productId && memoryStore.carts[userId]) {
                delete memoryStore.carts[userId][productId];
            } else {
                memoryStore.carts[userId] = {};
            }
        }

        return res.json({ cart: memoryStore.carts[userId] || {} });
    } catch (err) {
        err.module = 'cart';
        return next(err);
    }
});

module.exports = router;
