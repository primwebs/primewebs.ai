'use strict';

const { validateTravelSearch } = require('./_contract');

module.exports = function travelSearch(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({
      ok: false,
      code: 'METHOD_NOT_ALLOWED',
      message: 'Use POST with a JSON travel-search request.'
    });
  }

  const checked = validateTravelSearch(req.body);
  if (!checked.ok) {
    return res.status(400).json({
      ok: false,
      code: 'INVALID_SEARCH',
      message: checked.error
    });
  }

  // Intentionally fail closed until an approved provider product and credentials
  // are configured. Never return sample or invented fares as live inventory.
  return res.status(503).json({
    ok: false,
    code: 'TRAVEL_PROVIDER_NOT_CONNECTED',
    message: 'Live travel search is not connected yet.',
    search: checked.value
  });
};
