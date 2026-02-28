"use client"

import Image from "next/image"
import { useState } from "react"
import type { HoldingWithPrice } from "@/types"
import { formatCurrency, formatPercent, formatNumber, cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown, Trash2, ArrowDownCircle } from "lucide-react"
import { deleteHolding } from "@/lib/actions/holdings"
import { SellDialog } from "./sell-dialog"

interface HoldingRowProps {
  holding: HoldingWithPrice
  portfolioId: string
}

export function HoldingRow({ holding, portfolioId }: HoldingRowProps) {
  const [deleting, setDeleting] = useState(false)
  const [sellOpen, setSellOpen] = useState(false)
  const isProfit = holding.pnl >= 0

  const handleDelete = async () => {
    if (!confirm(`Xóa tài sản ${holding.name}? Lịch sử giao dịch vẫn được giữ lại.`)) return
    setDeleting(true)
    await deleteHolding(holding.id, portfolioId)
    setDeleting(false)
  }

  return (
    <>
      <div className="flex items-center gap-4 p-4 rounded-lg border bg-white hover:bg-gray-50 transition-colors">
        {/* Coin info */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-sm font-bold text-primary">
            {holding.ticker.slice(0, 2)}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{holding.name}</p>
            <p className="text-xs text-muted-foreground">{holding.ticker}</p>
          </div>
        </div>

        {/* Price & 24h */}
        <div className="text-right hidden sm:block w-28">
          <p className="text-sm font-medium">{formatCurrency(holding.currentPrice)}</p>
          <p className={cn("text-xs", holding.priceChange24h >= 0 ? "text-green-600" : "text-red-600")}>
            {formatPercent(holding.priceChange24h)}
          </p>
        </div>

        {/* Holdings */}
        <div className="text-right hidden md:block w-28">
          <p className="text-sm font-medium">{formatNumber(holding.quantity, 6)}</p>
          <p className="text-xs text-muted-foreground">{formatCurrency(holding.avg_buy_price)} avg</p>
        </div>

        {/* Value & PnL */}
        <div className="text-right w-32">
          <p className="text-sm font-semibold">{formatCurrency(holding.currentValue)}</p>
          <div className="flex items-center justify-end gap-1 mt-0.5">
            <Badge variant={isProfit ? "success" : "danger"} className="text-xs px-1.5 py-0">
              {isProfit ? <TrendingUp className="w-2.5 h-2.5 mr-0.5" /> : <TrendingDown className="w-2.5 h-2.5 mr-0.5" />}
              {formatPercent(holding.pnlPercent)}
            </Badge>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-1 flex-shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-blue-600 hover:text-blue-700"
            onClick={() => setSellOpen(true)}
            title="Bán"
          >
            <ArrowDownCircle className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={handleDelete}
            disabled={deleting}
            title="Xóa"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <SellDialog
        holding={holding}
        portfolioId={portfolioId}
        open={sellOpen}
        onOpenChange={setSellOpen}
      />
    </>
  )
}
