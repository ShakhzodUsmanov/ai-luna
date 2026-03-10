const { pool } = require('../db');

<<<<<<< ours
<<<<<<< ours
async function getFlightsByRouteAndDates({ origin, destination, dates, airline }) {
  if (!dates.length) return [];
=======
=======
>>>>>>> theirs
async function getFlightsByRouteAndDates({ origin, destination, dates, airline, limit, offset }) {
  if (!dates.length) {
    return { rows: [], total: 0 };
  }
<<<<<<< ours
>>>>>>> theirs
=======
>>>>>>> theirs

  const values = [origin, destination, dates];
  let airlineClause = '';
  if (airline) {
    values.push(airline);
    airlineClause = ` AND airline = $${values.length}`;
  }

<<<<<<< ours
<<<<<<< ours
  const query = `
=======
=======
>>>>>>> theirs
  const baseWhere = `
    FROM flights
    WHERE origin = $1
      AND destination = $2
      AND date = ANY($3::date[])
      ${airlineClause}
  `;

  const totalQuery = `SELECT COUNT(*)::int AS total ${baseWhere}`;
  const { rows: totalRows } = await pool.query(totalQuery, values);
  const total = totalRows[0]?.total || 0;

  values.push(limit, offset);
  const pagedQuery = `
<<<<<<< ours
>>>>>>> theirs
=======
>>>>>>> theirs
    SELECT
      date::text AS date,
      airline,
      flight_number,
      departure_time,
      arrival_time,
      price
<<<<<<< ours
<<<<<<< ours
    FROM flights
    WHERE origin = $1
      AND destination = $2
      AND date = ANY($3::date[])
      ${airlineClause}
    ORDER BY date, price ASC
  `;

  const { rows } = await pool.query(query, values);
  return rows;
=======
=======
>>>>>>> theirs
    ${baseWhere}
    ORDER BY date, price ASC
    LIMIT $${values.length - 1}
    OFFSET $${values.length}
  `;

  const { rows } = await pool.query(pagedQuery, values);
  return { rows, total };
<<<<<<< ours
>>>>>>> theirs
=======
>>>>>>> theirs
}

async function getCachedDates({ origin, destination, dates }) {
  if (!dates.length) return new Set();

  const query = `
<<<<<<< ours
<<<<<<< ours
    SELECT DISTINCT date::text AS date
    FROM flights
=======
    SELECT date::text AS date
    FROM flight_search_cache
>>>>>>> theirs
=======
    SELECT date::text AS date
    FROM flight_search_cache
>>>>>>> theirs
    WHERE origin = $1
      AND destination = $2
      AND date = ANY($3::date[])
  `;

  const { rows } = await pool.query(query, [origin, destination, dates]);
  return new Set(rows.map((row) => row.date));
}

<<<<<<< ours
<<<<<<< ours
=======
=======
>>>>>>> theirs
async function markDatesAsFetched({ origin, destination, dates }) {
  if (!dates.length) return;

  const query = `
    INSERT INTO flight_search_cache (origin, destination, date, last_fetched_at)
    SELECT $1, $2, unnest($3::date[]), NOW()
    ON CONFLICT (origin, destination, date)
    DO UPDATE SET last_fetched_at = EXCLUDED.last_fetched_at
  `;

  await pool.query(query, [origin, destination, dates]);
}

<<<<<<< ours
>>>>>>> theirs
=======
>>>>>>> theirs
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

module.exports = {
  getFlightsByRouteAndDates,
  getCachedDates,
<<<<<<< ours
<<<<<<< ours
=======
  markDatesAsFetched,
>>>>>>> theirs
=======
  markDatesAsFetched,
>>>>>>> theirs
  saveFlights
};
