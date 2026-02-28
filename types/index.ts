export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      portfolios: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          updated_at?: string
        }
      }
      holdings: {
        Row: {
          id: string
          portfolio_id: string
          coingecko_id: string
          name: string
          ticker: string
          quantity: number
          avg_buy_price: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          portfolio_id: string
          coingecko_id: string
          name: string
          ticker: string
          quantity: number
          avg_buy_price: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          portfolio_id?: string
          coingecko_id?: string
          name?: string
          ticker?: string
          quantity?: number
          avg_buy_price?: number
          updated_at?: string
        }
      }
      transactions: {
        Row: {
          id: string
          portfolio_id: string
          holding_id: string | null
          coingecko_id: string
          name: string
          ticker: string
          type: "BUY" | "SELL"
          quantity: number
          price: number
          total: number
          fee: number
          notes: string | null
          date: string
          created_at: string
        }
        Insert: {
          id?: string
          portfolio_id: string
          holding_id?: string | null
          coingecko_id: string
          name: string
          ticker: string
          type: "BUY" | "SELL"
          quantity: number
          price: number
          total: number
          fee?: number
          notes?: string | null
          date?: string
          created_at?: string
        }
        Update: {
          notes?: string | null
          date?: string
        }
      }
    }
  }
}

export type Portfolio = Database["public"]["Tables"]["portfolios"]["Row"]
export type Holding = Database["public"]["Tables"]["holdings"]["Row"]
export type Transaction = Database["public"]["Tables"]["transactions"]["Row"]

// Joined types for Supabase select queries
export type PortfolioWithHoldings = Portfolio & { holdings: Holding[] }
export type TransactionWithPortfolio = Transaction & { portfolios: { name: string } | null }

export interface CoinSearchResult {
  id: string
  name: string
  symbol: string
  thumb: string
  large: string
}

export interface CoinPrice {
  usd: number
  usd_24h_change: number
  usd_market_cap: number
}

export type PricesMap = Record<string, CoinPrice>

export interface HoldingWithPrice extends Holding {
  currentPrice: number
  currentValue: number
  costBasis: number
  pnl: number
  pnlPercent: number
  priceChange24h: number
}

export interface PortfolioStats {
  totalValue: number
  totalCost: number
  totalPnl: number
  totalPnlPercent: number
  dailyChange: number
  dailyChangePercent: number
}

export interface ChartDataPoint {
  date: string
  value: number
}
