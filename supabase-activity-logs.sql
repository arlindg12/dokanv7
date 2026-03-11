-- ============================================
-- VERSION CONTROL & ACTIVITY TRACKING SYSTEM
-- Supabase PostgreSQL Migration
-- ============================================

-- Create activity_logs table for comprehensive change tracking
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Entity identification
  entity_type VARCHAR(50) NOT NULL,  -- 'products', 'customers', 'sales', etc.
  entity_id VARCHAR(255) NOT NULL,   -- UUID of the affected record
  
  -- Action details
  action VARCHAR(20) NOT NULL CHECK (action IN ('create', 'update', 'delete', 'restore', 'void')),
  
  -- Data snapshots (JSONB for flexible schema)
  old_data JSONB,                    -- Previous state before change
  new_data JSONB,                    -- New state after change
  changes JSONB,                     -- Specific field changes {field: {old, new}}
  
  -- Version tracking
  version_number INTEGER DEFAULT 1,  -- Incremental version for each entity
  
  -- User information
  user_id VARCHAR(255),              -- ID of user who made the change
  user_name VARCHAR(255),            -- Name of user who made the change
  user_role VARCHAR(50),             -- Role of user (Admin, Manager, etc.)
  
  -- Request context
  ip_address VARCHAR(45),            -- IPv4 or IPv6 address
  user_agent TEXT,                   -- Browser/client info
  
  -- Additional metadata
  description TEXT,                  -- Human-readable description
  notes TEXT,                        -- Additional notes
  
  -- Restoration tracking
  restored_from_id UUID REFERENCES activity_logs(id),  -- If this is a restore, link to original log
  restored_by_id VARCHAR(255),       -- User who performed restore
  restored_by_name VARCHAR(255),     -- Name of user who restored
  restored_at TIMESTAMP WITH TIME ZONE,  -- When the restore happened
  
  -- Branch/location (for multi-branch support)
  branch_id VARCHAR(255),
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_action ON activity_logs(action);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_version ON activity_logs(entity_type, entity_id, version_number);

-- Create composite index for entity history queries
CREATE INDEX IF NOT EXISTS idx_activity_logs_entity_history ON activity_logs(entity_type, entity_id, created_at DESC);

-- Create trigger function to auto-increment version numbers
CREATE OR REPLACE FUNCTION increment_entity_version()
RETURNS TRIGGER AS $$
DECLARE
  next_version INTEGER;
BEGIN
  -- Get the current max version for this entity
  SELECT COALESCE(MAX(version_number), 0) + 1 INTO next_version
  FROM activity_logs
  WHERE entity_type = TG_TABLE_NAME AND entity_id = NEW.id::TEXT;
  
  NEW.version_number := next_version;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add comments for documentation
COMMENT ON TABLE activity_logs IS 'Comprehensive activity log for all entity changes with version control';
COMMENT ON COLUMN activity_logs.entity_type IS 'The type of entity being modified (products, customers, sales, etc.)';
COMMENT ON COLUMN activity_logs.entity_id IS 'The UUID of the entity being modified';
COMMENT ON COLUMN activity_logs.action IS 'The type of action: create, update, delete, restore, void';
COMMENT ON COLUMN activity_logs.old_data IS 'Complete snapshot of data before the change';
COMMENT ON COLUMN activity_logs.new_data IS 'Complete snapshot of data after the change';
COMMENT ON COLUMN activity_logs.changes IS 'Diff of specific changed fields {field: {old, new}}';
COMMENT ON COLUMN activity_logs.version_number IS 'Incremental version number for this entity';
COMMENT ON COLUMN activity_logs.restored_from_id IS 'Reference to original log entry if this is a restore action';

-- Grant permissions (adjust as needed for your Supabase setup)
-- GRANT ALL ON activity_logs TO authenticated;
-- GRANT ALL ON activity_logs TO service_role;

-- ============================================
-- SAMPLE QUERIES FOR TESTING
-- ============================================

-- Get all activity for a specific product
-- SELECT * FROM activity_logs WHERE entity_type = 'products' AND entity_id = 'product-uuid' ORDER BY created_at DESC;

-- Get recent activity by a user
-- SELECT * FROM activity_logs WHERE user_id = 'user-uuid' ORDER BY created_at DESC LIMIT 50;

-- Get specific version of an entity
-- SELECT * FROM activity_logs WHERE entity_type = 'products' AND entity_id = 'product-uuid' AND version_number = 3;

-- Get all delete actions (for audit)
-- SELECT * FROM activity_logs WHERE action = 'delete' ORDER BY created_at DESC;

-- Restore data from a specific version
-- SELECT new_data FROM activity_logs WHERE entity_type = 'products' AND entity_id = 'product-uuid' AND version_number = 2;
