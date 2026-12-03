-- OneCart PostgreSQL Schema (Amazon RDS)
-- Tables: Users, Categories, Products, Carts, Orders, OrderItems, Payments, Reviews, SupportReferences

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users
CREATE TABLE IF NOT EXISTS Users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(120) NOT NULL,
    email VARCHAR(180) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    role VARCHAR(30) NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Categories
CREATE TABLE IF NOT EXISTS Categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(80) UNIQUE NOT NULL,
    slug VARCHAR(80) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Products
CREATE TABLE IF NOT EXISTS Products (
    id VARCHAR(64) PRIMARY KEY,
    category_id INTEGER REFERENCES Categories(id) ON DELETE SET NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    mrp NUMERIC(10, 2) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    image_url TEXT NOT NULL,
    in_stock BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Carts
CREATE TABLE IF NOT EXISTS Carts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES Users(id) ON DELETE CASCADE,
    product_id VARCHAR(64) REFERENCES Products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, product_id)
);

-- 5. Orders
CREATE TABLE IF NOT EXISTS Orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES Users(id) ON DELETE SET NULL,
    total_amount NUMERIC(10, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    status VARCHAR(40) NOT NULL DEFAULT 'PENDING_PAYMENT',
    payment_method VARCHAR(40) NOT NULL DEFAULT 'RAZORPAY',
    shipping_address JSONB NOT NULL,
    billing_address JSONB NOT NULL,
    razorpay_order_id VARCHAR(120),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. OrderItems
CREATE TABLE IF NOT EXISTS OrderItems (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES Orders(id) ON DELETE CASCADE,
    product_id VARCHAR(64) REFERENCES Products(id) ON DELETE SET NULL,
    product_name VARCHAR(200) NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL
);

-- 7. Payments
CREATE TABLE IF NOT EXISTS Payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES Orders(id) ON DELETE CASCADE,
    user_id UUID REFERENCES Users(id) ON DELETE SET NULL,
    gateway VARCHAR(40) NOT NULL DEFAULT 'RAZORPAY',
    razorpay_order_id VARCHAR(120) NOT NULL,
    razorpay_payment_id VARCHAR(120),
    razorpay_signature VARCHAR(255),
    amount NUMERIC(10, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    status VARCHAR(30) NOT NULL DEFAULT 'CREATED',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Reviews
CREATE TABLE IF NOT EXISTS Reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id VARCHAR(64) REFERENCES Products(id) ON DELETE CASCADE,
    user_id UUID REFERENCES Users(id) ON DELETE SET NULL,
    rating NUMERIC(2, 1) NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. SupportReferences (PROOFLOOP External Support Integration)
CREATE TABLE IF NOT EXISTS SupportReferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    support_reference_id VARCHAR(64) UNIQUE NOT NULL,
    order_id UUID REFERENCES Orders(id) ON DELETE SET NULL,
    user_id UUID REFERENCES Users(id) ON DELETE SET NULL,
    issue_type VARCHAR(80) NOT NULL,
    description TEXT NOT NULL,
    screenshot_url TEXT,
    video_url TEXT,
    proofloop_tracking_number VARCHAR(120) NOT NULL,
    proofloop_status VARCHAR(40) NOT NULL DEFAULT 'REPORTED',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON Orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON OrderItems(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON Payments(order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON Reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_support_ref_order_id ON SupportReferences(order_id);

