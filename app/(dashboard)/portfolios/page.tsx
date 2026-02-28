import { getCryptoPrices } from "@/lib/coingecko"
import { createClient } from "@/lib/supabase/server"
import { enrichHoldingsWithPrices, calcPortfolioStats } from "@/lib/utils"
import { PortfolioCard } from "@/components/portfolio/portfolio-card"
import { CreatePortfolioDialog } from "@/components/portfolio/create-portfolio-dialog"
import { Briefcase } from "lucide-react"
import type { PortfolioWithHoldings } from "@/types"

export const revalidate = 60

export default async function PortfoliosPage() {
  const supabase = await createClient()

  const { data: portfolios } = await supabase
    .from("portfolios")
    .select("*, holdings(*)")
    .order("created_at", { ascending: false }) as { data: PortfolioWithHoldings[] | null }

  const allCoinIds = [
    ...new Set(
      (portfolios ?? []).flatMap((p) => p.holdings.map((h) => h.coingecko_id))
    ),
  ]

  const prices = await getCryptoPrices(allCoinIds)

  const portfolioStats = (portfolios ?? []).map((p) => ({
    portfolio: p,
    stats: calcPortfolioStats(enrichHoldingsWithPrices(p.holdings, prices)),
    holdingCount: p.holdings.length,
  }))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Danh mục đầu tư</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {portfolioStats.length} danh mục
          </p>
        </div>
        <CreatePortfolioDialog />
      </div>

      {portfolioStats.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Briefcase className="w-16 h-16 text-muted-foreground/30 mb-4" />
          <h2 className="text-xl font-semibold text-muted-foreground">Chưa có danh mục</h2>
          <p className="text-muted-foreground mt-2 mb-6">
            Tạo danh mục để bắt đầu theo dõi đầu tư
          </p>
          <CreatePortfolioDialog />
        </div>
      ) : (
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
      )}
    </div>
  )
}
