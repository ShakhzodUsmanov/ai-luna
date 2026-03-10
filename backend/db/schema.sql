CREATE TABLE IF NOT EXISTS flights (
  id BIGSERIAL PRIMARY KEY,
  origin CHAR(3) NOT NULL,
  destination CHAR(3) NOT NULL,
  date DATE NOT NULL,
  airline VARCHAR(8) NOT NULL,
  flight_number VARCHAR(20) NOT NULL,
  departure_time TIMESTAMPTZ NOT NULL,
  arrival_time TIMESTAMPTZ NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (origin, destination, date, airline, flight_number, departure_time, arrival_time)
);

<<<<<<< ours
<<<<<<< ours
CREATE INDEX IF NOT EXISTS idx_flights_route_date ON flights (origin, destination, date);
CREATE INDEX IF NOT EXISTS idx_flights_airline ON flights (airline);
=======
=======
>>>>>>> theirs
CREATE TABLE IF NOT EXISTS flight_search_cache (
  id BIGSERIAL PRIMARY KEY,
  origin CHAR(3) NOT NULL,
  destination CHAR(3) NOT NULL,
  date DATE NOT NULL,
  last_fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (origin, destination, date)
);

CREATE INDEX IF NOT EXISTS idx_flights_route_date ON flights (origin, destination, date);
CREATE INDEX IF NOT EXISTS idx_flights_airline ON flights (airline);
CREATE INDEX IF NOT EXISTS idx_search_cache_route_date ON flight_search_cache (origin, destination, date);
<<<<<<< ours
>>>>>>> theirs
=======
>>>>>>> theirs
