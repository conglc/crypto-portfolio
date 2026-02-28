import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Holding, HoldingWithPrice, PortfolioStats, CoinPrice, PricesMap } from "@/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, minimumFractionDigits = 2): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits,
    maximumFractionDigits: amount < 1 ? 6 : 2,
  }).format(amount)
}

export function formatPercent(value: number, decimals = 2): string {
  const sign = value >= 0 ? "+" : ""
  return `${sign}${value.toFixed(decimals)}%`
}

export function formatNumber(value: number, decimals = 4): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(2)}K`
  return value.toFixed(decimals)
}

export function calcHoldingPnL(
  holding: Holding,
  currentPrice: number,
  priceChange24h = 0
): HoldingWithPrice {
  const currentValue = holding.quantity * currentPrice
  const costBasis = holding.quantity * holding.avg_buy_price
  const pnl = currentValue - costBasis
  const pnlPercent = costBasis > 0 ? (pnl / costBasis) * 100 : 0

  return {
    ...holding,
    currentPrice,
    currentValue,
    costBasis,
    pnl,
    pnlPercent,
    priceChange24h,
  }
}

export function calcPortfolioStats(holdingsWithPrice: HoldingWithPrice[]): PortfolioStats {
  const totalValue = holdingsWithPrice.reduce((sum, h) => sum + h.currentValue, 0)
  const totalCost = holdingsWithPrice.reduce((sum, h) => sum + h.costBasis, 0)
  const totalPnl = totalValue - totalCost
  const totalPnlPercent = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0

  const dailyChange = holdingsWithPrice.reduce((sum, h) => {
    const prevValue = h.currentValue / (1 + h.priceChange24h / 100)
    return sum + (h.currentValue - prevValue)
  }, 0)
  const prevTotalValue = totalValue - dailyChange
  const dailyChangePercent = prevTotalValue > 0 ? (dailyChange / prevTotalValue) * 100 : 0

  return { totalValue, totalCost, totalPnl, totalPnlPercent, dailyChange, dailyChangePercent }
}

export function enrichHoldingsWithPrices(holdings: Holding[], prices: PricesMap): HoldingWithPrice[] {
  return holdings.map((h) => {
    const priceData: CoinPrice = prices[h.coingecko_id] ?? {
      usd: 0,
      usd_24h_change: 0,
      usd_market_cap: 0,
    }
    return calcHoldingPnL(h, priceData.usd, priceData.usd_24h_change)
  })
}
