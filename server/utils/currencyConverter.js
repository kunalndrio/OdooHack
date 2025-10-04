const axios = require("axios")

// Cache for exchange rates (valid for 24 hours)
const ratesCache = {
  rates: null,
  timestamp: null,
}

const CACHE_DURATION = 24 * 60 * 60 * 1000 // 24 hours in milliseconds

/**
 * Convert amount from one currency to another
 * @param {number} amount - Amount to convert
 * @param {string} fromCurrency - Source currency code
 * @param {string} toCurrency - Target currency code
 * @returns {Promise<number>} - Converted amount
 */
const convertCurrency = async (amount, fromCurrency, toCurrency) => {
  try {
    // If currencies are the same, no conversion needed
    if (fromCurrency === toCurrency) {
      return amount
    }

    // Check if cache is valid
    const now = Date.now()
    if (!ratesCache.rates || !ratesCache.timestamp || now - ratesCache.timestamp > CACHE_DURATION) {
      // Fetch fresh rates
      const response = await axios.get(`https://api.exchangerate-api.com/v4/latest/${fromCurrency}`)
      ratesCache.rates = response.data.rates
      ratesCache.timestamp = now
    }

    // Get conversion rate
    const rate = ratesCache.rates[toCurrency]
    if (!rate) {
      throw new Error(`Exchange rate not found for ${toCurrency}`)
    }

    // Convert and round to 2 decimal places
    return Math.round(amount * rate * 100) / 100
  } catch (error) {
    console.error("Currency conversion error:", error.message)
    throw new Error("Failed to convert currency")
  }
}

module.exports = { convertCurrency }
