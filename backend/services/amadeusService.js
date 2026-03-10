const axios = require('axios');

const authClient = axios.create({
  baseURL: 'https://test.api.amadeus.com'
});

const shoppingClient = axios.create({
  baseURL: 'https://test.api.amadeus.com'
});

let cachedToken = null;
let tokenExpiresAt = 0;

async function getAccessToken() {
  const now = Date.now();
  if (cachedToken && now < tokenExpiresAt - 30000) {
    return cachedToken;
  }

  const apiKey = process.env.AMADEUS_API_KEY;
  const apiSecret = process.env.AMADEUS_API_SECRET;

  if (!apiKey || !apiSecret) {
    throw new Error('AMADEUS_API_KEY and AMADEUS_API_SECRET are required');
  }

  const params = new URLSearchParams();
  params.append('grant_type', 'client_credentials');
  params.append('client_id', apiKey);
  params.append('client_secret', apiSecret);

  const { data } = await authClient.post('/v1/security/oauth2/token', params.toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  });

  cachedToken = data.access_token;
  tokenExpiresAt = now + (data.expires_in || 1800) * 1000;

  return cachedToken;
}

function normalizeOffer(offer, date, origin, destination) {
  const firstItinerary = offer.itineraries?.[0];
  const firstSegment = firstItinerary?.segments?.[0];
  const lastSegment = firstItinerary?.segments?.[firstItinerary.segments.length - 1];

  if (!firstSegment || !lastSegment) {
    return null;
  }

  return {
    origin,
    destination,
    date,
    airline: firstSegment.carrierCode,
    flight_number: `${firstSegment.carrierCode}${firstSegment.number}`,
    departure_time: firstSegment.departure.at,
    arrival_time: lastSegment.arrival.at,
    price: Number(offer.price?.total)
  };
}

async function searchFlightOffers({ origin, destination, departureDate }) {
  const token = await getAccessToken();

  const { data } = await shoppingClient.get('/v2/shopping/flight-offers', {
    headers: {
      Authorization: `Bearer ${token}`
    },
    params: {
      originLocationCode: origin,
      destinationLocationCode: destination,
      departureDate,
      adults: 1,
      currencyCode: 'USD'
    },
    timeout: 20000
  });

  const offers = Array.isArray(data.data) ? data.data : [];

  return offers
    .map((offer) => normalizeOffer(offer, departureDate, origin, destination))
    .filter(Boolean)
    .filter((flight) => Number.isFinite(flight.price));
}

module.exports = {
  searchFlightOffers
};
