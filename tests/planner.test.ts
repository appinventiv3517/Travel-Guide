import assert from 'node:assert/strict';
import { test } from 'node:test';

import { categories } from '../src/data/categories.ts';
import { categoryObject } from '../src/data/objects.ts';
import { sampleWishlist } from '../src/data/samples.ts';
import { formatRange, monthGrid, pickDay } from '../src/lib/dates.ts';
import { getTrip } from '../src/data/trips.ts';
import { buildItinerary, filterTrips, findTrip } from '../src/lib/planner.ts';

test('every category leads to at least one homepage trip', () => {
  for (const { id } of categories) assert.ok(filterTrips(id).length > 0, id);
  assert.equal(filterTrips(null).length, 3);
  assert.deepEqual(filterTrips('comics').map((trip) => trip.id), ['new-york']);
});

test('search matches a typed place, ignoring case and punctuation', () => {
  assert.equal(findTrip({ destination: ' PARIS, France ', category: null }).trip.id, 'paris');
  assert.equal(findTrip({ destination: 'nyc', category: null }).trip.id, 'new-york');
  assert.equal(findTrip({ destination: 'Lyon', category: null }).trip.id, 'lyon');
});

test('search does not match a place name hidden inside another word', () => {
  assert.match(findTrip({ destination: 'Parisian suburbs', category: null }).reason, /no sample trip/);
});

test('search says so when a place has no sample trip', () => {
  const result = findTrip({ destination: 'Lisbon', category: 'antiques' });
  assert.equal(result.trip.id, 'paris');
  assert.match(result.reason, /no sample trip for “Lisbon”/);
});

test('search admits when the place does not suit the category', () => {
  const result = findTrip({ destination: 'Tokyo', category: 'comics' });
  assert.equal(result.trip.id, 'tokyo');
  assert.match(result.reason, /leans towards retro games/);
});

test('an itinerary groups wishlist items by kind and puts good matches first', () => {
  const { stops, matched } = buildItinerary(getTrip('tokyo'), sampleWishlist);
  assert.equal(matched, 1);
  assert.deepEqual(stops.map((stop) => stop.label), [
    'Arrive in Tokyo', 'Game shop 01', 'Lunch, unhurried', 'Market row 01', 'Open hour',
  ]);
  assert.deepEqual(stops[3].items, ['Brass travel clock', 'First-edition fantasy book']);
});

test('an itinerary always has a time for every stop, with or without a wishlist', () => {
  const everything = categories.map(({ id, label }) => ({ id, name: label, category: id, object: categoryObject[id] }));
  for (const list of [[], everything]) {
    const { stops } = buildItinerary(getTrip('paris'), list);
    assert.ok(stops.length >= 3);
    assert.ok(stops.every((stop) => stop.time));
  }
});

test('date range picks a start, then an end, then starts again', () => {
  const [a, b, c] = [new Date(2027, 4, 10), new Date(2027, 4, 13), new Date(2027, 4, 2)];
  const started = pickDay({ start: null, end: null }, a);
  assert.deepEqual(started, { start: a, end: null });
  assert.deepEqual(pickDay(started, c), { start: c, end: null });
  const full = pickDay(started, b);
  assert.equal(formatRange(full), '10 May to 13 May');
  assert.deepEqual(pickDay(full, c), { start: c, end: null });
});

test('month grid starts on Monday and holds every day', () => {
  const grid = monthGrid(new Date(2027, 1, 1)); // February 2027 starts on a Monday
  assert.equal(grid.length, 4);
  assert.equal(grid[0][0]?.getDate(), 1);
});
