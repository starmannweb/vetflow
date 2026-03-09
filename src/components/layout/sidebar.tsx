"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession } from "next-auth/react"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Users,
  PawPrint,
  Syringe,
  Calendar,
  Scissors,
  History,
  DollarSign,
  Building2,
  UserCog,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

const menuItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "manager", "reception", "veterinarian", "groomer"] },
  { href: "/tutores", label: "Tutores", icon: Users, roles: ["admin", "manager", "reception", "veterinarian"] },
  { href: "/pets", label: "Pets", icon: PawPrint, roles: ["admin", "manager", "reception", "veterinarian", "groomer"] },
  { href: "/vacinas", label: "Vacinas", icon: Syringe, roles: ["admin", "manager", "reception", "veterinarian"] },
  { href: "/agenda", label: "Agenda", icon: Calendar, roles: ["admin", "manager", "reception", "veterinarian", "groomer"] },
  { href: "/banho-tosa", label: "Banho e Tosa", icon: Scissors, roles: ["admin", "manager", "reception", "groomer"] },
  { href: "/historico", label: "Histórico", icon: History, roles: ["admin", "manager", "reception", "veterinarian"] },
  { href: "/financeiro", label: "Financeiro", icon: DollarSign, roles: ["admin", "manager"] },
  { href: "/empresa", label: "Empresa", icon: Building2, roles: ["admin"] },
  { href: "/usuarios", label: "Usuários", icon: UserCog, roles: ["admin"] },
]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [collapsed, setCollapsed] = useState(false)
  const userRole = (session?.user as any)?.role || "reception"

  const filteredItems = menuItems.filter((item) => item.roles.includes(userRole))

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen border-r bg-card transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex h-16 items-center justify-between border-b px-4">
        {!collapsed && (
          <Link href="/dashboard" className="flex items-center gap-2">
            <PawPrint className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold text-primary">PetFlow</span>
          </Link>
        )}
        {collapsed && (
          <Link href="/dashboard" className="mx-auto">
            <PawPrint className="h-7 w-7 text-primary" />
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          className={cn("h-8 w-8", collapsed && "hidden")}
          onClick={() => setCollapsed(!collapsed)}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>

      {collapsed && (
        <div className="flex justify-center py-2">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCollapsed(false)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      <nav className="flex flex-col gap-1 p-2 pt-4">
        {filteredItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                collapsed && "justify-center px-2"
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
