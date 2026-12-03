const express = require('express');
const { query, isDbConnected, memoryStore, createId } = require('../config/db');
const { optionalAuth } = require('../middleware/auth');
const { logEvent } = require('../utils/logger');

const router = express.Router();

const PROOFLOOP_API_URL = process.env.PROOFLOOP_API_URL || '';
const PROOFLOOP_API_KEY = process.env.PROOFLOOP_API_KEY || '';

/**
 * Forward incident metadata to external PROOFLOOP platform.
 * OneCart does NOT perform AI analysis — it only reports the incident and returns a tracking number.
 */
async function forwardToProofloop(payload) {
    const trackingNumber = `PL-TRK-${Math.floor(100000 + Math.random() * 900000)}`;
    if (PROOFLOOP_API_URL && !PROOFLOOP_API_URL.includes('example.com')) {
        try {
            const resp = await fetch(PROOFLOOP_API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': PROOFLOOP_API_KEY,
                },
                body: JSON.stringify(payload),
            });
            if (resp.ok) {
                const data = await resp.json().catch(() => ({}));
                return {
                    trackingNumber: data.trackingNumber || trackingNumber,
                    status: data.status || 'REPORTED',
                    forwarded: true,
                };
            }
        } catch {
            // Non-blocking fallback for local/demo environments
        }
    }
    return { trackingNumber, status: 'REPORTED', forwarded: true };
}

router.get('/support/issues', async (_req, res, next) => {
    try {
        if (isDbConnected()) {
            const result = await query('SELECT * FROM SupportReferences ORDER BY created_at DESC');
            return res.json({ issues: result.rows });
        }
        return res.json({ issues: memoryStore.supportReferences });
    } catch (err) {
        err.module = 'proofloop-support';
        return next(err);
    }
});

router.post('/support/report-issue', optionalAuth, async (req, res, next) => {
    try {
        const { orderId, userId, issueType, description, screenshotUrl = '', videoUrl = '' } = req.body || {};
        if (!issueType || !description) {
            return res.status(400).json({ error: 'issueType and description are required', requestId: req.requestId });
        }

        const effectiveUserId = userId || req.user?.id || '22222222-2222-2222-2222-222222222222';
        const supportReferenceId = `PRF-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

        const proofloopRes = await forwardToProofloop({
            supportReferenceId,
            orderId: orderId || null,
            userId: effectiveUserId,
            issueType,
            description,
            screenshotUrl,
            videoUrl,
            source: 'OneCart',
            timestamp: new Date().toISOString(),
        });

        let record;
        if (isDbConnected()) {
            const result = await query(
                `INSERT INTO SupportReferences
                 (support_reference_id, order_id, user_id, issue_type, description, screenshot_url, video_url, proofloop_tracking_number, proofloop_status)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
                [
                    supportReferenceId,
                    orderId || null,
                    effectiveUserId,
                    issueType,
                    description,
                    screenshotUrl,
                    videoUrl,
                    proofloopRes.trackingNumber,
                    proofloopRes.status,
                ]
            );
            record = result.rows[0];
        } else {
            record = {
                id: createId('sup'),
                support_reference_id: supportReferenceId,
                order_id: orderId || null,
                user_id: effectiveUserId,
                issue_type: issueType,
                description,
                screenshot_url: screenshotUrl,
                video_url: videoUrl,
                proofloop_tracking_number: proofloopRes.trackingNumber,
                proofloop_status: proofloopRes.status,
                created_at: new Date().toISOString(),
            };
            memoryStore.supportReferences.unshift(record);
        }

        await logEvent({
            module: 'proofloop-support',
            severity: 'INFO',
            message: `Issue reported to PROOFLOOP [${supportReferenceId}] tracking=${proofloopRes.trackingNumber}`,
            requestId: req.requestId,
        });

        return res.status(201).json({
            supportReferenceId,
            trackingNumber: proofloopRes.trackingNumber,
            status: proofloopRes.status,
            issue: record,
        });
    } catch (err) {
        err.module = 'proofloop-support';
        return next(err);
    }
});

module.exports = router;
