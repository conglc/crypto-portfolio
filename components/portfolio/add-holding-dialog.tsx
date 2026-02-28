"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { addHolding } from "@/lib/actions/holdings"
import type { CoinSearchResult } from "@/types"
import { Plus, Search, Loader2 } from "lucide-react"
import Image from "next/image"

interface AddHoldingDialogProps {
  portfolioId: string
}

export function AddHoldingDialog({ portfolioId }: AddHoldingDialogProps) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<"search" | "form">("search")
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<CoinSearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [selectedCoin, setSelectedCoin] = useState<CoinSearchResult | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSearch = useCallback(async (q: string) => {
    setSearchQuery(q)
    if (q.length < 2) { setSearchResults([]); return }

    setSearching(true)
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
      const data = await res.json()
      setSearchResults(data)
    } catch {
      setSearchResults([])
    } finally {
      setSearching(false)
    }
  }, [])

  const handleSelectCoin = (coin: CoinSearchResult) => {
    setSelectedCoin(coin)
    setStep("form")
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedCoin) return

    const formData = new FormData(e.currentTarget)
    const quantity = parseFloat(formData.get("quantity") as string)
    const price = parseFloat(formData.get("price") as string)
    const fee = parseFloat(formData.get("fee") as string) || 0
    const notes = formData.get("notes") as string

    setSubmitting(true)
    setError("")

    const result = await addHolding({
      portfolio_id: portfolioId,
      coingecko_id: selectedCoin.id,
      name: selectedCoin.name,
      ticker: selectedCoin.symbol,
      quantity,
      price,
      fee,
      notes,
    })

    setSubmitting(false)

    if (result?.error) {
      setError(result.error)
    } else {
      setOpen(false)
      resetState()
      router.refresh()
    }
  }

  const resetState = () => {
    setStep("search")
    setSearchQuery("")
    setSearchResults([])
    setSelectedCoin(null)
    setError("")
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetState() }}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Thêm tài sản
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {step === "search" ? "Tìm kiếm Crypto" : `Mua ${selectedCoin?.name}`}
          </DialogTitle>
        </DialogHeader>

        {step === "search" ? (
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Tìm BTC, ETH, SOL..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                autoFocus
              />
            </div>

            {searching && (
              <div className="flex justify-center py-4">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
            )}

            <div className="max-h-64 overflow-y-auto space-y-1">
              {searchResults.map((coin) => (
                <button
                  key={coin.id}
                  onClick={() => handleSelectCoin(coin)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors text-left"
                >
                  {coin.thumb && coin.thumb !== "missing_large.png" ? (
                    <Image
                      src={coin.thumb}
                      alt={coin.name}
                      width={28}
                      height={28}
                      className="rounded-full"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                      {coin.symbol.slice(0, 2)}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium">{coin.name}</p>
                    <p className="text-xs text-muted-foreground">{coin.symbol}</p>
                  </div>
                </button>
              ))}
              {searchQuery.length >= 2 && !searching && searchResults.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-4">
                  Không tìm thấy kết quả
                </p>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              {selectedCoin?.thumb && selectedCoin.thumb !== "missing_large.png" ? (
                <Image src={selectedCoin.thumb} alt={selectedCoin.name} width={32} height={32} className="rounded-full" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                  {selectedCoin?.symbol.slice(0, 2)}
                </div>
              )}
              <div>
                <p className="font-medium text-sm">{selectedCoin?.name}</p>
                <p className="text-xs text-muted-foreground">{selectedCoin?.symbol}</p>
              </div>
              <button
                type="button"
                onClick={() => setStep("search")}
                className="ml-auto text-xs text-primary hover:underline"
              >
                Đổi
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="quantity">Số lượng *</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  placeholder="0.001"
                  step="any"
                  min="0"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="price">Giá mua (USD) *</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  placeholder="65000"
                  step="any"
                  min="0"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fee">Phí giao dịch (USD)</Label>
              <Input
                id="fee"
                name="fee"
                type="number"
                placeholder="0"
                step="any"
                min="0"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">Ghi chú</Label>
              <Textarea id="notes" name="notes" placeholder="Ghi chú..." rows={2} />
            </div>

            {error && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>
            )}

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("search")}
                className="flex-1"
              >
                Quay lại
              </Button>
              <Button type="submit" disabled={submitting} className="flex-1">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {submitting ? "Đang lưu..." : "Xác nhận"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
