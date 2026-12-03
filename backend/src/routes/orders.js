const express = require('express');
const { query, isDbConnected, memoryStore, createId } = require('../config/db');
const { optionalAuth } = require('../middleware/auth');
const { logEvent, emitMetric } = require('../utils/logger');

const router = express.Router();

router.get('/orders', optionalAuth, async (req, res, next) => {
    try {
        let orders;
        if (isDbConnected()) {
            const result = req.user?.role === 'admin' || !req.user
                ? await query('SELECT * FROM Orders ORDER BY created_at DESC')
                : await query('SELECT * FROM Orders WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
            orders = result.rows;
        } else {
            orders = memoryStore.orders;
        }
        return res.json({ orders });
    } catch (err) {
        err.module = 'orders';
        return next(err);
    }
});

router.post('/orders', optionalAuth, async (req, res, next) => {
    try {
        if (memoryStore.faults.checkoutFailure) {
            await emitMetric('CheckoutFailureCount', 1);
            await logEvent({
                module: 'checkout',
                severity: 'ERROR',
                message: 'Checkout failed: Order processing service rejected transaction (simulated failure)',
                requestId: req.requestId,
            });
            return res.status(500).json({ error: 'Checkout failed due to order processing error', requestId: req.requestId });
        }

        const { items, totalAmount, currency = 'INR', shippingAddress, billingAddress, paymentMethod = 'RAZORPAY' } = req.body;
        if (!Array.isArray(items) || items.length === 0 || !totalAmount) {
            await emitMetric('CheckoutFailureCount', 1);
            return res.status(400).json({ error: 'Order items and totalAmount are required', requestId: req.requestId });
        }

        const userId = req.user?.id || '22222222-2222-2222-2222-222222222222';
        const status = paymentMethod === 'COD' ? 'PROCESSING' : 'PENDING_PAYMENT';
        const effectiveBilling = billingAddress || shippingAddress || {};
        let order;

        if (isDbConnected()) {
            const result = await query(
                `INSERT INTO Orders (user_id, total_amount, currency, status, payment_method, shipping_address, billing_address)
                 VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
                [userId, totalAmount, currency, status, paymentMethod, JSON.stringify(shippingAddress || {}), JSON.stringify(effectiveBilling)]
            );
            order = result.rows[0];
            for (const item of items) {
                await query(
                    'INSERT INTO OrderItems (order_id, product_id, product_name, quantity, unit_price) VALUES ($1, $2, $3, $4, $5)',
                    [order.id, item.id || null, item.name || 'Product', item.quantity || 1, item.price || 0]
                );
            }
        } else {
            order = {
                id: createId('ord'),
                user_id: userId,
                total_amount: Number(totalAmount),
                currency,
                status,
                payment_method: paymentMethod,
                shipping_address: shippingAddress || {},
                billing_address: effectiveBilling,
                items,
                created_at: new Date().toISOString(),
            };
            memoryStore.orders.unshift(order);
        }

        await logEvent({ module: 'orders', severity: 'INFO', message: `Order created: ${order.id} (${totalAmount} ${currency})`, requestId: req.requestId });
        return res.status(201).json({ order });
    } catch (err) {
        await emitMetric('CheckoutFailureCount', 1);
        err.module = 'orders';
        return next(err);
    }
});

module.exports = router;

