const express = require('express');
const { memoryStore } = require('../config/db');
const { logEvent, emitMetric } = require('../utils/logger');

const router = express.Router();

async function triggerFault({ faultKey, value, severity, moduleName, message, metricName, req }) {
    memoryStore.faults[faultKey] = value;
    await logEvent({ module: moduleName, severity, message, requestId: req.requestId });
    if (metricName) await emitMetric(metricName, 1);
    return { simulated: faultKey, value, message, activeFaults: memoryStore.faults };
}

router.post('/simulate/database-failure', async (req, res) => {
    res.json(await triggerFault({
        faultKey: 'databaseFailure',
        value: true,
        severity: 'CRITICAL',
        moduleName: 'rds-postgres',
        message: 'Database Connection Failure: ECONNREFUSED on Amazon RDS PostgreSQL port 5432',
        metricName: 'ApiErrorCount',
        req,
    }));
});

router.post('/simulate/payment-timeout', async (req, res) => {
    res.json(await triggerFault({
        faultKey: 'paymentTimeout',
        value: true,
        severity: 'ERROR',
        moduleName: 'payments',
        message: 'Payment Timeout: Razorpay upstream gateway timed out (504)',
        metricName: 'PaymentFailureCount',
        req,
    }));
});

router.post('/simulate/payment-verification-failure', async (req, res) => {
    res.json(await triggerFault({
        faultKey: 'paymentVerificationFailure',
        value: true,
        severity: 'ERROR',
        moduleName: 'payments',
        message: 'Payment Verification Failure: Razorpay HMAC signature mismatch',
        metricName: 'PaymentFailureCount',
        req,
    }));
});

router.post('/simulate/checkout-failure', async (req, res) => {
    res.json(await triggerFault({
        faultKey: 'checkoutFailure',
        value: true,
        severity: 'ERROR',
        moduleName: 'checkout',
        message: 'Checkout Failure: Order creation pipeline failed',
        metricName: 'CheckoutFailureCount',
        req,
    }));
});

router.post('/simulate/high-cpu', async (req, res) => {
    res.json(await triggerFault({
        faultKey: 'highCpu',
        value: true,
        severity: 'WARN',
        moduleName: 'ecs-fargate',
        message: 'High CPU Usage Simulation: ECS task CPU at 95.4%',
        metricName: 'ResponseTime',
        req,
    }));
});

router.post('/simulate/high-latency', async (req, res) => {
    const ms = Number(req.body?.latencyMs) || 2000;
    res.json(await triggerFault({
        faultKey: 'highLatencyMs',
        value: ms,
        severity: 'WARN',
        moduleName: 'api-gateway',
        message: `High Latency Simulation: Artificial ${ms}ms API delay active`,
        metricName: 'ResponseTime',
        req,
    }));
});

router.post('/simulate/missing-image', async (req, res) => {
    res.json(await triggerFault({
        faultKey: 'missingProductImage',
        value: true,
        severity: 'WARN',
        moduleName: 's3-assets',
        message: 'Missing Product Image Simulation: S3 asset returning 404',
        metricName: 'ApiErrorCount',
        req,
    }));
});

router.post('/simulate/api-exception', async (req, res) => {
    res.json(await triggerFault({
        faultKey: 'apiException',
        value: true,
        severity: 'ERROR',
        moduleName: 'api-gateway',
        message: 'API Exception Simulation: Unhandled 500 error injected',
        metricName: 'ApiErrorCount',
        req,
    }));
});

router.post('/simulate/reset', async (req, res) => {
    memoryStore.faults = {
        databaseFailure: false,
        paymentTimeout: false,
        paymentVerificationFailure: false,
        checkoutFailure: false,
        highCpu: false,
        highLatencyMs: 0,
        missingProductImage: false,
        apiException: false,
    };
    await logEvent({ module: 'simulator', severity: 'INFO', message: 'All simulated failure modes cleared', requestId: req.requestId });
    res.json({ reset: true, activeFaults: memoryStore.faults });
});

module.exports = router;

