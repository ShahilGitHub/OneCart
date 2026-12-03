const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const { query, isDbConnected, memoryStore, createId } = require('../config/db');
const { optionalAuth } = require('../middleware/auth');
const { logEvent, emitMetric } = require('../utils/logger');

const router = express.Router();

const razorpayKeyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_YourTestKeyId';
const razorpaySecret = process.env.RAZORPAY_KEY_SECRET || 'YourRazorpayTestSecret';
const hasLiveTestKeys = !razorpayKeyId.includes('YourTestKeyId');

const razorpay = hasLiveTestKeys
    ? new Razorpay({ key_id: razorpayKeyId, key_secret: razorpaySecret })
    : null;

router.post('/payments/create-order', optionalAuth, async (req, res, next) => {
    try {
        if (memoryStore.faults.paymentTimeout) {
            await emitMetric('PaymentFailureCount', 1);
            await logEvent({
                module: 'payments',
                severity: 'ERROR',
                message: 'Razorpay create-order gateway timeout (504 simulated failure)',
                requestId: req.requestId,
            });
            return res.status(504).json({ error: 'Razorpay payment gateway timed out', requestId: req.requestId });
        }

        const { orderId, amount, currency = 'INR' } = req.body;
        if (!orderId || !amount) {
            return res.status(400).json({ error: 'orderId and amount are required', requestId: req.requestId });
        }

        let rpOrder;
        if (razorpay) {
            rpOrder = await razorpay.orders.create({
                amount: Math.round(Number(amount) * 100),
                currency,
                receipt: String(orderId).slice(0, 40),
            });
        } else {
            rpOrder = {
                id: `order_test_${Date.now()}`,
                amount: Math.round(Number(amount) * 100),
                currency,
                status: 'created',
                testMode: true,
            };
        }

        if (isDbConnected()) {
            await query(
                'INSERT INTO Payments (order_id, user_id, razorpay_order_id, amount, currency, status) VALUES ($1, $2, $3, $4, $5, $6)',
                [orderId, req.user?.id || null, rpOrder.id, amount, currency, 'CREATED']
            );
        } else {
            memoryStore.payments.unshift({
                id: createId('pay'),
                order_id: orderId,
                user_id: req.user?.id || null,
                gateway: 'RAZORPAY',
                razorpay_order_id: rpOrder.id,
                amount: Number(amount),
                currency,
                status: 'CREATED',
                created_at: new Date().toISOString(),
            });
        }

        await logEvent({ module: 'payments', severity: 'INFO', message: `Razorpay order created: ${rpOrder.id}`, requestId: req.requestId });
        return res.status(201).json({ razorpayOrder: rpOrder, keyId: razorpayKeyId });
    } catch (err) {
        await emitMetric('PaymentFailureCount', 1);
        err.module = 'payments';
        return next(err);
    }
});

router.post('/payments/verify', optionalAuth, async (req, res, next) => {
    try {
        if (memoryStore.faults.paymentVerificationFailure) {
            await emitMetric('PaymentFailureCount', 1);
            await logEvent({
                module: 'payments',
                severity: 'ERROR',
                message: 'Razorpay payment signature verification failed (simulated failure)',
                requestId: req.requestId,
            });
            return res.status(400).json({ error: 'Payment verification failed (simulated)', requestId: req.requestId });
        }

        const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        if (!orderId || !razorpay_order_id || !razorpay_payment_id) {
            await emitMetric('PaymentFailureCount', 1);
            return res.status(400).json({ error: 'Missing Razorpay verification fields', requestId: req.requestId });
        }

        const expectedSig = crypto
            .createHmac('sha256', razorpaySecret)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex');

        const isTestDemoSignature = !hasLiveTestKeys && razorpay_signature === 'demo_test_signature';
        const signatureValid = isTestDemoSignature || expectedSig === razorpay_signature;

        if (!signatureValid) {
            await emitMetric('PaymentFailureCount', 1);
            await logEvent({ module: 'payments', severity: 'ERROR', message: `Invalid Razorpay signature for order ${orderId}`, requestId: req.requestId });
            return res.status(400).json({ error: 'Payment signature verification failed', requestId: req.requestId });
        }

        if (isDbConnected()) {
            await query(
                'UPDATE Payments SET razorpay_payment_id = $1, razorpay_signature = $2, status = $3, updated_at = NOW() WHERE razorpay_order_id = $4',
                [razorpay_payment_id, razorpay_signature, 'VERIFIED', razorpay_order_id]
            );
            await query('UPDATE Orders SET status = $1, razorpay_order_id = $2, updated_at = NOW() WHERE id = $3', ['PAID', razorpay_order_id, orderId]);
        } else {
            const pay = memoryStore.payments.find((p) => p.razorpay_order_id === razorpay_order_id);
            if (pay) {
                pay.razorpay_payment_id = razorpay_payment_id;
                pay.status = 'VERIFIED';
            }
            const ord = memoryStore.orders.find((o) => o.id === orderId);
            if (ord) {
                ord.status = 'PAID';
                ord.razorpay_order_id = razorpay_order_id;
            }
        }

        await logEvent({ module: 'payments', severity: 'INFO', message: `Payment verified (${razorpay_payment_id}) for order ${orderId}`, requestId: req.requestId });
        return res.json({ verified: true, orderId, paymentId: razorpay_payment_id, status: 'PAID' });
    } catch (err) {
        await emitMetric('PaymentFailureCount', 1);
        err.module = 'payments';
        return next(err);
    }
});

router.get('/payments', async (_req, res, next) => {
    try {
        if (isDbConnected()) {
            const result = await query('SELECT * FROM Payments ORDER BY created_at DESC');
            return res.json({ payments: result.rows });
        }
        return res.json({ payments: memoryStore.payments });
    } catch (err) {
        err.module = 'payments';
        return next(err);
    }
});

module.exports = router;

