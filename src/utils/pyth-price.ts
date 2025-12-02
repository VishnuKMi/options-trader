import { AptosPriceServiceConnection } from '@pythnetwork/pyth-aptos-js'

// Hermes endpoint
const HERMES_ENDPOINT = 'https://hermes.pyth.network'

// APT/USD Price Feed ID
// Mainnet: "0x03ae4db29ed4ae33d323568895aa00337e658e348b37509f5372ae51f0af00d5"
// Testnet: "0x44a93dddd8effa54ea51076c4e851b6cbbfd938e82eb90197de38fe8876bb66e"
const APT_USD_PRICE_FEED_ID = '0x03ae4db29ed4ae33d323568895aa00337e658e348b37509f5372ae51f0af00d5'

// Initialize Pyth connection
const pythConnection = new AptosPriceServiceConnection(HERMES_ENDPOINT)

/**
 * Get price update data (VAA) to pass to Move contract functions
 * This is the verifiable price data that your contract needs
 * @returns Array of price update data (vector<vector<u8>> in Move)
 */
export async function getPriceUpdateData (): Promise<number[][]> {
  try {
    const priceFeedUpdateData = await pythConnection.getPriceFeedsUpdateData([APT_USD_PRICE_FEED_ID])

    return priceFeedUpdateData
  } catch (error) {
    console.error('Failed to fetch Pyth price update:', error)
    throw new Error('Unable to fetch price update data from Pyth')
  }
}

/**
 * Get human-readable price for display purposes
 * @returns Price in USD
 */
export async function getCurrentPrice (): Promise<number> {
  const priceFeeds = await pythConnection.getLatestPriceFeeds([APT_USD_PRICE_FEED_ID])

  if (!priceFeeds || priceFeeds.length === 0) {
    throw new Error('No price data available')
  }

  const priceFeed = priceFeeds[0]
  const price = priceFeed.getPriceUnchecked()

  return price.getPriceAsNumberUnchecked()
}

/**
 * Get price with confidence interval
 * @returns { price, confidence }
 */
export async function getPriceWithConfidence (): Promise<{
  price: number
  confidence: number
}> {
  const priceFeeds = await pythConnection.getLatestPriceFeeds([APT_USD_PRICE_FEED_ID])

  if (!priceFeeds || priceFeeds.length === 0) {
    throw new Error('No price data available')
  }

  const priceFeed = priceFeeds[0]
  const price = priceFeed.getPriceUnchecked()

  return {
    price: price.getPriceAsNumberUnchecked(),
    confidence: price.getConfAsNumberUnchecked(),
  }
}
