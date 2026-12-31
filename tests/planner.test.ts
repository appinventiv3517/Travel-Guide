import assert from 'node:assert/strict';
import { test } from 'node:test';

import { categories } from '../src/data/categories.ts';
import { sampleWishlist } from '../src/data/samples.ts';
import { formatRange, monthGrid, pickDay } from '../src/lib/dates.ts';
import { routePath } from '../src/lib/path.ts';
import { buildWishlistRoute, filterTrips, findRoute } from '../src/lib/planner.ts';

test('every category leads to at least one sample trip', () => {
  for (const { id } of categories) assert.ok(filterTrips(id).length > 0, id);
  assert.equal(filterTrips(null).length, 3);
  assert.equal(filterTrips('unexpected').length, 3);
  assert.deepEqual(filterTrips('trading-cards').map((trip) => trip.id), ['new-york']);
});

test('search matches a typed place, ignoring case and punctuation', () => {
  assert.equal(findRoute({ destination: ' PARIS, France ', category: null }).trip.id, 'paris');
  assert.equal(findRoute({ destination: 'nyc', category: null }).trip.id, 'new-york');
});

test('search does not match a place name hidden inside another word', () => {
  assert.match(findRoute({ destination: 'Parisian suburbs', category: null }).reason, /no sample route/);
});

test('search says so when a place has no sample route', () => {
  const result = findRoute({ destination: 'Lisbon', category: 'antiques' });
  assert.equal(result.trip.id, 'paris');
  assert.match(result.reason, /no sample route for “Lisbon”/);
});

test('search admits when the place does not suit the category', () => {
  const result = findRoute({ destination: 'Tokyo', category: 'comics' });
  assert.equal(result.trip.id, 'tokyo');
  assert.match(result.reason, /leans towards retro games/);
});

test('an empty search still returns a starting point', () => {
  assert.ok(findRoute({ destination: '', category: null }).trip);
});

test('a wishlist route has one stop per item and numbers repeats', () => {
  assert.equal(buildWishlistRoute([]), null);
  assert.equal(buildWishlistRoute(sampleWishlist)?.stops.length, 3);
  const route = buildWishlistRoute([
    { id: 'a', name: 'Card A', category: 'trading-cards' },
    { id: 'b', name: 'Card B', category: 'trading-cards' },
  ]);
  assert.equal(route?.trip.id, 'new-york');
  assert.equal(route?.matched, 2);
  assert.deepEqual(route?.stops.map((stop) => stop.label), ['Card table 01', 'Card table 02']);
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

test('route path measures each stop in order', () => {
  const path = routePath([[0, 0], [100, 0], [200, 0]]);
  assert.ok(Math.abs(path.length - 200) < 0.5);
  assert.ok(Math.abs(path.stops[1] - 100) < 0.5);
  assert.deepEqual(path.sample(2)[1], [200, 0]);
});
