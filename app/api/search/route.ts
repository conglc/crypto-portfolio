import { NextRequest, NextResponse } from "next/server"
import { searchCoins } from "@/lib/coingecko"

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")

  if (!query || query.length < 2) {
    return NextResponse.json([])
  }

  const results = await searchCoins(query)
  return NextResponse.json(results)
}
