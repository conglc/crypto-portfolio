import { createClient } from "@/lib/supabase/server"
import { signOut } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { LogOut, User } from "lucide-react"

export async function Header() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const name = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User"

  return (
    <header className="h-16 border-b bg-white flex items-center justify-between px-6">
      <div className="lg:hidden font-bold text-lg text-slate-900">CryptoPort</div>
      <div className="hidden lg:block" />

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="w-4 h-4 text-primary" />
          </div>
          <span className="hidden sm:block font-medium">{name}</span>
        </div>

        <form action={signOut}>
          <Button variant="ghost" size="sm" type="submit" className="gap-2 text-slate-600">
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:block">Đăng xuất</span>
          </Button>
        </form>
      </div>
    </header>
  )
}
