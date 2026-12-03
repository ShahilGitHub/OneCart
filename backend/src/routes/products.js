const express = require('express');
const { query, isDbConnected, memoryStore } = require('../config/db');
const { logEvent, emitMetric } = require('../utils/logger');

const router = express.Router();

router.get('/products', async (req, res, next) => {
    try {
        let products;
        if (isDbConnected()) {
            const result = await query('SELECT * FROM Products ORDER BY created_at DESC');
            products = result.rows;
        } else {
            products = memoryStore.products;
        }

        if (memoryStore.faults.missingProductImage) {
            await logEvent({
                module: 'products-s3',
                severity: 'WARN',
                message: 'Missing Product Image detected on S3 media bucket (simulated failure)',
                requestId: req.requestId,
            });
            await emitMetric('ApiErrorCount', 1);
            products = products.map((p) => ({ ...p, image_url: '/assets/missing-image-404.png' }));
        }

        return res.json({ products });
    } catch (err) {
        err.module = 'products';
        return next(err);
    }
});

router.get('/products/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        let product;
        if (isDbConnected()) {
            const result = await query('SELECT * FROM Products WHERE id = $1', [id]);
            product = result.rows[0];
        } else {
            product = memoryStore.products.find((p) => p.id === id);
        }

        if (!product) {
            return res.status(404).json({ error: 'Product not found', requestId: req.requestId });
        }

        if (memoryStore.faults.missingProductImage) {
            await logEvent({
                module: 'products-s3',
                severity: 'WARN',
                message: `Missing Product Image for ${id} (simulated failure)`,
                requestId: req.requestId,
            });
            product = { ...product, image_url: '/assets/missing-image-404.png' };
        }

        return res.json({ product });
    } catch (err) {
        err.module = 'products';
        return next(err);
    }
});

module.exports = router;

