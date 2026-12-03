const express = require('express');
const { isDbConnected, memoryStore } = require('../config/db');
const { recentLogs, metricCounters } = require('../utils/logger');

const router = express.Router();

router.get('/health', (_req, res) => {
    const faults = memoryStore.faults;
    const healthy =
        !faults.databaseFailure &&
        !faults.paymentTimeout &&
        !faults.paymentVerificationFailure &&
        !faults.checkoutFailure &&
        !faults.highCpu &&
        !faults.apiException;

    const payload = {
        status: healthy ? 'HEALTHY' : 'DEGRADED',
        service: 'onecart-api',
        database: faults.databaseFailure ? 'DISCONNECTED' : (isDbConnected() ? 'CONNECTED' : 'DEMO_MODE'),
        cpuPercent: faults.highCpu ? 95.4 : 21.8,
        latencyMs: faults.highLatencyMs || metricCounters.ResponseTime,
        activeFaults: faults,
        timestamp: new Date().toISOString(),
    };

    return res.status(healthy ? 200 : 503).json(payload);
});

router.get('/monitoring/metrics', (_req, res) => {
    return res.json({
        namespace: process.env.CW_METRICS_NAMESPACE || 'OneCart/Monitoring',
        metrics: metricCounters,
        activeFaults: memoryStore.faults,
    });
});

router.get('/monitoring/logs', (_req, res) => {
    return res.json({
        logGroup: process.env.CW_LOG_GROUP || '/onecart/backend/api',
        logs: recentLogs.slice(0, 50),
    });
});

module.exports = router;

