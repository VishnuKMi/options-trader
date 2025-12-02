"use client"

import { useState, useEffect } from "react"

export interface PriceData {
  symbol: string
  price: number
  change24h: number
  changePercent24h: number
  high24h: number
  low24h: number
  volume24h: number
  timestamp: number
}

/**
 * Custom hook to fetch real-time price data for a single cryptocurrency symbol
 * Simulates real-time updates with price fluctuations
 */
interface UsePriceFeedResult {
  data: PriceData | null
  isLoading: boolean
}

export function usePriceFeed(symbol: string): UsePriceFeedResult {
  const [priceData, setPriceData] = useState<PriceData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Mock price data for different symbols
    const mockPrices: Record<string, Omit<PriceData, "timestamp">> = {
      APT: {
        symbol: "APT",
        price: 11.5,
        change24h: 0.75,
        changePercent24h: 7.1,
        high24h: 11.8,
        low24h: 10.2,
        volume24h: 2400000,
      },
      SOL: {
        symbol: "SOL",
        price: 189.5,
        change24h: 12.5,
        changePercent24h: 7.1,
        high24h: 192.0,
        low24h: 175.0,
        volume24h: 8500000,
      },
      ETH: {
        symbol: "ETH",
        price: 2850.75,
        change24h: 95.25,
        changePercent24h: 3.5,
        high24h: 2895.0,
        low24h: 2750.0,
        volume24h: 15000000,
      },
      BTC: {
        symbol: "BTC",
        price: 42500.5,
        change24h: 1250.5,
        changePercent24h: 3.0,
        high24h: 43000.0,
        low24h: 41200.0,
        volume24h: 25000000,
      },
    }

    const basePriceData = mockPrices[symbol]
    if (!basePriceData) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    // Simulate initial load
    setTimeout(() => {
      setPriceData({
        ...basePriceData,
        timestamp: Date.now(),
      })
      setIsLoading(false)
    }, 300)

    // Simulate real-time price updates
    const interval = setInterval(() => {
      setPriceData((prev) => {
        if (!prev) return null

        // Simulate small price fluctuations
        const fluctuation = (Math.random() - 0.5) * 0.02 * prev.price
        const newPrice = prev.price + fluctuation
        const newChange24h = prev.change24h + fluctuation
        const newChangePercent = (newChange24h / basePriceData.price) * 100

        return {
          ...prev,
          price: Number.parseFloat(newPrice.toFixed(2)),
          change24h: Number.parseFloat(newChange24h.toFixed(2)),
          changePercent24h: Number.parseFloat(newChangePercent.toFixed(2)),
          timestamp: Date.now(),
        }
      })
    }, 2000) // Update every 2 seconds

    return () => clearInterval(interval)
  }, [symbol])

  return { data: priceData, isLoading }
}

/**
 * Custom hook to fetch real-time price data for multiple cryptocurrency symbols
 */
interface UsePriceFeedsResult {
  data: Record<string, PriceData | null>
  isLoading: boolean
}

export function usePriceFeeds(symbols: string[]): UsePriceFeedsResult {
  const [prices, setPrices] = useState<Record<string, PriceData | null>>({})
  const [isLoading, setIsLoading] = useState(true)

  const priceAPT = usePriceFeed("APT")
  const priceSOL = usePriceFeed("SOL")
  const priceETH = usePriceFeed("ETH")
  const priceBTC = usePriceFeed("BTC")

  const allPriceData = {
    APT: priceAPT.data,
    SOL: priceSOL.data,
    ETH: priceETH.data,
    BTC: priceBTC.data
  }

  useEffect(() => {
    const newPrices: Record<string, PriceData | null> = {}
    let anyLoading = false
    
    symbols.forEach((symbol) => {
      const priceData = allPriceData[symbol as keyof typeof allPriceData]
      newPrices[symbol] = priceData || null
      
      // Check if any of the required price feeds are still loading
      if (priceData === null && symbols.includes(symbol)) {
        anyLoading = true
      }
    })
    
    setPrices(newPrices)
    setIsLoading(anyLoading || 
      priceAPT.isLoading || 
      priceSOL.isLoading || 
      priceETH.isLoading || 
      priceBTC.isLoading
    )
  }, [priceAPT, priceSOL, priceETH, priceBTC, symbols, allPriceData])

  return { data: prices, isLoading }
}
