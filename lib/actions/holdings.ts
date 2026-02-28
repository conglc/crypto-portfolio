"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { z } from "zod"
import type { Holding } from "@/types"

const addHoldingSchema = z.object({
  portfolio_id: z.string().uuid(),
  coingecko_id: z.string().min(1),
  name: z.string().min(1),
  ticker: z.string().min(1),
  quantity: z.number().positive("Số lượng phải > 0"),
  price: z.number().positive("Giá phải > 0"),
  fee: z.number().min(0).default(0),
  date: z.string().optional(),
  notes: z.string().optional(),
})

export type AddHoldingInput = z.infer<typeof addHoldingSchema>

export async function addHolding(input: AddHoldingInput) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const parsed = addHoldingSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const { portfolio_id, coingecko_id, name, ticker, quantity, price, fee, date, notes } = parsed.data

  // Verify ownership
  const { data: portfolio } = await supabase
    .from("portfolios")
    .select("id")
    .eq("id", portfolio_id)
    .eq("user_id", user.id)
    .single()

  if (!portfolio) return { error: "Portfolio không tồn tại" }

  const total = quantity * price + fee

  // Check if holding already exists
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: existingRaw } = await supabase
    .from("holdings")
    .select("*")
    .eq("portfolio_id", portfolio_id)
    .eq("coingecko_id", coingecko_id)
    .maybeSingle()
  const existing = existingRaw as Holding | null

  let holdingId: string

  if (existing) {
    const newQty = existing.quantity + quantity
    const newAvg = (existing.quantity * existing.avg_buy_price + quantity * price) / newQty

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result1 = await (supabase.from("holdings") as any)
      .update({ quantity: newQty, avg_buy_price: newAvg, updated_at: new Date().toISOString() })
      .eq("id", existing.id)
      .select("id")
      .single() as { data: { id: string } | null; error: { message: string } | null }

    if (result1.error) return { error: result1.error.message }
    holdingId = result1.data!.id
  } else {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result2 = await (supabase.from("holdings") as any)
      .insert({ portfolio_id, coingecko_id, name, ticker, quantity, avg_buy_price: price })
      .select("id")
      .single() as { data: { id: string } | null; error: { message: string } | null }

    if (result2.error) return { error: result2.error.message }
    holdingId = result2.data!.id
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: txError } = await (supabase.from("transactions") as any).insert({
    portfolio_id,
    holding_id: holdingId,
    coingecko_id,
    name,
    ticker,
    type: "BUY",
    quantity,
    price,
    total,
    fee,
    notes: notes ?? null,
    date: date ?? new Date().toISOString(),
  })

  if (txError) return { error: (txError as { message: string }).message }

  revalidatePath(`/portfolios/${portfolio_id}`)
  revalidatePath("/dashboard")
  return { success: true }
}

export async function sellHolding(input: {
  holding_id: string
  portfolio_id: string
  quantity: number
  price: number
  fee?: number
  date?: string
  notes?: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const { holding_id, portfolio_id, quantity, price, fee = 0, date, notes } = input

  const { data: holdingRaw } = await supabase
    .from("holdings")
    .select("*")
    .eq("id", holding_id)
    .maybeSingle()
  const holding = holdingRaw as Holding | null

  if (!holding) return { error: "Không tìm thấy tài sản" }
  if (holding.quantity < quantity)
    return { error: `Không đủ số lượng. Hiện có: ${holding.quantity}` }

  const newQty = holding.quantity - quantity
  const total = quantity * price - fee

  if (newQty === 0) {
    await supabase.from("holdings").delete().eq("id", holding_id)
  } else {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from("holdings") as any)
      .update({ quantity: newQty, updated_at: new Date().toISOString() })
      .eq("id", holding_id)
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: txError } = await (supabase.from("transactions") as any).insert({
    portfolio_id,
    holding_id: newQty === 0 ? null : holding_id,
    coingecko_id: holding.coingecko_id,
    name: holding.name,
    ticker: holding.ticker,
    type: "SELL",
    quantity,
    price,
    total,
    fee,
    notes: notes ?? null,
    date: date ?? new Date().toISOString(),
  })

  if (txError) return { error: (txError as { message: string }).message }

  revalidatePath(`/portfolios/${portfolio_id}`)
  revalidatePath("/dashboard")
  return { success: true }
}

export async function deleteHolding(holdingId: string, portfolioId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const { error } = await supabase.from("holdings").delete().eq("id", holdingId)
  if (error) return { error: error.message }

  revalidatePath(`/portfolios/${portfolioId}`)
  revalidatePath("/dashboard")
  return { success: true }
}
