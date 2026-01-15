-- Create app_settings table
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

-- Create index on key for faster lookups
CREATE INDEX idx_app_settings_key ON app_settings(key);

-- Create index on category for filtering
CREATE INDEX idx_app_settings_category ON app_settings(category);

-- Create index on is_active
CREATE INDEX idx_app_settings_is_active ON app_settings(is_active);

-- Add trigger to update updated_at
CREATE OR REPLACE FUNCTION update_app_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER app_settings_updated_at
  BEFORE UPDATE ON app_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_app_settings_updated_at();

-- Insert default settings
INSERT INTO app_settings (key, value, category, description) VALUES
  ('sale_banner', '{"text": "Welcome to Green Goal Crop Science", "backgroundColor": "#10b981", "textColor": "#ffffff", "showIcon": true}', 'banner', 'Main sale banner displayed on homepage'),
  ('min_order_amount', '{"amount": 500, "currency": "INR"}', 'business', 'Minimum order amount required for checkout'),
  ('maintenance_mode', '{"enabled": false, "message": "We are currently under maintenance. Please check back soon."}', 'system', 'Enable/disable maintenance mode');
