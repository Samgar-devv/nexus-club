INSERT INTO items (name, category, price, cpu, gpu, monitor)
VALUES
  ('Standard A1', 'standard', 600, 'Core i5-13400F', 'RTX 4060 8 ГБ', '24" · 144 Гц'),
  ('Standard A2', 'standard', 600, 'Core i5-13400F', 'RTX 4060 8 ГБ', '24" · 144 Гц'),
  ('Standard B1', 'standard', 600, 'Core i5-13400F', 'RTX 4060 8 ГБ', '24" · 144 Гц'),
  ('Standard B2', 'standard', 600, 'Core i5-13400F', 'RTX 4060 8 ГБ', '24" · 144 Гц'),
  ('Pro C1', 'pro', 900, 'Core i7-13700F', 'RTX 4070 Super 12 ГБ', '27" · 240 Гц'),
  ('Pro C2', 'pro', 900, 'Core i7-13700F', 'RTX 4070 Super 12 ГБ', '27" · 240 Гц'),
  ('Pro C3', 'pro', 900, 'Core i7-13700F', 'RTX 4070 Super 12 ГБ', '27" · 240 Гц'),
  ('VIP D1', 'vip', 1400, 'Ryzen 7 7800X3D', 'RTX 4080 Super 16 ГБ', '27" · 360 Гц'),
  ('VIP D3', 'vip', 1400, 'Ryzen 7 7800X3D', 'RTX 4080 Super 16 ГБ', '27" · 360 Гц'),
  ('VIP D4', 'vip', 1400, 'Ryzen 7 7800X3D', 'RTX 4080 Super 16 ГБ', '27" · 360 Гц')
ON CONFLICT (name) DO NOTHING;
