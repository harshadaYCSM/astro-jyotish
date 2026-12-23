import * as Astronomy from 'astronomy-engine';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TRADITION, type TraditionSettings } from '../src/config/tradition';
import { calculateChart, positionFromLongitude } from '../src/services/ephemeris';

const LAHIRI: TraditionSettings = { ayanamsa: 'lahiri', node: 'mean' };
const ARCMINUTE = 1 / 60;
const RAD = Math.PI / 180;

const MOMENTS: [string, number, number][] = [
  ['1935-08-20T01:15:00Z', 18.5204, 73.8567],
  ['1956-03-21T00:00:00Z', 28.6139, 77.209],
  ['1990-01-15T05:00:00Z', 19.076, 72.8777],
  ['2000-01-01T12:00:00Z', 51.5074, -0.1278],
  ['2024-06-21T18:45:00Z', 48.1351, 11.582],
  ['2026-12-23T06:30:00Z', -33.8688, 151.2093],
];

const mod360 = (x: number) => ((x % 360) + 360) % 360;
const gap = (a: number, b: number) => Math.abs(mod360(a - b + 180) - 180);

for (const [iso, lat, lng] of MOMENTS) {
  test(`agrees with independent astronomy at ${iso}`, async () => {
    const chart = await calculateChart(new Date(iso), lat, lng, LAHIRI);
    const time = Astronomy.MakeTime(new Date(iso));
    const tropical = (longitude: number) => longitude + chart.ayanamsaDegrees;

    const toEcliptic = Astronomy.Rotation_EQJ_ECT(time);
    for (const p of chart.planets.slice(0, 7)) {
      const vector = Astronomy.GeoVector(p.planet as Astronomy.Body, time, true);
      const expected = Astronomy.SphereFromVector(Astronomy.RotateVector(toEcliptic, vector)).lon;
      assert.ok(gap(tropical(p.longitude), expected) < ARCMINUTE, `${p.planet}: ${gap(tropical(p.longitude), expected)}`);
    }

    // Ascendant from sidereal time and the obliquity of the ecliptic.
    const ramc = (Astronomy.SiderealTime(time) * 15 + lng) * RAD;
    const tilt = Astronomy.e_tilt(time).tobl * RAD;
    const asc = Math.atan2(
      Math.cos(ramc),
      -(Math.sin(ramc) * Math.cos(tilt) + Math.tan(lat * RAD) * Math.sin(tilt)),
    ) / RAD;
    assert.ok(gap(tropical(chart.ascendant.longitude), asc) < ARCMINUTE, `Ascendant ${gap(tropical(chart.ascendant.longitude), asc)}`);

    // Mean lunar node (Meeus, Astronomical Algorithms, ch. 47).
    const t = time.tt / 36525;
    const node = 125.0445479 - 1934.1362891 * t + 0.0020754 * t * t;
    const [rahu, ketu] = [chart.planets[7]!, chart.planets[8]!];
    assert.ok(gap(tropical(rahu.longitude), node) < ARCMINUTE, 'Rahu');
    assert.ok(gap(rahu.longitude, ketu.longitude) > 179.999, 'Ketu is opposite Rahu');
  });
}

test('Lahiri ayanamsa matches its official definition (23°15′ on 21 March 1956)', async () => {
  const chart = await calculateChart(new Date('1956-03-21T00:00:00Z'), 0, 0, LAHIRI);
  assert.ok(Math.abs(chart.ayanamsaDegrees - 23.25) < 0.01);
});

test('tradition settings change the result', async () => {
  const at = new Date('1990-01-15T05:00:00Z');
  const lahiri = await calculateChart(at, 19, 73, LAHIRI);
  const raman = await calculateChart(at, 19, 73, { ...LAHIRI, ayanamsa: 'raman' });
  const trueNode = await calculateChart(at, 19, 73, { ...LAHIRI, node: 'true' });
  assert.ok(gap(lahiri.planets[0]!.longitude, raman.planets[0]!.longitude) > 1);
  assert.notEqual(lahiri.planets[7]!.longitude, trueNode.planets[7]!.longitude);
});

test('Sun and Moon are never retrograde; mean Rahu and Ketu always are', async () => {
  for (const [iso, lat, lng] of MOMENTS) {
    const { planets } = await calculateChart(new Date(iso), lat, lng, LAHIRI);
    assert.deepEqual([0, 1, 7, 8].map((i) => planets[i]!.isRetrograde), [false, false, true, true]);
  }
});

test('sign, nakshatra, pada and house boundaries', () => {
  const at = (longitude: number) => positionFromLongitude('Moon', longitude, 6, false);
  const brief = (longitude: number) => {
    const p = at(longitude);
    return [p.sign, p.nakshatra, p.pada, p.house];
  };
  assert.deepEqual(brief(0), [1, 'Ashwini', 1, 8]);
  assert.deepEqual(brief(29.9999), [1, 'Krittika', 1, 8]);
  assert.deepEqual(brief(30), [2, 'Krittika', 2, 9]);
  assert.deepEqual(brief(120), [5, 'Magha', 1, 12]);
  assert.deepEqual(brief(359.9999), [12, 'Revati', 4, 7]);
  assert.deepEqual(brief(360), brief(0));
});

test('no dignity label for Rahu and Ketu', () => {
  assert.equal(positionFromLongitude('Sun', 5, 1, false).dignity, 'exalted');
  assert.equal(positionFromLongitude('Rahu', 35, 1, true).dignity, undefined);
});

test('refuses dates outside the precise ephemeris', async () => {
  await assert.rejects(calculateChart(new Date('1700-01-01T00:00:00Z'), 0, 0, TRADITION), /1800/);
});
