# Flight Price Aggregator Backend

Production-ready Node.js backend service that aggregates monthly flight prices from the Amadeus Flight Offers Search API and caches results in PostgreSQL.

## Tech Stack

- Node.js
- Express
- Axios
- PostgreSQL

## Project Structure

```text
/backend
  /controllers
  /services
  /routes
  /db
  /utils
server.js
```

## Features

- `GET /api/flights?from=TAS&to=IST&month=2026-05`
- Generates all dates in a month and fetches each day from Amadeus
- Extracts and stores:
  - date
  - airline
  - flight number
  - departure time
  - arrival time
  - price
<<<<<<< ours
<<<<<<< ours
- PostgreSQL-backed caching (reuses previously stored route/date data)
=======
- PostgreSQL-backed caching using `flight_search_cache` (reuses already fetched route/date data, including no-result days)
>>>>>>> theirs
=======
- PostgreSQL-backed caching using `flight_search_cache` (reuses already fetched route/date data, including no-result days)
>>>>>>> theirs
- Rate limiting protection
- Pagination support (`page`, `limit`)
- Airline filtering (`airline=TK`)
- Health endpoint (`GET /health`)

## Environment Variables

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Required:

- `AMADEUS_API_KEY`
- `AMADEUS_API_SECRET`
- `DATABASE_URL`

Optional:

- `PORT` (default `3000`)
- `RATE_LIMIT_WINDOW_MS` (default `60000`)
- `RATE_LIMIT_MAX_REQUESTS` (default `60`)
- `DEFAULT_PAGE_SIZE` (default `20`)
- `MAX_PAGE_SIZE` (default `100`)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Ensure PostgreSQL is running and `DATABASE_URL` is valid.

3. Start the service:

```bash
npm run start
```

<<<<<<< ours
<<<<<<< ours
On startup, the service auto-creates the `flights` table using `db/schema.sql`.
=======
On startup, the service auto-creates the `flights` and `flight_search_cache` tables using `db/schema.sql`.
>>>>>>> theirs
=======
On startup, the service auto-creates the `flights` and `flight_search_cache` tables using `db/schema.sql`.
>>>>>>> theirs

## API Usage

### Monthly prices

```bash
curl "http://localhost:3000/api/flights?from=TAS&to=IST&month=2026-05"
```

### With pagination

```bash
curl "http://localhost:3000/api/flights?from=TAS&to=IST&month=2026-05&page=2&limit=10"
```

### With airline filter

```bash
curl "http://localhost:3000/api/flights?from=TAS&to=IST&month=2026-05&airline=TK"
```

## Response Example

```json
{
  "data": [
    {
      "date": "2026-05-02",
      "airline": "TK",
      "flight_number": "TK369",
      "departure": "2026-05-02T08:35:00.000Z",
      "arrival": "2026-05-02T11:50:00.000Z",
      "price": 185
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  },
  "meta": {
    "origin": "TAS",
    "destination": "IST",
    "month": "2026-05",
    "fetchedDates": 31,
    "cachedDates": 0
  }
}
```
