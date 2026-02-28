"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { z } from "zod"
import type { PortfolioWithHoldings } from "@/types"

const portfolioSchema = z.object({
  name: z.string().min(1, "Tên không được để trống").max(100),
  description: z.string().max(500).optional(),
})

export async function getPortfolios() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  const { data, error } = await supabase
    .from("portfolios")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) throw error
  return data
}

export async function getPortfolio(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  const { data, error } = await supabase
    .from("portfolios")
    .select("*, holdings(*)")
    .eq("id", id)
    .single() as { data: PortfolioWithHoldings | null; error: unknown }

  if (error) throw error
  return data
}

export async function createPortfolio(_: unknown, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  const parsed = portfolioSchema.safeParse({
    name: formData.get("name") as string,
    description: formData.get("description") as string || undefined,
  })
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const { error } = await supabase.from("portfolios").insert({
    ...parsed.data,
    user_id: user.id,
  })

  if (error) return { error: error.message }
  revalidatePath("/portfolios")
  revalidatePath("/dashboard")
  return { success: true }
}

export async function updatePortfolio(id: string, _: unknown, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  const parsed = portfolioSchema.safeParse({
    name: formData.get("name") as string,
    description: formData.get("description") as string || undefined,
  })
  if (!parsed.success) return { error: parsed.error.errors[0].message }

  const { error } = await supabase
    .from("portfolios")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)

  if (error) return { error: error.message }
  revalidatePath("/portfolios")
  revalidatePath(`/portfolios/${id}`)
  return { success: true }
}

export async function deletePortfolio(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Unauthorized")

  const { error } = await supabase
    .from("portfolios")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)

  if (error) return { error: error.message }
  revalidatePath("/portfolios")
  revalidatePath("/dashboard")
  return { success: true }
}
