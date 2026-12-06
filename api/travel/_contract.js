'use strict';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const IATA = /^[A-Z]{3}$/;
const CABINS = new Set(['economy', 'premium_economy', 'business', 'first']);
const TYPES = new Set(['flights', 'stays', 'packages']);
const TRIPS = new Set(['roundtrip', 'oneway', 'multicity']);

function validDate(value) {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateTravelSearch(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const type = input.type;
  if (!TYPES.has(type)) return { ok: false, error: 'type must be flights, stays or packages.' };

  const destination = input.destination;
  if (!destination || typeof destination !== 'object' ||
      typeof destination.name !== 'string' || !destination.name.trim()) {
    return { ok: false, error: 'A destination name is required.' };
  }
  if (destination.iataCode != null && !IATA.test(destination.iataCode)) {
    return { ok: false, error: 'destination.iataCode must be a three-letter IATA code.' };
  }

  const origin = input.origin;
  if (type !== 'stays') {
    if (!origin || typeof origin !== 'object' ||
        typeof origin.name !== 'string' || !origin.name.trim()) {
      return { ok: false, error: 'An origin is required for flight searches.' };
    }
    if (origin.iataCode != null && !IATA.test(origin.iataCode)) {
      return { ok: false, error: 'origin.iataCode must be a three-letter IATA code.' };
    }
  }

  if (!validDate(input.departureDate)) {
    return { ok: false, error: 'departureDate must be a valid YYYY-MM-DD date.' };
  }
  if (type !== 'stays' && !TRIPS.has(input.tripType || 'roundtrip')) {
    return { ok: false, error: 'tripType is not supported.' };
  }
  if (type !== 'stays' && (input.tripType || 'roundtrip') !== 'oneway') {
    if (!validDate(input.returnDate) || input.returnDate < input.departureDate) {
      return { ok: false, error: 'A valid returnDate on or after departureDate is required.' };
    }
  }
  if (type === 'stays' || type === 'packages') {
    if (!validDate(input.returnDate) || input.returnDate <= input.departureDate) {
      return { ok: false, error: 'A stay requires check-out after check-in.' };
    }
  }

  const adults = Number(input.adults ?? 1);
  const children = Number(input.children ?? 0);
  const rooms = Number(input.rooms ?? 1);
  if (!Number.isInteger(adults) || adults < 1 || adults > 9) {
    return { ok: false, error: 'adults must be an integer from 1 to 9.' };
  }
  if (!Number.isInteger(children) || children < 0 || children > 8) {
    return { ok: false, error: 'children must be an integer from 0 to 8.' };
  }
  if (!Number.isInteger(rooms) || rooms < 1 || rooms > 8) {
    return { ok: false, error: 'rooms must be an integer from 1 to 8.' };
  }

  const cabin = input.cabin || 'economy';
  if (type !== 'stays' && !CABINS.has(cabin)) {
    return { ok: false, error: 'cabin is not supported.' };
  }

  return {
    ok: true,
    value: {
      type,
      tripType: type === 'stays' ? 'stay' : (input.tripType || 'roundtrip'),
      origin: type === 'stays' ? null : {
        name: origin.name.trim(),
        iataCode: origin.iataCode || null
      },
      destination: {
        name: destination.name.trim(),
        iataCode: destination.iataCode || null
      },
      departureDate: input.departureDate,
      returnDate: input.returnDate || null,
      travellers: { adults, children, rooms },
      cabin: type === 'stays' ? null : cabin,
      directOnly: input.directOnly === true
    }
  };
}

module.exports = { validateTravelSearch };
