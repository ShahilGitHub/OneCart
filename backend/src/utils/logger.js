const { CloudWatchLogsClient, PutLogEventsCommand, CreateLogStreamCommand } = require('@aws-sdk/client-cloudwatch-logs');
const { CloudWatchClient, PutMetricDataCommand } = require('@aws-sdk/client-cloudwatch');

const REGION = process.env.AWS_REGION || 'us-east-1';
const LOG_GROUP = process.env.CW_LOG_GROUP || '/onecart/backend/api';
const NAMESPACE = process.env.CW_METRICS_NAMESPACE || 'OneCart/Monitoring';
const SERVICE_NAME = 'onecart-api';

const recentLogs = [];
const metricCounters = {
    CheckoutFailureCount: 0,
    PaymentFailureCount: 0,
    ApiErrorCount: 0,
    ResponseTime: 42,
};

let cwLogsClient = null;
let cwClient = null;
const logStreamName = `ecs-task-${new Date().toISOString().slice(0, 10)}`;

if (process.env.AWS_ACCESS_KEY_ID || process.env.ECS_CONTAINER_METADATA_URI_V4) {
    cwLogsClient = new CloudWatchLogsClient({ region: REGION });
    cwClient = new CloudWatchClient({ region: REGION });
}

function formatLog({ module, severity = 'INFO', message, requestId = 'system' }) {
    return {
        service: SERVICE_NAME,
        module,
        severity,
        message,
        requestId,
        timestamp: new Date().toISOString(),
    };
}

async function logEvent(entry) {
    const payload = formatLog(entry);
    recentLogs.unshift(payload);
    if (recentLogs.length > 200) recentLogs.pop();

    console.log(JSON.stringify(payload));

    if (cwLogsClient) {
        try {
            await cwLogsClient.send(new CreateLogStreamCommand({ logGroupName: LOG_GROUP, logStreamName })).catch(() => {});
            await cwLogsClient.send(
                new PutLogEventsCommand({
                    logGroupName: LOG_GROUP,
                    logStreamName,
                    logEvents: [{ message: JSON.stringify(payload), timestamp: Date.now() }],
                })
            );
        } catch {
            // Non-blocking in local demo
        }
    }
    return payload;
}

async function emitMetric(metricName, value = 1, unit = 'Count') {
    if (metricName === 'ResponseTime') {
        metricCounters.ResponseTime = Math.round((metricCounters.ResponseTime * 0.7) + (value * 0.3));
    } else if (Object.prototype.hasOwnProperty.call(metricCounters, metricName)) {
        metricCounters[metricName] += value;
    }

    if (cwClient) {
        try {
            await cwClient.send(
                new PutMetricDataCommand({
                    Namespace: NAMESPACE,
                    MetricData: [
                        {
                            MetricName: metricName,
                            Value: value,
                            Unit: unit,
                            Timestamp: new Date(),
                        },
                    ],
                })
            );
        } catch {
            // Non-blocking in local demo
        }
    }
}

module.exports = {
    logEvent,
    emitMetric,
    recentLogs,
    metricCounters,
};

