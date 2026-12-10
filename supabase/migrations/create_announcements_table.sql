-- Create announcements table
CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'warning', 'success', 'error')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  starts_at TIMESTAMP WITH TIME ZONE,
  ends_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries on active announcements
CREATE INDEX IF NOT EXISTS idx_announcements_active ON announcements (is_active);
CREATE INDEX IF NOT EXISTS idx_announcements_dates ON announcements (starts_at, ends_at);

-- Enable RLS (Row Level Security) - disabled for now, can be enabled later if needed
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations (can be refined later)
CREATE POLICY "Allow all operations on announcements" ON announcements
  FOR ALL
  USING (true)
  WITH CHECK (true);
