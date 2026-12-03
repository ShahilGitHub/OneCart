const { logEvent, emitMetric } = require('../utils/logger');

async function errorHandler(err, req, res, _next) {
    const status = err.status || 500;
    await logEvent({
        module: err.module || 'api',
        severity: status >= 500 ? 'ERROR' : 'WARN',
        message: err.message || 'Unhandled server error',
        requestId: req.requestId || 'unknown',
    });
    if (status >= 500) {
        await emitMetric('ApiErrorCount', 1);
    }
    res.status(status).json({
        error: err.message || 'Internal server error',
        requestId: req.requestId,
    });
}

module.exports = errorHandler;
