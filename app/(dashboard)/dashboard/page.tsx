import { getCryptoPrices } from "@/lib/coingecko"
import { createClient } from "@/lib/supabase/server"
import { enrichHoldingsWithPrices, calcPortfolioStats, formatCurrency, formatPercent } from "@/lib/utils"
import { PortfolioCard } from "@/components/portfolio/portfolio-card"
import { CreatePortfolioDialog } from "@/components/portfolio/create-portfolio-dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Wallet, Briefcase } from "lucide-react"
import type { PortfolioWithHoldings } from "@/types"

export const revalidate = 60

export default async function DashboardPage() {
  const supabase = await createClient()

  // Get all portfolios with their holdings
  const { data: portfoliosWithHoldings } = await supabase
    .from("portfolios")
    .select("*, holdings(*)")
    .order("created_at", { ascending: false }) as { data: PortfolioWithHoldings[] | null }

  if (!portfoliosWithHoldings || portfoliosWithHoldings.length === 0) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Tổng quan</h1>
        </div>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Briefcase className="w-16 h-16 text-muted-foreground/30 mb-4" />
          <h2 className="text-xl font-semibold text-muted-foreground">Chưa có danh mục nào</h2>
          <p className="text-muted-foreground mt-2 mb-6">Tạo danh mục đầu tư đầu tiên của bạn</p>
          <CreatePortfolioDialog />
        </div>
      </div>
    )
  }

  // Collect all unique coin IDs
  const allCoinIds = [
    ...new Set(
      portfoliosWithHoldings.flatMap((p) => p.holdings.map((h) => h.coingecko_id))
    ),
  ]

  // Fetch all prices at once
  const prices = await getCryptoPrices(allCoinIds)

  // Calculate stats for each portfolio
  const portfolioStats = portfoliosWithHoldings.map((portfolio) => {
    const holdingsWithPrice = enrichHoldingsWithPrices(portfolio.holdings, prices)
    const stats = calcPortfolioStats(holdingsWithPrice)
    return { portfolio, stats, holdingCount: portfolio.holdings.length }
  })

  // Global stats
  const totalValue = portfolioStats.reduce((s, p) => s + p.stats.totalValue, 0)
  const totalCost = portfolioStats.reduce((s, p) => s + p.stats.totalCost, 0)
  const totalPnl = totalValue - totalCost
  const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0
  const dailyChange = portfolioStats.reduce((s, p) => s + p.stats.dailyChange, 0)
  const isProfit = totalPnl >= 0
  const isDailyUp = dailyChange >= 0

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Tổng quan</h1>
        <CreatePortfolioDialog />
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Wallet className="w-4 h-4" />
              Tổng giá trị
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(totalValue)}</p>
            <p className="text-xs text-muted-foreground mt-1">Chi phí: {formatCurrency(totalCost)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              {isProfit ? <TrendingUp className="w-4 h-4 text-green-500" /> : <TrendingDown className="w-4 h-4 text-red-500" />}
              Lãi/Lỗ tổng
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${isProfit ? "text-green-600" : "text-red-600"}`}>
              {isProfit ? "+" : ""}{formatCurrency(totalPnl)}
            </p>
            <p className={`text-xs mt-1 ${isProfit ? "text-green-600" : "text-red-600"}`}>
              {formatPercent(totalPnlPct)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              {isDailyUp ? <TrendingUp className="w-4 h-4 text-green-500" /> : <TrendingDown className="w-4 h-4 text-red-500" />}
              Hôm nay
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${isDailyUp ? "text-green-600" : "text-red-600"}`}>
              {isDailyUp ? "+" : ""}{formatCurrency(dailyChange)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Biến động 24h</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              Danh mục
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{portfoliosWithHoldings.length}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {allCoinIds.length} loại tài sản
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Portfolio list */}
      <h2 className="text-lg font-semibold mb-4">Các danh mục</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {portfolioStats.map(({ portfolio, stats, holdingCount }) => (
          <PortfolioCard
            key={portfolio.id}
            id={portfolio.id}
            name={portfolio.name}
            description={portfolio.description}
            stats={stats}
            holdingCount={holdingCount}
          />
        ))}
      </div>
    </div>
  )
}
