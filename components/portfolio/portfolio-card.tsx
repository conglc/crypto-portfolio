import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatPercent } from "@/lib/utils"
import type { PortfolioStats } from "@/types"
import { TrendingUp, TrendingDown, ChevronRight } from "lucide-react"

interface PortfolioCardProps {
  id: string
  name: string
  description: string | null
  stats: PortfolioStats
  holdingCount: number
}

export function PortfolioCard({ id, name, description, stats, holdingCount }: PortfolioCardProps) {
  const isProfit = stats.totalPnl >= 0

  return (
    <Link href={`/portfolios/${id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer group">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-base">{name}</CardTitle>
              {description && (
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{description}</p>
              )}
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors mt-1" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <p className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant={isProfit ? "success" : "danger"} className="text-xs">
                  {isProfit ? (
                    <TrendingUp className="w-3 h-3 mr-1" />
                  ) : (
                    <TrendingDown className="w-3 h-3 mr-1" />
                  )}
                  {formatPercent(stats.totalPnlPercent)}
                </Badge>
                <span className={`text-sm font-medium ${isProfit ? "text-green-600" : "text-red-600"}`}>
                  {isProfit ? "+" : ""}{formatCurrency(stats.totalPnl)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
              <span>{holdingCount} tài sản</span>
              <span>Chi phí: {formatCurrency(stats.totalCost)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
