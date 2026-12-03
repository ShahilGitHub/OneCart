const { Pool } = require('pg');
const { v4: uuidv4 } = require('uuid');

let pool = null;
let dbAvailable = false;

const memoryStore = {
    users: [
        {
            id: '11111111-1111-1111-1111-111111111111',
            name: 'OneCart Admin',
            email: 'admin@onecart.com',
            password_hash: '$2a$10$demoAdmin',
            phone: '+1-555-0100',
            role: 'admin',
            created_at: new Date().toISOString(),
        },
        {
            id: '22222222-2222-2222-2222-222222222222',
            name: 'Alex Morgan',
            email: 'alex@onecart.com',
            password_hash: '$2a$10$demoUser',
            phone: '+1-555-0142',
            role: 'customer',
            created_at: new Date().toISOString(),
        },
    ],
    products: [
        { id: 'prod_1', name: 'Sony PlayStation 5', category: 'Gaming', mrp: 549, price: 499, image_url: '/assets/product_img1.png', in_stock: true, rating: 4.9 },
        { id: 'prod_2', name: 'Apple MacBook Air', category: 'Laptops', mrp: 1099, price: 999, image_url: '/assets/product_img2.png', in_stock: true, rating: 4.8 },
        { id: 'prod_8', name: 'Apple iPhone 17 Pro', category: 'Smartphones', mrp: 1199, price: 1099, image_url: '/assets/product_img8.png', in_stock: true, rating: 4.9 },
        { id: 'prod_37', name: 'Sony WH-1000XM5 Headphones', category: 'Headphones', mrp: 399, price: 349, image_url: '/assets/product_img37.png', in_stock: true, rating: 4.8 },
        { id: 'prod_43', name: 'Apple Watch Ultra 2', category: 'Watch', mrp: 799, price: 749, image_url: '/assets/product_img43.png', in_stock: true, rating: 4.9 },
    ],
    carts: {},
    orders: [
        {
            id: 'ord-demo-1001',
            user_id: '22222222-2222-2222-2222-222222222222',
            total_amount: 1099,
            currency: 'INR',
            status: 'PAID',
            payment_method: 'RAZORPAY',
            razorpay_order_id: 'order_demo_1001',
            shipping_address: { name: 'Alex Morgan', city: 'Bengaluru', state: 'KA', zip: '560001' },
            billing_address: { name: 'Alex Morgan', city: 'Bengaluru', state: 'KA', zip: '560001' },
            items: [{ id: 'prod_8', name: 'Apple iPhone 17 Pro', quantity: 1, price: 1099 }],
            created_at: new Date(Date.now() - 86400000).toISOString(),
        },
    ],
    payments: [
        {
            id: 'pay-demo-1001',
            order_id: 'ord-demo-1001',
            user_id: '22222222-2222-2222-2222-222222222222',
            gateway: 'RAZORPAY',
            razorpay_order_id: 'order_demo_1001',
            razorpay_payment_id: 'pay_test_991001',
            amount: 1099,
            currency: 'INR',
            status: 'VERIFIED',
            created_at: new Date(Date.now() - 86400000).toISOString(),
        },
    ],
    supportReferences: [
        {
            id: 'sup-demo-101',
            support_reference_id: 'PRF-2025-88412',
            order_id: 'ord-demo-1001',
            user_id: '22222222-2222-2222-2222-222222222222',
            issue_type: 'PAYMENT_ISSUE',
            description: 'Payment confirmation screen took long to load after Razorpay test checkout.',
            screenshot_url: '',
            video_url: '',
            proofloop_tracking_number: 'PL-TRK-901245',
            proofloop_status: 'REPORTED',
            created_at: new Date(Date.now() - 3600000).toISOString(),
        },
    ],
    faults: {
        databaseFailure: false,
        paymentTimeout: false,
        paymentVerificationFailure: false,
        checkoutFailure: false,
        highCpu: false,
        highLatencyMs: 0,
        missingProductImage: false,
        apiException: false,
    },
};

async function initDb() {
    if (process.env.DEMO_MODE === 'true' || !process.env.DATABASE_URL) {
        dbAvailable = false;
        return;
    }
    try {
        pool = new Pool({
            connectionString: process.env.DATABASE_URL,
            ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : false,
            connectionTimeoutMillis: 3000,
        });
        await pool.query('SELECT 1');
        dbAvailable = true;
    } catch {
        dbAvailable = false;
    }
}

async function query(text, params = []) {
    if (memoryStore.faults.databaseFailure) {
        const err = new Error('RDS PostgreSQL connection failed: ECONNREFUSED (simulated failure)');
        err.code = 'ECONNREFUSED';
        throw err;
    }
    if (!dbAvailable || !pool) {
        throw new Error('DB_UNAVAILABLE');
    }
    return pool.query(text, params);
}

function isDbConnected() {
    return dbAvailable && !memoryStore.faults.databaseFailure;
}

function createId(prefix = '') {
    return prefix ? `${prefix}-${uuidv4().slice(0, 8)}` : uuidv4();
}

module.exports = {
    initDb,
    query,
    isDbConnected,
    memoryStore,
    createId,
};

