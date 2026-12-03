require('dotenv').config();
const express = require('express');
const cors = require('cors');

const { initDb } = require('./config/db');
const { logEvent } = require('./utils/logger');
const requestContext = require('./middleware/requestContext');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const paymentRoutes = require('./routes/payments');
const supportRoutes = require('./routes/support');
const healthRoutes = require('./routes/health');
const simulateRoutes = require('./routes/simulate');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(requestContext);

const routers = [
    authRoutes,
    productRoutes,
    cartRoutes,
    orderRoutes,
    paymentRoutes,
    supportRoutes,
    healthRoutes,
    simulateRoutes,
];

for (const r of routers) {
    app.use('/api', r);
    app.use('/', r);
}

app.use(errorHandler);

async function start() {
    await initDb();
    app.listen(PORT, () => {
        logEvent({
            module: 'server',
            severity: 'INFO',
            message: `OneCart API listening on port ${PORT}`,
        });
    });
}

start();

