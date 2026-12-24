ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending'
  CHECK (status IN ('pending', 'paid', 'fulfilled'));
