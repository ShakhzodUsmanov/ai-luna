require('dotenv').config();

const express = require('express');
const rateLimit = require('express-rate-limit');
const flightsRoutes = require('./routes/flightsRoutes');
const { initDb } = require('./db');

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(express.json());

const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60000),
  max: Number(process.env.RATE_LIMIT_MAX_REQUESTS || 60),
  standardHeaders: true,
  legacyHeaders: false
});

app.use(limiter);
app.use('/api', flightsRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  const statusCode = err.response?.status || 500;
  const message = err.response?.data?.errors?.[0]?.detail || err.message || 'Internal server error';

  res.status(statusCode).json({ error: message });
});

async function start() {
  await initDb();
  app.listen(port, () => {
    console.log(`Flight aggregator running on port ${port}`);
  });
}

start().catch((error) => {
  console.error('Unable to start server', error);
  process.exit(1);
});
