"use client"

import { useActionState } from "react"
import { signUp } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function RegisterForm() {
  const [state, action, pending] = useActionState(signUp, null)

  if (state?.success) {
    return (
      <div className="rounded-md bg-green-50 p-4 text-center">
        <p className="text-green-700 font-medium">Đăng ký thành công!</p>
        <p className="text-green-600 text-sm mt-1">{state.message}</p>
      </div>
    )
  }

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="fullName">Họ và tên</Label>
        <Input
          id="fullName"
          name="fullName"
          type="text"
          placeholder="Nguyễn Văn A"
          required
          autoComplete="name"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="you@example.com"
          required
          autoComplete="email"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Mật khẩu</Label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="Tối thiểu 6 ký tự"
          required
          minLength={6}
          autoComplete="new-password"
        />
      </div>

      {state?.error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{state.error}</div>
      )}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
      </Button>
    </form>
  )
}
