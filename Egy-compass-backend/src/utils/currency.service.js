/**
 * Currency Service
 * Fetches live EGP → USD / EUR exchange rates from exchangerate-api.com.
 * Caches the result in process memory for 60 minutes to avoid hitting
 * external API limits on every request.
 */

const CACHE_TTL_MS = 60 * 60 * 1000; // 60 minutes

let cachedRates = null;      // { EGP: 1, USD: 0.0204, EUR: 0.0188 }
let cacheExpiresAt = null;   // Date.now() timestamp

/**
 * Returns live exchange rates based on EGP.
 * Uses the in-memory cache if it has not expired yet.
 * @returns {Promise<{ EGP: number, USD: number, EUR: number }>}
 */
async function getEgpRates() {
  const now = Date.now();

  // Return from cache if still valid
  if (cachedRates && cacheExpiresAt && now < cacheExpiresAt) {
    return cachedRates;
  }

  const apiKey = process.env.EXCHANGE_RATE_API_KEY;
  if (!apiKey) {
    console.warn('[CurrencyService] EXCHANGE_RATE_API_KEY not set. Using fallback rates.');
    // Fallback static rates if env var is missing — prevents full crash
    return { EGP: 1, USD: 0.0204, EUR: 0.0188 };
  }

  const url = `https://v6.exchangerate-api.com/v6/${apiKey}/latest/EGP`;

  const response = await fetch(url);

  if (!response.ok) {
    console.error(`[CurrencyService] API responded with status ${response.status}`);
    // Return stale cache if available, otherwise fallback
    return cachedRates || { EGP: 1, USD: 0.0204, EUR: 0.0188 };
  }

  const data = await response.json();

  if (data.result !== 'success') {
    console.error('[CurrencyService] API error:', data['error-type']);
    return cachedRates || { EGP: 1, USD: 0.0204, EUR: 0.0188 };
  }

  // Store only the currencies we need
  cachedRates = {
    EGP: 1,
    USD: data.conversion_rates.USD,
    EUR: data.conversion_rates.EUR,
  };
  cacheExpiresAt = now + CACHE_TTL_MS;

  console.log(`[CurrencyService] Rates refreshed. Next refresh at ${new Date(cacheExpiresAt).toISOString()}`);

  return cachedRates;
}

module.exports = { getEgpRates };
