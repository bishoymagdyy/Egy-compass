const express = require('express');
const router = express.Router();
const { getEgpRates } = require('../../utils/currency.service');
const AsyncHandler = require('../../utils/AsyncHandler');
const ApiResponse = require('../../utils/ApiResponse');

/**
 * GET /api/v1/currency/rates
 * Returns live EGP-based exchange rates (cached 60 min).
 * Public endpoint — no auth required.
 */
router.get('/rates', AsyncHandler(async (req, res) => {
  const rates = await getEgpRates();

  res.json(new ApiResponse(200, {
    base: 'EGP',
    rates,
    cachedUntil: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  }, 'Exchange rates fetched successfully'));
}));

module.exports = router;
