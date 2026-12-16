import { useState } from 'react';
import BirthForm from './components/BirthForm';
import NorthIndianChart from './components/NorthIndianChart';
import type {
  AstroReportResponse,
  BirthInput,
  PlanetName,
  PlanetPosition,
  TransitIntensity,
} from './types/astro';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Typography,
} from './ui';

const API_URL = 'http://localhost:4000/api/astro/report';

const GRAHAS: PlanetName[] = [
  'Sun',
  'Moon',
  'Mars',
  'Mercury',
  'Jupiter',
  'Venus',
  'Saturn',
  'Rahu',
  'Ketu',
];

const INTENSITY_COLOR: Record<TransitIntensity, 'error' | 'warning' | 'success'> = {
  high: 'error',
  medium: 'warning',
  low: 'success',
};

function findPlanet(planets: PlanetPosition[], name: PlanetName): PlanetPosition | undefined {
  return planets.find((p) => p.planet === name);
}

export default function App() {
  const [report, setReport] = useState<AstroReportResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState(0);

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
      setTab(0);
    } catch (err) {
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
              Vedic D1 kundli with Gochar from Chandra, Lahiri ayanamsa.
            </Typography>
          </Box>

          {report?.isMockData ? (
            <Alert severity="info">
              Showing sample chart — add ASTRO_API_KEY in server/.env for live calculations
            </Alert>
          ) : null}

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
                    title={`Transit Chart (Gochar) · ${report.transit.date}`}
                  />
                </Paper>
              </Box>

              <Paper sx={{ overflow: 'auto' }}>
                <Typography variant="h6" sx={{ px: 2, pt: 2 }}>
                  Natal vs transit
                </Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Planet</TableCell>
                      <TableCell>Natal sign</TableCell>
                      <TableCell>Natal house</TableCell>
                      <TableCell>Nakshatra</TableCell>
                      <TableCell>Transit sign</TableCell>
                      <TableCell>House from Moon</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {GRAHAS.map((planet) => {
                      const natal = findPlanet(report.natal.planets, planet);
                      const transit = findPlanet(report.transit.planets, planet);
                      const gochar = report.transitMatches.find((m) => m.planet === planet);
                      return (
                        <TableRow key={planet}>
                          <TableCell>
                            {planet}
                            {natal?.isRetrograde ? ' (R)' : ''}
                          </TableCell>
                          <TableCell>{natal?.signName ?? '—'}</TableCell>
                          <TableCell>{natal?.house ?? '—'}</TableCell>
                          <TableCell>{natal?.nakshatra ?? '—'}</TableCell>
                          <TableCell>
                            {transit?.signName ?? '—'}
                            {transit?.isRetrograde ? ' (R)' : ''}
                          </TableCell>
                          <TableCell>{gochar?.houseFromMoon ?? '—'}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Paper>

              <Paper>
                <Tabs value={tab} onChange={(_event, value) => setTab(value)} variant="fullWidth">
                  <Tab label="Natal Planet Effects" />
                  <Tab label="Current Transit Effects (Gochar)" />
                </Tabs>
                <Box sx={{ p: { xs: 2, md: 3 } }}>
                  {tab === 0 ? (
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                        gap: 2,
                      }}
                    >
                      {report.natalMatches.map((m) => (
                        <Card key={m.planet} variant="outlined">
                          <CardContent>
                            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                              <Typography variant="h6">{m.planet}</Typography>
                              {m.dignity ? (
                                <Chip size="small" label={m.dignity} color="primary" variant="outlined" />
                              ) : null}
                            </Stack>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              {m.signName} · House {m.house}
                            </Typography>
                            <Typography variant="body2">{m.effect}</Typography>
                          </CardContent>
                        </Card>
                      ))}
                    </Box>
                  ) : (
                    <Stack spacing={2}>
                      {report.transitMatches.map((m) => (
                        <Card key={m.planet} variant="outlined">
                          <CardContent>
                            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 1 }}>
                              <Typography variant="h6">{m.planet}</Typography>
                              <Chip
                                size="small"
                                label={m.intensity}
                                color={INTENSITY_COLOR[m.intensity]}
                              />
                              {m.tags.map((tag) => (
                                <Chip key={tag} size="small" label={tag} variant="outlined" />
                              ))}
                            </Stack>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              {m.signName} · {m.houseFromMoon}th from Moon · {m.houseFromLagna}th from Lagna
                            </Typography>
                            <Typography variant="body2" sx={{ mb: 1 }}>
                              {m.effect}
                            </Typography>
                            <Typography variant="body2">
                              <strong>Advice:</strong> {m.advice}
                            </Typography>
                          </CardContent>
                        </Card>
                      ))}
                    </Stack>
                  )}
                </Box>
              </Paper>
            </>
          ) : null}
        </Stack>
      </Container>
    </Box>
  );
}
