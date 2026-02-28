const BASE_URL = "https://api.coingecko.com/api/v3"

function getHeaders(): HeadersInit {
  const apiKey = process.env.COINGECKO_API_KEY
  if (apiKey) {
    return { "x-cg-demo-api-key": apiKey, "Content-Type": "application/json" }
  }
  return { "Content-Type": "application/json" }
}

export async function getCryptoPrices(
  coinIds: string[]
): Promise<Record<string, { usd: number; usd_24h_change: number; usd_market_cap: number }>> {
  if (!coinIds.length) return {}

  const url = `${BASE_URL}/simple/price?ids=${coinIds.join(",")}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true`

  try {
    const res = await fetch(url, {
      headers: getHeaders(),
      next: { revalidate: 60 },
    })
    if (!res.ok) return {}
    return res.json()
  } catch {
    return {}
  }
}

export async function searchCoins(query: string): Promise<
  { id: string; name: string; symbol: string; thumb: string; large: string }[]
> {
  if (!query.trim()) return []

  const url = `${BASE_URL}/search?query=${encodeURIComponent(query)}`

  try {
    const res = await fetch(url, { headers: getHeaders() })
    if (!res.ok) return []

    const data = await res.json()
    return (data.coins ?? []).slice(0, 10).map(
      (c: { id: string; name: string; symbol: string; thumb: string; large: string }) => ({
        id: c.id,
        name: c.name,
        symbol: c.symbol.toUpperCase(),
        thumb: c.thumb,
        large: c.large,
      })
    )
  } catch {
    return []
  }
}

export async function getMarketChart(
  coinId: string,
  days = 30
): Promise<{ date: string; value: number }[]> {
  const url = `${BASE_URL}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}&interval=daily`

  try {
    const res = await fetch(url, {
      headers: getHeaders(),
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []

    const data = await res.json()
    return (data.prices ?? []).map(([timestamp, price]: [number, number]) => ({
      date: new Date(timestamp).toISOString().split("T")[0],
      value: price,
    }))
  } catch {
    return []
  }
}

export async function getTopCoins(limit = 20) {
  const url = `${BASE_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=false`

  try {
    const res = await fetch(url, {
      headers: getHeaders(),
      next: { revalidate: 300 },
    })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}
