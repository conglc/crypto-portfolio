"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { sellHolding } from "@/lib/actions/holdings"
import type { HoldingWithPrice } from "@/types"
import { formatCurrency, formatNumber } from "@/lib/utils"
import { Loader2 } from "lucide-react"

interface SellDialogProps {
  holding: HoldingWithPrice
  portfolioId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SellDialog({ holding, portfolioId, open, onOpenChange }: SellDialogProps) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const quantity = parseFloat(fd.get("quantity") as string)
    const price = parseFloat(fd.get("price") as string)
    const fee = parseFloat(fd.get("fee") as string) || 0
    const notes = fd.get("notes") as string

    setSubmitting(true)
    setError("")

    const result = await sellHolding({
      holding_id: holding.id,
      portfolio_id: portfolioId,
      quantity,
      price,
      fee,
      notes,
    })

    setSubmitting(false)

    if (result?.error) {
      setError(result.error)
    } else {
      onOpenChange(false)
      router.refresh()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Bán {holding.name}</DialogTitle>
        </DialogHeader>

        <div className="p-3 bg-gray-50 rounded-lg text-sm space-y-1">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Đang nắm giữ</span>
            <span className="font-medium">{formatNumber(holding.quantity, 8)} {holding.ticker}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Giá hiện tại</span>
            <span className="font-medium">{formatCurrency(holding.currentPrice)}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="sell-qty">Số lượng bán *</Label>
              <Input
                id="sell-qty"
                name="quantity"
                type="number"
                placeholder="0"
                step="any"
                min="0"
                max={holding.quantity}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sell-price">Giá bán (USD) *</Label>
              <Input
                id="sell-price"
                name="price"
                type="number"
                placeholder={holding.currentPrice.toString()}
                step="any"
                min="0"
                defaultValue={holding.currentPrice}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sell-fee">Phí giao dịch (USD)</Label>
            <Input id="sell-fee" name="fee" type="number" placeholder="0" step="any" min="0" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sell-notes">Ghi chú</Label>
            <Textarea id="sell-notes" name="notes" rows={2} />
          </div>

          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={submitting} variant="destructive">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {submitting ? "Đang bán..." : "Xác nhận bán"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
