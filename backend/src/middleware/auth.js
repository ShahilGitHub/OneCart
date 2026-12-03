const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'onecart-dev-super-secret-change-in-prod';

function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
        return res.status(401).json({ error: 'Authentication required', requestId: req.requestId });
    }

    try {
        req.user = jwt.verify(token, JWT_SECRET);
        return next();
    } catch {
        return res.status(401).json({ error: 'Invalid or expired token', requestId: req.requestId });
    }
}

function optionalAuth(req, _res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (token) {
        try {
            req.user = jwt.verify(token, JWT_SECRET);
        } catch {
            req.user = null;
        }
    }
    next();
}

module.exports = {
    authenticateToken,
    optionalAuth,
    JWT_SECRET,
};

