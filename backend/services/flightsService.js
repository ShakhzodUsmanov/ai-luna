const { pool } = require('../db');

async function getFlightsByRouteAndDates({ origin, destination, dates, airline }) {
  if (!dates.length) return [];

  const values = [origin, destination, dates];
  let airlineClause = '';
  if (airline) {
    values.push(airline);
    airlineClause = ` AND airline = $${values.length}`;
  }

  const query = `
    SELECT
      date::text AS date,
      airline,
      flight_number,
      departure_time,
      arrival_time,
      price
    FROM flights
    WHERE origin = $1
      AND destination = $2
      AND date = ANY($3::date[])
      ${airlineClause}
    ORDER BY date, price ASC
  `;

  const { rows } = await pool.query(query, values);
  return rows;
}

async function getCachedDates({ origin, destination, dates }) {
  if (!dates.length) return new Set();

  const query = `
    SELECT DISTINCT date::text AS date
    FROM (
      SELECT date
      FROM flights
      WHERE origin = $1
        AND destination = $2
        AND date = ANY($3::date[])
      UNION
      SELECT date
      FROM flight_search_cache
      WHERE origin = $1
        AND destination = $2
        AND date = ANY($3::date[])
    ) AS cached_dates
  `;

  const { rows } = await pool.query(query, [origin, destination, dates]);
  return new Set(rows.map((row) => row.date));
}

async function saveFlights(flights) {
  if (!flights.length) return;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const insertQuery = `
      INSERT INTO flights (
        origin,
        destination,
        date,
        airline,
        flight_number,
        departure_time,
        arrival_time,
        price
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (origin, destination, date, airline, flight_number, departure_time, arrival_time)
      DO UPDATE SET price = EXCLUDED.price
    `;

    for (const flight of flights) {
      await client.query(insertQuery, [
        flight.origin,
        flight.destination,
        flight.date,
        flight.airline,
        flight.flight_number,
        flight.departure_time,
        flight.arrival_time,
        flight.price
      ]);
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function markDatesAsCached({ origin, destination, dates }) {
  if (!dates.length) return;

  const query = `
    INSERT INTO flight_search_cache (origin, destination, date)
    SELECT $1, $2, date_value
    FROM unnest($3::date[]) AS date_value
    ON CONFLICT (origin, destination, date)
    DO UPDATE SET checked_at = NOW()
  `;

  await pool.query(query, [origin, destination, dates]);
}

module.exports = {
  getFlightsByRouteAndDates,
  getCachedDates,
  saveFlights,
  markDatesAsCached
};
