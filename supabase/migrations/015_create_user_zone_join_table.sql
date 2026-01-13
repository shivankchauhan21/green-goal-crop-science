-- Create user_zone_join table
CREATE TABLE user_zone_join (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  zone_id UUID NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, zone_id)
);

-- Create indexes for better performance
CREATE INDEX idx_user_zone_join_user_id ON user_zone_join(user_id);
CREATE INDEX idx_user_zone_join_zone_id ON user_zone_join(zone_id);

-- Remove zone column from users table
ALTER TABLE users DROP COLUMN IF EXISTS zone;

-- Add trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_user_zone_join_updated_at 
    BEFORE UPDATE ON user_zone_join 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();