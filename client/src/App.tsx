import { useState } from 'react';
import BirthForm from './components/BirthForm';
import NorthIndianChart from './components/NorthIndianChart';
import type {
  AstroReportResponse,
  BirthInput,
  PlanetPosition,
} from './types/astro';
import {
  Alert,
  Box,
  CircularProgress,
  Container,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from './ui';

const API_URL = 'http://localhost:4000/api/astro/report';

/** Cuts off rather than rounds, so 29°59′ never shows as the next sign. */
function formatDegree(degree: number): string {
  const minutes = Math.floor(degree * 60);
  return `${Math.floor(minutes / 60)}°${String(minutes % 60).padStart(2, '0')}′`;
}

function describe(p: PlanetPosition): string {
  return `${p.signName} ${formatDegree(p.degree)}${p.isRetrograde ? ' (R)' : ''}`;
}

export default function App() {
  const [report, setReport] = useState<AstroReportResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (input: BirthInput) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || `Request failed (${res.status})`);
      }
      const data = (await res.json()) as AstroReportResponse;
      setReport(data);
    } catch (err) {
      setReport(null);
      setError(err instanceof Error ? err.message : 'Could not reach the astrology API');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ py: { xs: 2, md: 4 } }}>
      <Container maxWidth="lg">
        <Stack spacing={3}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Jyotish Natal & Transit
            </Typography>
            <Typography color="text.secondary">
              Vedic D1 kundli with Gochar from Chandra, calculated with Swiss Ephemeris.
            </Typography>
          </Box>

          {error ? <Alert severity="error">{error}</Alert> : null}

          <Paper sx={{ p: { xs: 2, md: 3 } }}>
            <BirthForm loading={loading} onSubmit={handleSubmit} />
          </Paper>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress />
            </Box>
          ) : null}

          {report && !loading ? (
            <>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                  gap: 3,
                }}
              >
                <Paper sx={{ p: 2 }}>
                  <NorthIndianChart
                    ascendantSign={report.natal.ascendant.sign}
                    planets={report.natal.planets}
                    title="Natal Chart (D1)"
                  />
                </Paper>
                <Paper sx={{ p: 2 }}>
                  <NorthIndianChart
                    ascendantSign={report.transit.ascendant.sign}
                    planets={report.transit.planets}
                    title={`Transit Chart (Gochar) · ${report.transit.date}, ${report.transit.time}`}
                  />
                </Paper>
              </Box>

              <Typography variant="body2" color="text.secondary">
                Ayanamsa: {report.settings.ayanamsa} ({formatDegree(report.natal.ayanamsaDegrees)} at birth) ·
                Rahu/Ketu: {report.settings.node} node · Houses: whole sign · Birth in UTC:{' '}
                {report.natal.utc.slice(0, 19).replace('T', ' ')}
              </Typography>

              <Paper sx={{ overflow: 'auto' }}>
                <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
                  Natal vs transit
                </Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Planet</TableCell>
                      <TableCell>Natal position</TableCell>
                      <TableCell>House</TableCell>
                      <TableCell>Nakshatra (pada)</TableCell>
                      <TableCell>Dignity</TableCell>
                      <TableCell>Transit position</TableCell>
                      <TableCell>From Moon</TableCell>
                      <TableCell>From Lagna</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {[report.natal.ascendant, ...report.natal.planets].map((natal) => {
                      const transit = report.transit.planets.find((p) => p.planet === natal.planet);
                      const gochar = report.gochar.find((g) => g.planet === natal.planet);
                      return (
                        <TableRow key={natal.planet}>
                          <TableCell>{natal.planet}</TableCell>
                          <TableCell>{describe(natal)}</TableCell>
                          <TableCell>{natal.house}</TableCell>
                          <TableCell>
                            {natal.nakshatra} ({natal.pada})
                          </TableCell>
                          <TableCell>{natal.dignity ?? '—'}</TableCell>
                          <TableCell>{transit ? describe(transit) : '—'}</TableCell>
                          <TableCell>{gochar?.houseFromMoon ?? '—'}</TableCell>
                          <TableCell>{gochar?.houseFromLagna ?? '—'}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Paper>

              <Paper sx={{ p: { xs: 2, md: 3 } }}>
                <Typography variant="h6">Interpretations</Typography>
                <Typography variant="body2" color="text.secondary">
                  No entries yet. Only rules you add from your own books will appear here.
                </Typography>
              </Paper>
            </>
          ) : null}
        </Stack>
      </Container>
    </Box>
  );
}
