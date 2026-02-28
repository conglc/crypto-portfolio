import { NextRequest, NextResponse } from "next/server"
import { getCryptoPrices } from "@/lib/coingecko"

export async function GET(request: NextRequest) {
  const ids = request.nextUrl.searchParams.get("ids")

  if (!ids) {
    return NextResponse.json({ error: "Missing ids parameter" }, { status: 400 })
  }

  const coinIds = ids.split(",").filter(Boolean).slice(0, 50) // Max 50 coins
  const prices = await getCryptoPrices(coinIds)

  return NextResponse.json(prices, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
    },
  })
}
