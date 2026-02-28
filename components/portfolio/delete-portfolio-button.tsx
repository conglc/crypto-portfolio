"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { deletePortfolio } from "@/lib/actions/portfolio"
import { Trash2, Loader2 } from "lucide-react"

interface DeletePortfolioButtonProps {
  portfolioId: string
  portfolioName: string
}

export function DeletePortfolioButton({ portfolioId, portfolioName }: DeletePortfolioButtonProps) {
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const router = useRouter()

  const handleDelete = async () => {
    setDeleting(true)
    const result = await deletePortfolio(portfolioId)
    setDeleting(false)
    if (!result?.error) {
      setOpen(false)
      router.push("/portfolios")
    }
  }

  return (
    <>
      <Button variant="outline" size="icon" onClick={() => setOpen(true)} className="text-destructive hover:text-destructive">
        <Trash2 className="w-4 h-4" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Xóa danh mục</DialogTitle>
            <DialogDescription>
              Bạn có chắc muốn xóa danh mục <strong>"{portfolioName}"</strong>?
              Tất cả tài sản và lịch sử giao dịch sẽ bị xóa vĩnh viễn.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Hủy</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {deleting ? "Đang xóa..." : "Xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
