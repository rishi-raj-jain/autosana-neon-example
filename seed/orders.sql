INSERT INTO orders (id, customer_name, item, amount_cents, created_at) VALUES
  ('6f1c2a3e-1111-4a7b-9c10-000000000001', 'Alex Lopez', 'Notebook', 1200, '2026-12-01T10:00:00Z'),
  ('6f1c2a3e-1111-4a7b-9c10-000000000002', 'Sam Rivera', 'Desk lamp', 3400, '2026-12-02T10:00:00Z'),
  ('6f1c2a3e-1111-4a7b-9c10-000000000003', 'Priya Nair', 'Water bottle', 1800, '2026-12-03T10:00:00Z')
ON CONFLICT (id) DO NOTHING;
