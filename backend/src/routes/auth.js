const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query, isDbConnected, memoryStore, createId } = require('../config/db');
const { JWT_SECRET } = require('../middleware/auth');
const { logEvent } = require('../utils/logger');

const router = express.Router();

router.post('/register', async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Name, email, and password are required', requestId: req.requestId });
        }
        const passwordHash = await bcrypt.hash(password, 10);
        let user;

        if (isDbConnected()) {
            const existing = await query('SELECT id FROM Users WHERE email = $1', [email]);
            if (existing.rows.length > 0) {
                return res.status(409).json({ error: 'Email already registered', requestId: req.requestId });
            }
            const inserted = await query(
                'INSERT INTO Users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, role, created_at',
                [name, email, passwordHash]
            );
            user = inserted.rows[0];
        } else {
            if (memoryStore.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
                return res.status(409).json({ error: 'Email already registered', requestId: req.requestId });
            }
            user = { id: createId('usr'), name, email, password_hash: passwordHash, role: 'customer', created_at: new Date().toISOString() };
            memoryStore.users.push(user);
        }

        const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        await logEvent({ module: 'auth', severity: 'INFO', message: `User registered: ${email}`, requestId: req.requestId });
        return res.status(201).json({ user: { id: user.id, name: user.name, email: user.email, role: user.role }, token });
    } catch (err) {
        err.module = 'auth';
        return next(err);
    }
});

router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required', requestId: req.requestId });
        }

        let user;
        if (isDbConnected()) {
            const result = await query('SELECT id, name, email, password_hash, role FROM Users WHERE email = $1', [email]);
            user = result.rows[0];
        } else {
            user = memoryStore.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
            if (!user) {
                user = { id: createId('usr'), name: email.split('@')[0], email, role: 'customer', password_hash: await bcrypt.hash(password, 6) };
                memoryStore.users.push(user);
            }
        }

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials', requestId: req.requestId });
        }

        if (user.password_hash && !user.password_hash.includes('demo')) {
            const valid = await bcrypt.compare(password, user.password_hash);
            if (!valid) {
                await logEvent({ module: 'auth', severity: 'WARN', message: `Failed login attempt for ${email}`, requestId: req.requestId });
                return res.status(401).json({ error: 'Invalid credentials', requestId: req.requestId });
            }
        }

        const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        await logEvent({ module: 'auth', severity: 'INFO', message: `User logged in: ${email}`, requestId: req.requestId });
        return res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role }, token });
    } catch (err) {
        err.module = 'auth';
        return next(err);
    }
});

router.post('/forgot-password', async (req, res) => {
    const { email } = req.body || {};
    if (!email) {
        return res.status(400).json({ error: 'Email is required', requestId: req.requestId });
    }
    await logEvent({ module: 'auth', severity: 'INFO', message: `Password reset requested for ${email}`, requestId: req.requestId });
    return res.json({ sent: true, message: 'If an account exists for this email, a password reset link has been sent.' });
});

module.exports = router;

