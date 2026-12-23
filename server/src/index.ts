import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { InputError } from './errors';
import { buildAstroReport } from './services/reportEngine';
import type { BirthInput } from './types/astro';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const port = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json());

function isBirthInput(body: unknown): body is BirthInput {
  if (!body || typeof body !== 'object') return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.date === 'string' &&
    typeof b.time === 'string' &&
    typeof b.lat === 'number' &&
    Math.abs(b.lat) <= 90 &&
    typeof b.lng === 'number' &&
    Math.abs(b.lng) <= 180 &&
    (typeof b.timezone === 'string' || typeof b.timezone === 'number') &&
    (b.transitDate === undefined || typeof b.transitDate === 'string')
  );
}

app.post('/api/astro/report', async (req, res) => {
  if (!isBirthInput(req.body)) {
    res.status(400).json({
      error: 'Invalid BirthInput. Required: date, time, lat, lng, timezone; optional transitDate.',
    });
    return;
  }
  try {
    const report = await buildAstroReport(req.body);
    res.json(report);
  } catch (err) {
    if (err instanceof InputError) {
      res.status(400).json({ error: err.message });
      return;
    }
    console.error(err);
    const message = err instanceof Error ? err.message : 'Failed to build report';
    res.status(500).json({ error: message });
  }
});

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.listen(port, () => {
  console.log(`Astro Jyotish API listening on http://localhost:${port}`);
});
