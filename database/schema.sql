CREATE TABLE IF NOT EXISTS items (
  id SERIAL PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE,
  category VARCHAR(20) NOT NULL CHECK (category IN ('standard', 'pro', 'vip')),
  price INTEGER NOT NULL CHECK (price > 0),
  cpu VARCHAR(80) NOT NULL,
  gpu VARCHAR(80) NOT NULL,
  monitor VARCHAR(80) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS requests (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  request_date DATE NOT NULL,
  start_time TIME NOT NULL,
  seat VARCHAR(2) NOT NULL CHECK (seat ~ '^[A-D][1-6]$'),
  pack VARCHAR(60) NOT NULL,
  student BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (seat, request_date, start_time)
);
