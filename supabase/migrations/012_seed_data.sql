-- Seed data for Green Goal Crop Science

-- Insert categories
INSERT INTO categories (id, name, slug, description) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'Insecticide', 'insecticide', 'Products for controlling insects and pests'),
  ('550e8400-e29b-41d4-a716-446655440002', 'Herbicide', 'herbicide', 'Products for controlling weeds'),
  ('550e8400-e29b-41d4-a716-446655440003', 'Fungicide', 'fungicide', 'Products for controlling fungal diseases');

-- Insert superadmin user first (needed for product creation)
INSERT INTO users (id, phone, name, role, zone, is_active) VALUES
  ('550e8400-e29b-41d4-a716-446655440000', '+919999999999', 'System Admin', 'superadmin', 'All Zones', true);

-- Insert admin users
INSERT INTO users (id, phone, name, role, zone, is_active) VALUES
  ('550e8400-e29b-41d4-a716-446655440010', '+919876543220', 'Amit Kumar', 'admin', 'North Delhi', true),
  ('550e8400-e29b-41d4-a716-446655440011', '+919876543221', 'Priya Singh', 'admin', 'South Delhi', true);

-- Insert regular users (shop owners)
INSERT INTO users (id, phone, name, role, zone, is_active) VALUES
  ('550e8400-e29b-41d4-a716-446655440020', '+910000000000', 'Rajesh Agro Store', 'user', 'North Delhi', true),
  ('550e8400-e29b-41d4-a716-446655440021', '+911111111111', 'Sharma Seeds', 'user', 'South Delhi', true),
  ('550e8400-e29b-41d4-a716-446655440022', '+912222222222', 'Green Valley Farm', 'user', 'North Delhi', true);

-- Insert products
INSERT INTO products (id, name, slug, description, category_id, price, unit, stock, sku, created_by) VALUES
  ('550e8400-e29b-41d4-a716-446655440100', 'Chlorpyrifos 20% EC', 'chlorpyrifos-20-ec', 'Effective broad-spectrum insecticide for controlling various pests in crops. Provides long-lasting protection against aphids, thrips, and other harmful insects.', '550e8400-e29b-41d4-a716-446655440001', 450.00, '500ml', 25, 'CHLO-20-500', '550e8400-e29b-41d4-a716-446655440000'),
  ('550e8400-e29b-41d4-a716-446655440101', 'Glyphosate 41% SL', 'glyphosate-41-sl', 'Non-selective systemic herbicide for effective weed control. Ideal for pre-planting and post-harvest applications.', '550e8400-e29b-41d4-a716-446655440002', 320.00, '1L', 8, 'GLYP-41-1L', '550e8400-e29b-41d4-a716-446655440000'),
  ('550e8400-e29b-41d4-a716-446655440102', 'Mancozeb 75% WP', 'mancozeb-75-wp', 'Protective fungicide for prevention and control of fungal diseases in various crops. Excellent for blight and rust control.', '550e8400-e29b-41d4-a716-446655440003', 280.00, '1kg', 15, 'MANC-75-1KG', '550e8400-e29b-41d4-a716-446655440000'),
  ('550e8400-e29b-41d4-a716-446655440103', 'Imidacloprid 17.8% SL', 'imidacloprid-178-sl', 'Systemic insecticide with excellent residual activity. Effective against sucking pests and soil insects.', '550e8400-e29b-41d4-a716-446655440001', 380.00, '250ml', 3, 'IMID-178-250', '550e8400-e29b-41d4-a716-446655440000'),
  ('550e8400-e29b-41d4-a716-446655440104', 'Atrazine 50% WP', 'atrazine-50-wp', 'Pre and post-emergence herbicide for selective weed control in corn and sugarcane crops.', '550e8400-e29b-41d4-a716-446655440002', 240.00, '1kg', 12, 'ATRA-50-1KG', '550e8400-e29b-41d4-a716-446655440000'),
  ('550e8400-e29b-41d4-a716-446655440105', 'Cypermethrin 10% EC', 'cypermethrin-10-ec', 'Synthetic pyrethroid insecticide with quick knockdown effect. Effective against bollworm and other lepidopteran pests.', '550e8400-e29b-41d4-a716-446655440001', 520.00, '1L', 18, 'CYPER-10-1L', '550e8400-e29b-41d4-a716-446655440000'),
  ('550e8400-e29b-41d4-a716-446655440106', 'Carbendazim 50% WP', 'carbendazim-50-wp', 'Systemic fungicide for seed treatment and foliar application. Controls powdery mildew and other fungal diseases.', '550e8400-e29b-41d4-a716-446655440003', 350.00, '500g', 6, 'CARB-50-500G', '550e8400-e29b-41d4-a716-446655440000'),
  ('550e8400-e29b-41d4-a716-446655440107', 'Thiamethoxam 25% WG', 'thiamethoxam-25-wg', 'Water dispersible granule insecticide with systemic and contact action. Excellent for aphid and whitefly control.', '550e8400-e29b-41d4-a716-446655440001', 680.00, '100g', 22, 'THIA-25-100G', '550e8400-e29b-41d4-a716-446655440000');

-- Insert product images
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
  ('550e8400-e29b-41d4-a716-446655440100', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Chlorpyrifos 20% EC', true, 1),
  ('550e8400-e29b-41d4-a716-446655440101', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Glyphosate 41% SL', true, 1),
  ('550e8400-e29b-41d4-a716-446655440102', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Mancozeb 75% WP', true, 1),
  ('550e8400-e29b-41d4-a716-446655440103', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Imidacloprid 17.8% SL', true, 1),
  ('550e8400-e29b-41d4-a716-446655440104', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Atrazine 50% WP', true, 1),
  ('550e8400-e29b-41d4-a716-446655440105', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Cypermethrin 10% EC', true, 1),
  ('550e8400-e29b-41d4-a716-446655440106', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Carbendazim 50% WP', true, 1),
  ('550e8400-e29b-41d4-a716-446655440107', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Thiamethoxam 25% WG', true, 1);

-- Insert sample orders
INSERT INTO orders (id, order_number, user_id, admin_id, status, subtotal, tax_amount, total_amount, delivery_otp, created_at) VALUES
  ('550e8400-e29b-41d4-a716-446655440200', 'ORD001', '550e8400-e29b-41d4-a716-446655440020', '550e8400-e29b-41d4-a716-446655440010', 'DELIVERED', 2300.00, 414.00, 2714.00, '1234', '2024-01-15 10:30:00+00'),
  ('550e8400-e29b-41d4-a716-446655440201', 'ORD002', '550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440011', 'OUT_FOR_DELIVERY', 1600.00, 288.00, 1888.00, '5678', '2024-01-16 14:20:00+00'),
  ('550e8400-e29b-41d4-a716-446655440202', 'ORD003', '550e8400-e29b-41d4-a716-446655440020', '550e8400-e29b-41d4-a716-446655440010', 'CONFIRMED', 760.00, 136.80, 896.80, '9012', '2024-01-17 09:15:00+00');

-- Insert order items
INSERT INTO order_items (order_id, product_id, product_name, product_sku, quantity, unit_price) VALUES
  ('550e8400-e29b-41d4-a716-446655440200', '550e8400-e29b-41d4-a716-446655440100', 'Chlorpyrifos 20% EC', 'CHLO-20-500', 2, 450.00),
  ('550e8400-e29b-41d4-a716-446655440200', '550e8400-e29b-41d4-a716-446655440102', 'Mancozeb 75% WP', 'MANC-75-1KG', 5, 280.00),
  ('550e8400-e29b-41d4-a716-446655440201', '550e8400-e29b-41d4-a716-446655440101', 'Glyphosate 41% SL', 'GLYP-41-1L', 5, 320.00),
  ('550e8400-e29b-41d4-a716-446655440202', '550e8400-e29b-41d4-a716-446655440103', 'Imidacloprid 17.8% SL', 'IMID-178-250', 2, 380.00);

-- Insert sample cart items
INSERT INTO carts (id, user_id) VALUES
  ('550e8400-e29b-41d4-a716-446655440300', '550e8400-e29b-41d4-a716-446655440020'),
  ('550e8400-e29b-41d4-a716-446655440301', '550e8400-e29b-41d4-a716-446655440021');

INSERT INTO cart_items (cart_id, product_id, quantity) VALUES
  ('550e8400-e29b-41d4-a716-446655440300', '550e8400-e29b-41d4-a716-446655440100', 1),
  ('550e8400-e29b-41d4-a716-446655440300', '550e8400-e29b-41d4-a716-446655440105', 2),
  ('550e8400-e29b-41d4-a716-446655440301', '550e8400-e29b-41d4-a716-446655440101', 3);

-- Insert sample transactions
INSERT INTO transactions (order_id, amount, method, status, gateway_reference, type, user_id, transaction_id) VALUES
  ('550e8400-e29b-41d4-a716-446655440200', 2714.00, 'cash', 'completed', 'TXN001', 'payment', '550e8400-e29b-41d4-a716-446655440020', 'TXN001'),
  ('550e8400-e29b-41d4-a716-446655440201', 1888.00, 'upi', 'pending', 'TXN002', 'payment', '550e8400-e29b-41d4-a716-446655440021', 'TXN002'),
  ('550e8400-e29b-41d4-a716-446655440202', 896.80, 'cash', 'pending', 'TXN003', 'payment', '550e8400-e29b-41d4-a716-446655440020', 'TXN003');
