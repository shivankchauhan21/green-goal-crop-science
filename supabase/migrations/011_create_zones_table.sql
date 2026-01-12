-- Create zones table
CREATE TABLE zones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create admin_zones junction table for many-to-many relationship
CREATE TABLE admin_zones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  zone_id UUID NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(admin_id, zone_id)
);

-- Indexes
CREATE INDEX idx_zones_name ON zones(name);
CREATE INDEX idx_zones_is_active ON zones(is_active);
CREATE INDEX idx_admin_zones_admin_id ON admin_zones(admin_id);
CREATE INDEX idx_admin_zones_zone_id ON admin_zones(zone_id);

-- RLS
ALTER TABLE zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_zones ENABLE ROW LEVEL SECURITY;

-- Update trigger for zones
CREATE TRIGGER update_zones_updated_at 
  BEFORE UPDATE ON zones 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default zones
INSERT INTO zones (name, description) VALUES
  ('North Delhi', 'Northern region of Delhi'),
  ('South Delhi', 'Southern region of Delhi'),
  ('Central Delhi', 'Central region of Delhi'),
  ('East Delhi', 'Eastern region of Delhi'),
  ('West Delhi', 'Western region of Delhi');