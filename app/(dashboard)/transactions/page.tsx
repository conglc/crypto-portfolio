import { getTransactions } from "@/lib/actions/transactions"
import { formatCurrency, formatNumber } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeftRight } from "lucide-react"

export const revalidate = 0

export default async function TransactionsPage() {
  const transactions = await getTransactions()

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Lịch sử giao dịch</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {transactions.length} giao dịch gần nhất
          </p>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <ArrowLeftRight className="w-16 h-16 text-muted-foreground/30 mb-4" />
          <h2 className="text-xl font-semibold text-muted-foreground">Chưa có giao dịch</h2>
          <p className="text-muted-foreground mt-2">Thêm tài sản vào danh mục để tạo giao dịch</p>
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Ngày</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Loại</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Tài sản</th>
                    <th className="text-left text-xs font-medium text-muted-foreground px-4 py-3">Danh mục</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Số lượng</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Giá</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Tổng</th>
                    <th className="text-right text-xs font-medium text-muted-foreground px-4 py-3">Phí</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                        {new Date(tx.date).toLocaleDateString("vi-VN", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={tx.type === "BUY" ? "success" : "danger"} className="text-xs">
                          {tx.type === "BUY" ? "Mua" : "Bán"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-sm font-medium">{tx.name}</p>
                          <p className="text-xs text-muted-foreground">{tx.ticker}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {tx.portfolios?.name ?? "-"}
                      </td>
                      <td className="px-4 py-3 text-sm text-right">{formatNumber(tx.quantity, 6)}</td>
                      <td className="px-4 py-3 text-sm text-right">{formatCurrency(tx.price)}</td>
                      <td className="px-4 py-3 text-sm font-medium text-right">{formatCurrency(tx.total)}</td>
                      <td className="px-4 py-3 text-sm text-right text-muted-foreground">
                        {tx.fee > 0 ? formatCurrency(tx.fee) : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
