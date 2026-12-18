-- =====================================================
-- Green Goal Crop Science - Full Database Migration
-- Run this in Supabase SQL Editor
-- =====================================================

-- =====================================================
-- 001: Create users table
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  phone VARCHAR(15) UNIQUE NOT NULL,
  name VARCHAR(255),
  role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin', 'superadmin')),
  zone VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_zone ON users(zone);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at 
  BEFORE UPDATE ON users 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 002: Create categories table
-- =====================================================
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_categories_display_order ON categories(display_order);
CREATE INDEX IF NOT EXISTS idx_categories_is_active ON categories(is_active);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS update_categories_updated_at ON categories;
CREATE TRIGGER update_categories_updated_at 
  BEFORE UPDATE ON categories 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 003: Create products table
-- =====================================================
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  unit VARCHAR(50) NOT NULL,
  stock INTEGER DEFAULT 0 CHECK (stock >= 0),
  sku VARCHAR(100) UNIQUE,
  is_active BOOLEAN DEFAULT true,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);
CREATE INDEX IF NOT EXISTS idx_products_stock ON products(stock);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_created_by ON products(created_by);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS update_products_updated_at ON products;
CREATE TRIGGER update_products_updated_at 
  BEFORE UPDATE ON products 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 004: Create product_images table
-- =====================================================
CREATE TABLE IF NOT EXISTS product_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text VARCHAR(255),
  display_order INTEGER DEFAULT 0,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_display_order ON product_images(display_order);
CREATE INDEX IF NOT EXISTS idx_product_images_is_primary ON product_images(is_primary);

ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 005: Create carts table
-- =====================================================
CREATE TABLE IF NOT EXISTS carts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  admin_id UUID REFERENCES users(id) ON DELETE SET NULL,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'abandoned', 'converted')),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 days'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_carts_user_id ON carts(user_id);
CREATE INDEX IF NOT EXISTS idx_carts_admin_id ON carts(admin_id);
CREATE INDEX IF NOT EXISTS idx_carts_status ON carts(status);
CREATE INDEX IF NOT EXISTS idx_carts_expires_at ON carts(expires_at);

ALTER TABLE carts ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS update_carts_updated_at ON carts;
CREATE TRIGGER update_carts_updated_at 
  BEFORE UPDATE ON carts 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 006: Create cart_items table
-- =====================================================
CREATE TABLE IF NOT EXISTS cart_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cart_id UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cart_items_cart_id ON cart_items(cart_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_product_id ON cart_items(product_id);

ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS update_cart_items_updated_at ON cart_items;
CREATE TRIGGER update_cart_items_updated_at 
  BEFORE UPDATE ON cart_items 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 007: Create orders table
-- =====================================================
CREATE SEQUENCE IF NOT EXISTS order_sequence START 1;

CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_number VARCHAR(50) UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  admin_id UUID REFERENCES users(id) ON DELETE SET NULL,
  status VARCHAR(20) DEFAULT 'PLACED' CHECK (
    status IN ('PLACED', 'CONFIRMED', 'PACKED', 'BILLED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED')
  ),
  subtotal DECIMAL(10,2) NOT NULL CHECK (subtotal >= 0),
  tax_amount DECIMAL(10,2) DEFAULT 0 CHECK (tax_amount >= 0),
  total_amount DECIMAL(10,2) NOT NULL CHECK (total_amount >= 0),
  delivery_otp VARCHAR(6) NOT NULL,
  delivery_address TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_admin_id ON orders(admin_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_delivery_otp ON orders(delivery_otp);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS update_orders_updated_at ON orders;
CREATE TRIGGER update_orders_updated_at 
  BEFORE UPDATE ON orders 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION generate_order_details()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL THEN
    NEW.order_number := 'ORD' || TO_CHAR(NOW(), 'YYYYMMDD') || LPAD(NEXTVAL('order_sequence')::TEXT, 4, '0');
  END IF;
  
  IF NEW.delivery_otp IS NULL THEN
    NEW.delivery_otp := LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS generate_order_details_trigger ON orders;
CREATE TRIGGER generate_order_details_trigger
  BEFORE INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION generate_order_details();

-- =====================================================
-- 008: Create order_items table
-- =====================================================
CREATE TABLE IF NOT EXISTS order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name VARCHAR(255) NOT NULL,
  product_sku VARCHAR(100),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0),
  total_price DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 009: Create transactions table
-- =====================================================
CREATE TABLE IF NOT EXISTS transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_id VARCHAR(100) UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('payment', 'refund', 'adjustment')),
  method VARCHAR(50) NOT NULL CHECK (method IN ('cash', 'upi', 'card', 'bank_transfer', 'cheque')),
  amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (
    status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')
  ),
  gateway_reference VARCHAR(255),
  gateway_response JSONB,
  notes TEXT,
  processed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_transaction_id ON transactions(transaction_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_order_id ON transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS update_transactions_updated_at ON transactions;
CREATE TRIGGER update_transactions_updated_at 
  BEFORE UPDATE ON transactions 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 010: Create otp_codes table
-- =====================================================
CREATE TABLE IF NOT EXISTS otp_codes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  phone VARCHAR(15) NOT NULL,
  otp VARCHAR(6) NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_otp_codes_phone ON otp_codes(phone);
CREATE INDEX IF NOT EXISTS idx_otp_codes_expires_at ON otp_codes(expires_at);
CREATE INDEX IF NOT EXISTS idx_otp_codes_used ON otp_codes(used);

ALTER TABLE otp_codes ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION cleanup_expired_otps()
RETURNS void AS $$
BEGIN
  DELETE FROM otp_codes WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 011: Create zones table
-- =====================================================
CREATE TABLE IF NOT EXISTS zones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_zones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  zone_id UUID NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(admin_id, zone_id)
);

CREATE INDEX IF NOT EXISTS idx_zones_name ON zones(name);
CREATE INDEX IF NOT EXISTS idx_zones_is_active ON zones(is_active);
CREATE INDEX IF NOT EXISTS idx_admin_zones_admin_id ON admin_zones(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_zones_zone_id ON admin_zones(zone_id);

ALTER TABLE zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_zones ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS update_zones_updated_at ON zones;
CREATE TRIGGER update_zones_updated_at 
  BEFORE UPDATE ON zones 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

INSERT INTO zones (name, description) VALUES
  ('North Delhi', 'Northern region of Delhi'),
  ('South Delhi', 'Southern region of Delhi'),
  ('Central Delhi', 'Central region of Delhi'),
  ('East Delhi', 'Eastern region of Delhi'),
  ('West Delhi', 'Western region of Delhi')
ON CONFLICT (name) DO NOTHING;

-- =====================================================
-- 012: Seed data
-- =====================================================
INSERT INTO categories (id, name, slug, description) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'Insecticide', 'insecticide', 'Products for controlling insects and pests'),
  ('550e8400-e29b-41d4-a716-446655440002', 'Herbicide', 'herbicide', 'Products for controlling weeds'),
  ('550e8400-e29b-41d4-a716-446655440003', 'Fungicide', 'fungicide', 'Products for controlling fungal diseases')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO users (id, phone, name, role, zone, is_active) VALUES
  ('550e8400-e29b-41d4-a716-446655440000', '+919999999999', 'System Admin', 'superadmin', 'All Zones', true)
ON CONFLICT (phone) DO NOTHING;

INSERT INTO users (id, phone, name, role, zone, is_active) VALUES
  ('550e8400-e29b-41d4-a716-446655440010', '+919876543220', 'Amit Kumar', 'admin', 'North Delhi', true),
  ('550e8400-e29b-41d4-a716-446655440011', '+919876543221', 'Priya Singh', 'admin', 'South Delhi', true)
ON CONFLICT (phone) DO NOTHING;

INSERT INTO users (id, phone, name, role, zone, is_active) VALUES
  ('550e8400-e29b-41d4-a716-446655440020', '+910000000000', 'Rajesh Agro Store', 'user', 'North Delhi', true),
  ('550e8400-e29b-41d4-a716-446655440021', '+911111111111', 'Sharma Seeds', 'user', 'South Delhi', true),
  ('550e8400-e29b-41d4-a716-446655440022', '+912222222222', 'Green Valley Farm', 'user', 'North Delhi', true)
ON CONFLICT (phone) DO NOTHING;

INSERT INTO products (id, name, slug, description, category_id, price, unit, stock, sku, created_by) VALUES
  ('550e8400-e29b-41d4-a716-446655440100', 'Chlorpyrifos 20% EC', 'chlorpyrifos-20-ec', 'Effective broad-spectrum insecticide for controlling various pests in crops.', '550e8400-e29b-41d4-a716-446655440001', 450.00, '500ml', 25, 'CHLO-20-500', '550e8400-e29b-41d4-a716-446655440000'),
  ('550e8400-e29b-41d4-a716-446655440101', 'Glyphosate 41% SL', 'glyphosate-41-sl', 'Non-selective systemic herbicide for effective weed control.', '550e8400-e29b-41d4-a716-446655440002', 320.00, '1L', 8, 'GLYP-41-1L', '550e8400-e29b-41d4-a716-446655440000'),
  ('550e8400-e29b-41d4-a716-446655440102', 'Mancozeb 75% WP', 'mancozeb-75-wp', 'Protective fungicide for prevention and control of fungal diseases.', '550e8400-e29b-41d4-a716-446655440003', 280.00, '1kg', 15, 'MANC-75-1KG', '550e8400-e29b-41d4-a716-446655440000'),
  ('550e8400-e29b-41d4-a716-446655440103', 'Imidacloprid 17.8% SL', 'imidacloprid-178-sl', 'Systemic insecticide with excellent residual activity.', '550e8400-e29b-41d4-a716-446655440001', 380.00, '250ml', 3, 'IMID-178-250', '550e8400-e29b-41d4-a716-446655440000'),
  ('550e8400-e29b-41d4-a716-446655440104', 'Atrazine 50% WP', 'atrazine-50-wp', 'Pre and post-emergence herbicide for selective weed control.', '550e8400-e29b-41d4-a716-446655440002', 240.00, '1kg', 12, 'ATRA-50-1KG', '550e8400-e29b-41d4-a716-446655440000'),
  ('550e8400-e29b-41d4-a716-446655440105', 'Cypermethrin 10% EC', 'cypermethrin-10-ec', 'Synthetic pyrethroid insecticide with quick knockdown effect.', '550e8400-e29b-41d4-a716-446655440001', 520.00, '1L', 18, 'CYPER-10-1L', '550e8400-e29b-41d4-a716-446655440000'),
  ('550e8400-e29b-41d4-a716-446655440106', 'Carbendazim 50% WP', 'carbendazim-50-wp', 'Systemic fungicide for seed treatment and foliar application.', '550e8400-e29b-41d4-a716-446655440003', 350.00, '500g', 6, 'CARB-50-500G', '550e8400-e29b-41d4-a716-446655440000'),
  ('550e8400-e29b-41d4-a716-446655440107', 'Thiamethoxam 25% WG', 'thiamethoxam-25-wg', 'Water dispersible granule insecticide with systemic and contact action.', '550e8400-e29b-41d4-a716-446655440001', 680.00, '100g', 22, 'THIA-25-100G', '550e8400-e29b-41d4-a716-446655440000')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
  ('550e8400-e29b-41d4-a716-446655440100', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Chlorpyrifos 20% EC', true, 1),
  ('550e8400-e29b-41d4-a716-446655440101', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Glyphosate 41% SL', true, 1),
  ('550e8400-e29b-41d4-a716-446655440102', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Mancozeb 75% WP', true, 1),
  ('550e8400-e29b-41d4-a716-446655440103', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Imidacloprid 17.8% SL', true, 1),
  ('550e8400-e29b-41d4-a716-446655440104', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Atrazine 50% WP', true, 1),
  ('550e8400-e29b-41d4-a716-446655440105', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Cypermethrin 10% EC', true, 1),
  ('550e8400-e29b-41d4-a716-446655440106', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Carbendazim 50% WP', true, 1),
  ('550e8400-e29b-41d4-a716-446655440107', 'https://floralwhite-squirrel-804049.hostingersite.com/shivank.jpeg', 'Thiamethoxam 25% WG', true, 1);

INSERT INTO orders (id, order_number, user_id, admin_id, status, subtotal, tax_amount, total_amount, delivery_otp, created_at) VALUES
  ('550e8400-e29b-41d4-a716-446655440200', 'ORD001', '550e8400-e29b-41d4-a716-446655440020', '550e8400-e29b-41d4-a716-446655440010', 'DELIVERED', 2300.00, 414.00, 2714.00, '1234', '2024-01-15 10:30:00+00'),
  ('550e8400-e29b-41d4-a716-446655440201', 'ORD002', '550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440011', 'OUT_FOR_DELIVERY', 1600.00, 288.00, 1888.00, '5678', '2024-01-16 14:20:00+00'),
  ('550e8400-e29b-41d4-a716-446655440202', 'ORD003', '550e8400-e29b-41d4-a716-446655440020', '550e8400-e29b-41d4-a716-446655440010', 'CONFIRMED', 760.00, 136.80, 896.80, '9012', '2024-01-17 09:15:00+00')
ON CONFLICT (order_number) DO NOTHING;

INSERT INTO order_items (order_id, product_id, product_name, product_sku, quantity, unit_price)
SELECT '550e8400-e29b-41d4-a716-446655440200', '550e8400-e29b-41d4-a716-446655440100', 'Chlorpyrifos 20% EC', 'CHLO-20-500', 2, 450.00
WHERE NOT EXISTS (SELECT 1 FROM order_items WHERE order_id = '550e8400-e29b-41d4-a716-446655440200' AND product_id = '550e8400-e29b-41d4-a716-446655440100');

INSERT INTO order_items (order_id, product_id, product_name, product_sku, quantity, unit_price)
SELECT '550e8400-e29b-41d4-a716-446655440200', '550e8400-e29b-41d4-a716-446655440102', 'Mancozeb 75% WP', 'MANC-75-1KG', 5, 280.00
WHERE NOT EXISTS (SELECT 1 FROM order_items WHERE order_id = '550e8400-e29b-41d4-a716-446655440200' AND product_id = '550e8400-e29b-41d4-a716-446655440102');

INSERT INTO order_items (order_id, product_id, product_name, product_sku, quantity, unit_price)
SELECT '550e8400-e29b-41d4-a716-446655440201', '550e8400-e29b-41d4-a716-446655440101', 'Glyphosate 41% SL', 'GLYP-41-1L', 5, 320.00
WHERE NOT EXISTS (SELECT 1 FROM order_items WHERE order_id = '550e8400-e29b-41d4-a716-446655440201' AND product_id = '550e8400-e29b-41d4-a716-446655440101');

INSERT INTO order_items (order_id, product_id, product_name, product_sku, quantity, unit_price)
SELECT '550e8400-e29b-41d4-a716-446655440202', '550e8400-e29b-41d4-a716-446655440103', 'Imidacloprid 17.8% SL', 'IMID-178-250', 2, 380.00
WHERE NOT EXISTS (SELECT 1 FROM order_items WHERE order_id = '550e8400-e29b-41d4-a716-446655440202' AND product_id = '550e8400-e29b-41d4-a716-446655440103');

INSERT INTO carts (id, user_id) VALUES
  ('550e8400-e29b-41d4-a716-446655440300', '550e8400-e29b-41d4-a716-446655440020'),
  ('550e8400-e29b-41d4-a716-446655440301', '550e8400-e29b-41d4-a716-446655440021')
ON CONFLICT (id) DO NOTHING;

INSERT INTO cart_items (cart_id, product_id, quantity) VALUES
  ('550e8400-e29b-41d4-a716-446655440300', '550e8400-e29b-41d4-a716-446655440100', 1),
  ('550e8400-e29b-41d4-a716-446655440300', '550e8400-e29b-41d4-a716-446655440105', 2),
  ('550e8400-e29b-41d4-a716-446655440301', '550e8400-e29b-41d4-a716-446655440101', 3);

INSERT INTO transactions (order_id, amount, method, status, gateway_reference, type, user_id, transaction_id) VALUES
  ('550e8400-e29b-41d4-a716-446655440200', 2714.00, 'cash', 'completed', 'TXN001', 'payment', '550e8400-e29b-41d4-a716-446655440020', 'TXN001'),
  ('550e8400-e29b-41d4-a716-446655440201', 1888.00, 'upi', 'pending', 'TXN002', 'payment', '550e8400-e29b-41d4-a716-446655440021', 'TXN002'),
  ('550e8400-e29b-41d4-a716-446655440202', 896.80, 'cash', 'pending', 'TXN003', 'payment', '550e8400-e29b-41d4-a716-446655440020', 'TXN003')
ON CONFLICT (transaction_id) DO NOTHING;

-- =====================================================
-- 014: Add password to users
-- =====================================================
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);

-- =====================================================
-- 015: Create user_zone_join table
-- =====================================================
CREATE TABLE IF NOT EXISTS user_zone_join (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  zone_id UUID NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, zone_id)
);

CREATE INDEX IF NOT EXISTS idx_user_zone_join_user_id ON user_zone_join(user_id);
CREATE INDEX IF NOT EXISTS idx_user_zone_join_zone_id ON user_zone_join(zone_id);

ALTER TABLE users DROP COLUMN IF EXISTS zone;

DROP TRIGGER IF EXISTS update_user_zone_join_updated_at ON user_zone_join;
CREATE TRIGGER update_user_zone_join_updated_at 
    BEFORE UPDATE ON user_zone_join 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 016: Add demo passwords
-- =====================================================
UPDATE users SET password_hash = '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBdXfs2opQjuhW' 
WHERE phone IN ('+919999999999', '+919876543220', '+919876543221', '+910000000000', '+911111111111', '+912222222222');

-- =====================================================
-- 017: Add email and addresses
-- =====================================================
ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(255);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

CREATE TABLE IF NOT EXISTS addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  street TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  pincode VARCHAR(10),
  landmark TEXT,
  is_primary BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_addresses_user_id ON addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_addresses_primary ON addresses(user_id, is_primary);

DROP TRIGGER IF EXISTS update_addresses_updated_at ON addresses;
CREATE TRIGGER update_addresses_updated_at 
    BEFORE UPDATE ON addresses 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 018: Create coupons table
-- =====================================================
CREATE TABLE IF NOT EXISTS coupons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('PERCENTAGE', 'FIXED')),
  discount_value DECIMAL(10,2) NOT NULL CHECK (discount_value > 0),
  min_order_amount DECIMAL(10,2) DEFAULT 0,
  max_discount_amount DECIMAL(10,2),
  usage_limit INTEGER,
  used_count INTEGER DEFAULT 0,
  valid_from TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  valid_until TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code);
CREATE INDEX IF NOT EXISTS idx_coupons_is_active ON coupons(is_active);
CREATE INDEX IF NOT EXISTS idx_coupons_valid_from ON coupons(valid_from);
CREATE INDEX IF NOT EXISTS idx_coupons_valid_until ON coupons(valid_until);

ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS update_coupons_updated_at ON coupons;
CREATE TRIGGER update_coupons_updated_at 
  BEFORE UPDATE ON coupons 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add coupon fields to orders
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='orders' AND column_name='coupon_id') THEN
    ALTER TABLE orders ADD COLUMN coupon_id UUID REFERENCES coupons(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='orders' AND column_name='coupon_code') THEN
    ALTER TABLE orders ADD COLUMN coupon_code VARCHAR(50);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='orders' AND column_name='discount_amount') THEN
    ALTER TABLE orders ADD COLUMN discount_amount DECIMAL(10,2) DEFAULT 0 CHECK (discount_amount >= 0);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_orders_coupon_id ON orders(coupon_id);

INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, is_active, created_by)
VALUES (
  'NEW10',
  '10% off for new customers',
  'PERCENTAGE',
  10.00,
  0,
  true,
  (SELECT id FROM users WHERE role = 'superadmin' LIMIT 1)
) ON CONFLICT (code) DO NOTHING;

-- =====================================================
-- 019: Create app_settings table
-- =====================================================
CREATE TABLE IF NOT EXISTS app_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_app_settings_key ON app_settings(key);
CREATE INDEX IF NOT EXISTS idx_app_settings_category ON app_settings(category);
CREATE INDEX IF NOT EXISTS idx_app_settings_is_active ON app_settings(is_active);

CREATE OR REPLACE FUNCTION update_app_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS app_settings_updated_at ON app_settings;
CREATE TRIGGER app_settings_updated_at
  BEFORE UPDATE ON app_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_app_settings_updated_at();

INSERT INTO app_settings (key, value, category, description) VALUES
  ('sale_banner', '{"text": "Welcome to Green Goal Crop Science", "backgroundColor": "#10b981", "textColor": "#ffffff", "showIcon": true}', 'banner', 'Main sale banner displayed on homepage'),
  ('min_order_amount', '{"amount": 500, "currency": "INR"}', 'business', 'Minimum order amount required for checkout'),
  ('maintenance_mode', '{"enabled": false, "message": "We are currently under maintenance. Please check back soon."}', 'system', 'Enable/disable maintenance mode')
ON CONFLICT (key) DO NOTHING;

-- =====================================================
-- Add RLS policies to allow anon access (for API)
-- =====================================================
CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON users FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous update access" ON users FOR UPDATE USING (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON categories FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON categories FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous update access" ON categories FOR UPDATE USING (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON products FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON products FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous update access" ON products FOR UPDATE USING (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON product_images FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON product_images FOR INSERT WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON carts FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON carts FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous update access" ON carts FOR UPDATE USING (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON cart_items FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON cart_items FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous update access" ON cart_items FOR UPDATE USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous delete access" ON cart_items FOR DELETE USING (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON orders FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous update access" ON orders FOR UPDATE USING (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON order_items FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON order_items FOR INSERT WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON transactions FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON transactions FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous update access" ON transactions FOR UPDATE USING (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON otp_codes FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON otp_codes FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous update access" ON otp_codes FOR UPDATE USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous delete access" ON otp_codes FOR DELETE USING (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON zones FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON zones FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous update access" ON zones FOR UPDATE USING (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON admin_zones FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON admin_zones FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous delete access" ON admin_zones FOR DELETE USING (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON user_zone_join FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON user_zone_join FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous update access" ON user_zone_join FOR UPDATE USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous delete access" ON user_zone_join FOR DELETE USING (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON addresses FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON addresses FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous update access" ON addresses FOR UPDATE USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous delete access" ON addresses FOR DELETE USING (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON coupons FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON coupons FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous update access" ON coupons FOR UPDATE USING (true);

CREATE POLICY IF NOT EXISTS "Allow anonymous read access" ON app_settings FOR SELECT USING (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous insert access" ON app_settings FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anonymous update access" ON app_settings FOR UPDATE USING (true);

-- =====================================================
-- Done! All migrations applied.
-- =====================================================
