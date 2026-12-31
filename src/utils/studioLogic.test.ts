import test from 'node:test';
import assert from 'node:assert/strict';
import { PORTFOLIO_ITEMS } from '../data/studioData';
import {
  calculateEstimate,
  filterPortfolioItems,
  formatCurrency,
  generateBookingReference,
  getAdjacentPortfolioId,
  hasValidationErrors,
  parseStoredBookings,
  validateBookingForm,
} from './studioLogic';

test('calculateEstimate computes base package, add-ons, and 25% deposit accurately', () => {
  const result = calculateEstimate('heritage-wedding', [
    'medium-format-film',
    'teak-album',
  ]);
  assert.equal(result.baseLkr, 345000);
  assert.equal(result.addonsLkr, 28000 + 36000);
  assert.equal(result.totalLkr, 409000);
  assert.equal(result.depositLkr, 102250);
  assert.equal(result.baseUsd, 1150);
  assert.equal(result.addonsUsd, 95 + 120);
  assert.equal(result.totalUsd, 1365);
});

test('calculateEstimate ignores duplicate add-on IDs', () => {
  const single = calculateEstimate('coastal-editorial', ['aerial-drone']);
  const duplicate = calculateEstimate('coastal-editorial', [
    'aerial-drone',
    'aerial-drone',
  ]);
  assert.deepEqual(single, duplicate);
});

test('formatCurrency formats LKR and USD cleanly', () => {
  assert.equal(formatCurrency(345000, 1150, 'LKR'), 'LKR 345,000');
  assert.equal(formatCurrency(345000, 1150, 'USD'), '$1,150');
});

test('filterPortfolioItems returns all or filtered subset by category', () => {
  assert.equal(filterPortfolioItems(PORTFOLIO_ITEMS, 'All').length, 6);
  const weddings = filterPortfolioItems(PORTFOLIO_ITEMS, 'Weddings');
  assert.equal(weddings.length, 2);
  assert.ok(weddings.every((item) => item.category === 'Weddings'));
});

test('getAdjacentPortfolioId wraps cleanly at start and end of gallery', () => {
  const firstId = PORTFOLIO_ITEMS[0].id;
  const lastId = PORTFOLIO_ITEMS[PORTFOLIO_ITEMS.length - 1].id;
  assert.equal(getAdjacentPortfolioId(PORTFOLIO_ITEMS, firstId, 'prev'), lastId);
  assert.equal(getAdjacentPortfolioId(PORTFOLIO_ITEMS, lastId, 'next'), firstId);
});

test('validateBookingForm catches missing and malformed inputs without bypassing validation', () => {
  const emptyErrors = validateBookingForm(
    {
      packageId: 'heritage-wedding',
      addonIds: [],
      locationId: 'jaffna-atelier',
      date: '',
      timeSlot: '09:30 AM — Morning Studio Daylight',
      clientName: '',
      email: 'not-an-email',
      phone: '123',
      notes: '',
      currency: 'LKR',
    },
    '2026-12-30',
  );
  assert.equal(hasValidationErrors(emptyErrors), true);
  assert.ok(emptyErrors.clientName);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.date);

  const pastDateErrors = validateBookingForm(
    {
      packageId: 'coastal-editorial',
      addonIds: [],
      locationId: 'jaffna-atelier',
      date: '2026-01-01',
      timeSlot: '09:30 AM — Morning Studio Daylight',
      clientName: 'Kavitha Rajan',
      email: 'kavitha@example.lk',
      phone: '+94 77 451 8821',
      notes: 'Portrait session',
      currency: 'LKR',
    },
    '2026-12-30',
  );
  assert.ok(pastDateErrors.date);
});

test('validateBookingForm passes for valid Sri Lankan client booking', () => {
  const errors = validateBookingForm(
    {
      packageId: 'coastal-editorial',
      addonIds: ['medium-format-film'],
      locationId: 'jaffna-atelier',
      date: '2027-01-18',
      timeSlot: '04:30 PM — Golden Hour & Twilight',
      clientName: 'Nimalan Perera',
      email: 'nimalan@colombodesign.lk',
      phone: '+94 77 823 4102',
      notes: 'Natural daylight portrait set',
      currency: 'LKR',
    },
    '2026-12-30',
  );
  assert.equal(hasValidationErrors(errors), false);
});

test('generateBookingReference and parseStoredBookings handle valid and corrupted data', () => {
  const ref = generateBookingReference(4281);
  assert.match(ref, /^PDS-\d{4}-\d{4}$/);

  assert.deepEqual(parseStoredBookings(null), []);
  assert.deepEqual(parseStoredBookings('{corrupt json'), []);
  const parsed = parseStoredBookings(
    JSON.stringify([
      {
        reference: 'PDS-2026-5281',
        clientName: 'Dilani',
        packageName: 'Atelier & Portrait Session',
      },
      { invalid: true },
    ]),
  );
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].reference, 'PDS-2026-5281');
});
