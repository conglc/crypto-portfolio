"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { z } from "zod"

const signInSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
})

const signUpSchema = signInSchema.extend({
  fullName: z.string().min(1, "Họ tên không được để trống"),
})

export async function signIn(_: unknown, formData: FormData) {
  const supabase = await createClient()

  const raw = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  }

  const parsed = signInSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const { error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error) return { error: "Email hoặc mật khẩu không đúng" }

  revalidatePath("/", "layout")
  redirect("/dashboard")
}

export async function signUp(_: unknown, formData: FormData) {
  const supabase = await createClient()

  const raw = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    fullName: formData.get("fullName") as string,
  }

  const parsed = signUpSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
    },
  })

  if (error) {
    if (error.message.includes("already registered")) {
      return { error: "Email này đã được đăng ký" }
    }
    return { error: error.message }
  }

  return { success: true, message: "Kiểm tra email để xác nhận tài khoản!" }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath("/", "layout")
  redirect("/login")
}
