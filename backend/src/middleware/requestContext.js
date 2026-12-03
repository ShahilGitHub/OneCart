const { v4: uuidv4 } = require('uuid');
const { memoryStore } = require('../config/db');
const { emitMetric, logEvent } = require('../utils/logger');

async function requestContext(req, res, next) {
    req.requestId = req.headers['x-request-id'] || uuidv4();
    res.setHeader('x-request-id', req.requestId);
    const start = Date.now();

    const isControlPlane =
        req.path.startsWith('/api/simulate') ||
        req.path.startsWith('/simulate') ||
        req.path.startsWith('/api/monitoring') ||
        req.path.startsWith('/monitoring') ||
        req.path.includes('health');

    if (!isControlPlane && memoryStore.faults.apiException) {
        await logEvent({
            module: 'api-gateway',
            severity: 'ERROR',
            message: `Unhandled API Exception on ${req.method} ${req.path} (simulated failure)`,
            requestId: req.requestId,
        });
        await emitMetric('ApiErrorCount', 1);
        return res.status(500).json({ error: 'Simulated Internal API Exception', requestId: req.requestId });
    }

    if (!isControlPlane && memoryStore.faults.highLatencyMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, memoryStore.faults.highLatencyMs));
    }

    res.on('finish', () => {
        const durationMs = Date.now() - start;
        emitMetric('ResponseTime', durationMs, 'Milliseconds');
        if (res.statusCode >= 500) {
            emitMetric('ApiErrorCount', 1);
        }
    });

    next();
}

module.exports = requestContext;

