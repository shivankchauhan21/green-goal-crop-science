-- Create product_images table
CREATE TABLE product_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text VARCHAR(255),
  display_order INTEGER DEFAULT 0,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_product_images_product_id ON product_images(product_id);
CREATE INDEX idx_product_images_display_order ON product_images(display_order);
CREATE INDEX idx_product_images_is_primary ON product_images(is_primary);

-- RLS
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;

-- Ensure only one primary image per product
CREATE UNIQUE INDEX idx_product_images_unique_primary 
  ON product_images(product_id) 
  WHERE is_primary = true;