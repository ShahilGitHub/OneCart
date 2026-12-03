-- Seed Data for OneCart + PROOFLOOP Integration

INSERT INTO Users (id, name, email, password_hash, phone, role)
VALUES
    ('11111111-1111-1111-1111-111111111111', 'OneCart Admin', 'admin@onecart.com', '$2a$10$demoAdminHashPlaceholder', '+1-555-0100', 'admin'),
    ('22222222-2222-2222-2222-222222222222', 'Alex Morgan', 'alex@onecart.com', '$2a$10$demoUserHashPlaceholder', '+1-555-0142', 'customer')
ON CONFLICT (email) DO NOTHING;

INSERT INTO Categories (id, name, slug, description)
VALUES
    (1, 'Smartphones', 'smartphones', 'Flagship 5G smartphones and mobile devices'),
    (2, 'Laptops', 'laptops', 'Ultrabooks, creator workstations, and gaming laptops'),
    (3, 'Headphones', 'headphones', 'Wireless ANC over-ear headphones'),
    (4, 'Earbuds', 'earbuds', 'True wireless stereo earbuds'),
    (5, 'Watch', 'watch', 'Smartwatches and fitness wearables'),
    (6, 'Gaming', 'gaming', 'Consoles, VR headsets, and controllers')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO Products (id, category_id, name, description, mrp, price, image_url, in_stock)
VALUES
    ('prod_1', 6, 'Sony PlayStation 5', 'Ultra-high-speed SSD gaming console with DualSense wireless controller.', 549.00, 499.00, '/assets/product_img1.png', TRUE),
    ('prod_2', 2, 'Apple MacBook Air', 'Supercharged by Apple silicon with Liquid Retina display.', 1099.00, 999.00, '/assets/product_img2.png', TRUE),
    ('prod_8', 1, 'Apple iPhone 17 Pro', 'Pro-grade triple camera system, A-series Pro chip, and titanium finish.', 1199.00, 1099.00, '/assets/product_img8.png', TRUE),
    ('prod_37', 3, 'Sony WH-1000XM5 Headphones', 'Industry-leading noise cancelling wireless headphones.', 399.00, 349.00, '/assets/product_img37.png', TRUE),
    ('prod_43', 5, 'Apple Watch Ultra 2', 'Rugged 49mm titanium case with dual-frequency GPS.', 799.00, 749.00, '/assets/product_img43.png', TRUE)
ON CONFLICT (id) DO NOTHING;

