import { useEffect, useState, type FormEvent } from 'react';
import type { BirthInput } from '../types/astro';
import { Box, Button, MenuItem, Stack, TextField, Typography } from '../ui';

export interface BirthFormValues {
  date: string;
  time: string;
  lat: number;
  lng: number;
  timezone: string;
  transitDate: string;
}

interface CityPreset {
  name: string;
  lat: number;
  lng: number;
  timezone: string;
}

const CITIES: CityPreset[] = [
  { name: 'Mumbai', lat: 19.076, lng: 72.8777, timezone: 'Asia/Kolkata' },
  { name: 'Delhi', lat: 28.6139, lng: 77.209, timezone: 'Asia/Kolkata' },
  { name: 'Pune', lat: 18.5204, lng: 73.8567, timezone: 'Asia/Kolkata' },
  { name: 'Munich', lat: 48.1351, lng: 11.582, timezone: 'Europe/Berlin' },
  { name: 'London', lat: 51.5074, lng: -0.1278, timezone: 'Europe/London' },
  { name: 'New York', lat: 40.7128, lng: -74.006, timezone: 'America/New_York' },
];

const STORAGE_KEY = 'astro-jyotish-birth';

const today = (): string => new Date().toISOString().slice(0, 10);

const DEFAULTS: BirthFormValues = {
  date: '1990-01-15',
  time: '10:30',
  lat: 19.076,
  lng: 72.8777,
  timezone: 'Asia/Kolkata',
  transitDate: today(),
};

function loadStored(): BirthFormValues {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS, transitDate: today() };
    const parsed = JSON.parse(raw) as Partial<BirthFormValues>;
    return {
      date: parsed.date ?? DEFAULTS.date,
      time: parsed.time ?? DEFAULTS.time,
      lat: typeof parsed.lat === 'number' ? parsed.lat : DEFAULTS.lat,
      lng: typeof parsed.lng === 'number' ? parsed.lng : DEFAULTS.lng,
      timezone: parsed.timezone ?? DEFAULTS.timezone,
      transitDate: parsed.transitDate || today(),
    };
  } catch {
    return { ...DEFAULTS, transitDate: today() };
  }
}

interface BirthFormProps {
  loading?: boolean;
  onSubmit: (input: BirthInput) => void;
}

export default function BirthForm({ loading = false, onSubmit }: BirthFormProps) {
  const [values, setValues] = useState<BirthFormValues>(DEFAULTS);
  const [city, setCity] = useState('Mumbai');

  useEffect(() => {
    const stored = loadStored();
    setValues(stored);
    const match = CITIES.find(
      (c) =>
        Math.abs(c.lat - stored.lat) < 0.05 &&
        Math.abs(c.lng - stored.lng) < 0.05 &&
        c.timezone === stored.timezone,
    );
    setCity(match?.name ?? 'Mumbai');
  }, []);

  const update = (patch: Partial<BirthFormValues>) => {
    setValues((prev) => ({ ...prev, ...patch }));
  };

  const applyCity = (name: string) => {
    setCity(name);
    const preset = CITIES.find((c) => c.name === name);
    if (!preset) return;
    update({ lat: preset.lat, lng: preset.lng, timezone: preset.timezone });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
    const input: BirthInput = {
      date: values.date,
      time: values.time,
      lat: Number(values.lat),
      lng: Number(values.lng),
      timezone: values.timezone,
    };
    if (values.transitDate) input.transitDate = values.transitDate;
    onSubmit(input);
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Stack spacing={2}>
        <Typography variant="h6">Birth details</Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' },
            gap: 2,
          }}
        >
          <TextField
            select
            label="City preset"
            value={city}
            onChange={(e) => applyCity(e.target.value)}
          >
            {CITIES.map((c) => (
              <MenuItem key={c.name} value={c.name}>
                {c.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Birth date"
            type="date"
            value={values.date}
            onChange={(e) => update({ date: e.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
            required
          />
          <TextField
            label="Birth time"
            type="time"
            value={values.time}
            onChange={(e) => update({ time: e.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
            required
          />
          <TextField
            label="Latitude"
            type="number"
            value={values.lat}
            onChange={(e) => update({ lat: Number(e.target.value) })}
            required
          />
          <TextField
            label="Longitude"
            type="number"
            value={values.lng}
            onChange={(e) => update({ lng: Number(e.target.value) })}
            required
          />
          <TextField
            label="Timezone"
            value={values.timezone}
            onChange={(e) => update({ timezone: e.target.value })}
            helperText="IANA name (Asia/Kolkata) or offset (5.5)"
            required
          />
          <TextField
            label="Transit date"
            type="date"
            value={values.transitDate}
            onChange={(e) => update({ transitDate: e.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
            helperText="Defaults to today; pick past or future Gochar"
          />
        </Box>
        <Box>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Calculating…' : 'Generate natal & transit report'}
          </Button>
        </Box>
      </Stack>
    </Box>
  );
}
