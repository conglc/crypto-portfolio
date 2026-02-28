"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import type { TransactionWithPortfolio } from "@/types"

export async function getTransactions(portfolioId?: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  let query = supabase
    .from("transactions")
    .select("*, portfolios(name)")
    .order("date", { ascending: false })
    .limit(200)

  if (portfolioId) {
    query = query.eq("portfolio_id", portfolioId)
  }

  const { data, error } = await query as { data: TransactionWithPortfolio[] | null; error: unknown }
  if (error) throw error
  return data ?? []
}

export async function deleteTransaction(id: string, portfolioId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const { error } = await supabase.from("transactions").delete().eq("id", id)
  if (error) return { error: error.message }

  revalidatePath(`/portfolios/${portfolioId}`)
  revalidatePath("/transactions")
  return { success: true }
}
