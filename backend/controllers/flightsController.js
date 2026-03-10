const { generateDatesInMonth, isValidMonth } = require('../utils/dateUtils');
const { parsePagination } = require('../utils/pagination');
const { searchFlightOffers } = require('../services/amadeusService');
const {
  getFlightsByRouteAndDates,
  getCachedDates,
  saveFlights,
  markDatesAsCached
} = require('../services/flightsService');

function toFlightResponse(row) {
  return {
    date: row.date,
    airline: row.airline,
    flight_number: row.flight_number,
    departure: new Date(row.departure_time).toISOString(),
    arrival: new Date(row.arrival_time).toISOString(),
    price: Number(row.price)
  };
}

async function getFlights(req, res, next) {
  try {
    const origin = String(req.query.from || '').toUpperCase();
    const destination = String(req.query.to || '').toUpperCase();
    const month = String(req.query.month || '');
    const airlineFilter = req.query.airline ? String(req.query.airline).toUpperCase() : null;

    if (!/^[A-Z]{3}$/.test(origin) || !/^[A-Z]{3}$/.test(destination)) {
      return res.status(400).json({ error: 'Invalid from/to IATA code. Expected 3 letters.' });
    }

    if (!isValidMonth(month)) {
      return res.status(400).json({ error: 'Invalid month format. Expected YYYY-MM.' });
    }

    const dates = generateDatesInMonth(month);
    const cachedDates = await getCachedDates({ origin, destination, dates });

    const missingDates = dates.filter((date) => !cachedDates.has(date));
    const fetchedFlights = [];

    for (const departureDate of missingDates) {
      const offers = await searchFlightOffers({
        origin,
        destination,
        departureDate
      });
      fetchedFlights.push(...offers);
    }

    if (fetchedFlights.length) {
      await saveFlights(fetchedFlights);
    }

    if (missingDates.length) {
      await markDatesAsCached({
        origin,
        destination,
        dates: missingDates
      });
    }

    const allRows = await getFlightsByRouteAndDates({
      origin,
      destination,
      dates,
      airline: airlineFilter
    });

    const { page, limit, offset } = parsePagination(req.query);
    const total = allRows.length;
    const pageRows = allRows.slice(offset, offset + limit).map(toFlightResponse);

    return res.json({
      data: pageRows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(Math.ceil(total / limit), 1)
      },
      meta: {
        origin,
        destination,
        month,
        fetchedDates: missingDates.length,
        cachedDates: cachedDates.size
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getFlights
};
