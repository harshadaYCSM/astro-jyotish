import assert from 'node:assert/strict';
import { test } from 'node:test';
import { localToUtc } from '../src/services/time';

const iso = (date: string, time: string, zone: string | number) => localToUtc(date, time, zone).toISOString();

test('converts zone names and numeric offsets', () => {
  assert.equal(iso('1990-01-15', '10:30', 'Asia/Kolkata'), '1990-01-15T05:00:00.000Z');
  assert.equal(iso('1990-01-15', '10:30', 5.5), '1990-01-15T05:00:00.000Z');
  assert.equal(iso('1990-01-15', '10:30', '5.5'), '1990-01-15T05:00:00.000Z');
  assert.equal(iso('1990-01-15', '02:00', 'Asia/Kolkata'), '1990-01-14T20:30:00.000Z');
});

test('uses the offset in force at the time, not a fixed one', () => {
  assert.equal(iso('1943-06-01', '12:00', 'Asia/Kolkata'), '1943-06-01T05:30:00.000Z'); // wartime +6:30
  assert.equal(iso('2020-07-01', '12:00', 'Europe/Berlin'), '2020-07-01T10:00:00.000Z');
  // The day of the change: before and after 02:00.
  assert.equal(iso('2020-03-29', '01:30', 'Europe/Berlin'), '2020-03-29T00:30:00.000Z');
  assert.equal(iso('2020-03-29', '03:30', 'Europe/Berlin'), '2020-03-29T01:30:00.000Z');
});

test('refuses to guess', () => {
  assert.throws(() => iso('2020-03-29', '02:30', 'Europe/Berlin'), /never occurred/);
  assert.throws(() => iso('2020-10-25', '02:30', 'Europe/Berlin'), /occurred twice.*(2 or 1|1 or 2)/);
  assert.throws(() => iso('1990-01-15', '10:30', 'Asia/Atlantis'), /Unknown timezone/);
  assert.throws(() => iso('1990-02-30', '10:30', 5.5), /does not exist/);
  assert.throws(() => iso('1990-01-15', '25:00', 5.5), /Invalid time/);
  assert.throws(() => iso('1990-01-15', '', 5.5), /Invalid time/);
});
