-- Stock Adjustments Table
-- Run this SQL in your Supabase SQL Editor to create the stock_adjustments table

CREATE TABLE IF NOT EXISTS stock_adjustments (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  product_name TEXT,
  sku TEXT,
  adjustment_type TEXT NOT NULL, -- 'increase', 'decrease', 'damage', 'adjustment'
  quantity INTEGER NOT NULL, -- positive for increase, negative for decrease
  previous_stock INTEGER DEFAULT 0,
  new_stock INTEGER DEFAULT 0,
  reason TEXT,
  user_id TEXT,
  user_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_stock_adjustments_product_id ON stock_adjustments(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_adjustments_created_at ON stock_adjustments(created_at);

-- Optional: Add foreign key constraint if products table exists
-- ALTER TABLE stock_adjustments
-- ADD CONSTRAINT fk_stock_adjustments_product
-- FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE;
