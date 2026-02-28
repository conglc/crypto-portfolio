import { notFound } from "next/navigation"
import Link from "next/link"
import { getPortfolio } from "@/lib/actions/portfolio"
import { getCryptoPrices } from "@/lib/coingecko"
import { enrichHoldingsWithPrices, calcPortfolioStats, formatCurrency, formatPercent } from "@/lib/utils"
import { AddHoldingDialog } from "@/components/portfolio/add-holding-dialog"
import { HoldingRow } from "@/components/portfolio/holding-row"
import { AllocationPie } from "@/components/charts/allocation-pie"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown, ArrowLeft } from "lucide-react"
import { DeletePortfolioButton } from "@/components/portfolio/delete-portfolio-button"

export const revalidate = 60

interface Props {
  params: Promise<{ id: string }>
}

export default async function PortfolioDetailPage({ params }: Props) {
  const { id } = await params

  let portfolio
  try {
    portfolio = await getPortfolio(id)
  } catch {
    notFound()
  }

  if (!portfolio) notFound()

  const holdings = portfolio.holdings ?? []
  const coinIds = holdings.map((h) => h.coingecko_id)
  const prices = await getCryptoPrices(coinIds)
  const holdingsWithPrice = enrichHoldingsWithPrices(holdings, prices)
  const stats = calcPortfolioStats(holdingsWithPrice)
  const isProfit = stats.totalPnl >= 0

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/portfolios">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{portfolio.name}</h1>
            {portfolio.description && (
              <p className="text-muted-foreground text-sm mt-0.5">{portfolio.description}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <AddHoldingDialog portfolioId={id} />
          <DeletePortfolioButton portfolioId={id} portfolioName={portfolio.name} />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Giá trị hiện tại</p>
            <p className="text-xl font-bold mt-1">{formatCurrency(stats.totalValue)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Chi phí đầu tư</p>
            <p className="text-xl font-bold mt-1">{formatCurrency(stats.totalCost)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Lãi/Lỗ</p>
            <p className={`text-xl font-bold mt-1 ${isProfit ? "text-green-600" : "text-red-600"}`}>
              {isProfit ? "+" : ""}{formatCurrency(stats.totalPnl)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">% Thay đổi</p>
            <div className="flex items-center gap-2 mt-1">
              <p className={`text-xl font-bold ${isProfit ? "text-green-600" : "text-red-600"}`}>
                {formatPercent(stats.totalPnlPercent)}
              </p>
              <Badge variant={isProfit ? "success" : "danger"} className="text-xs">
                {isProfit ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Holdings list */}
        <div className="lg:col-span-2 space-y-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">
              Tài sản nắm giữ <span className="text-muted-foreground font-normal">({holdingsWithPrice.length})</span>
            </h2>
            <div className="hidden sm:grid grid-cols-4 gap-4 text-xs text-muted-foreground w-80">
              <span className="text-right">Giá</span>
              <span className="text-right">Số lượng</span>
              <span className="text-right">Giá trị</span>
              <span />
            </div>
          </div>

          {holdingsWithPrice.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed rounded-xl text-center">
              <p className="text-muted-foreground mb-4">Chưa có tài sản nào</p>
              <AddHoldingDialog portfolioId={id} />
            </div>
          ) : (
            <div className="space-y-2">
              {holdingsWithPrice.map((h) => (
                <HoldingRow key={h.id} holding={h} portfolioId={id} />
              ))}
            </div>
          )}
        </div>

        {/* Allocation chart */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Phân bổ tài sản</CardTitle>
            </CardHeader>
            <CardContent>
              <AllocationPie holdings={holdingsWithPrice} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
