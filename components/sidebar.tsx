"use client"

import type React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Users, Wrench, Package, FileText, Settings, LogOut, LayoutDashboard, UserCog } from "lucide-react"
import type { UserRole } from "@/components/auth-provider"

const navigationByRole: Record<UserRole, { href: string; icon: React.ReactNode; label: string }[]> = {
  admin: [
    { href: "/dashboard", icon: <LayoutDashboard className="w-5 h-5" />, label: "Dashboard" },
    { href: "/users", icon: <UserCog className="w-5 h-5" />, label: "Users" },
    { href: "/clients", icon: <Users className="w-5 h-5" />, label: "Clients" },
    { href: "/repairs", icon: <Wrench className="w-5 h-5" />, label: "Repairs" },
    { href: "/invoices", icon: <FileText className="w-5 h-5" />, label: "Invoices" },
    { href: "/inventory", icon: <Package className="w-5 h-5" />, label: "Inventory" },
  ],
  rsc: [
    { href: "/dashboard", icon: <LayoutDashboard className="w-5 h-5" />, label: "Dashboard" },
    { href: "/clients", icon: <Users className="w-5 h-5" />, label: "Clients" },
    { href: "/repairs", icon: <Wrench className="w-5 h-5" />, label: "Repairs" },
  ],
  customer_service_manager: [
    { href: "/dashboard", icon: <LayoutDashboard className="w-5 h-5" />, label: "Dashboard" },
    { href: "/repairs", icon: <Wrench className="w-5 h-5" />, label: "Repairs" },
    { href: "/invoices", icon: <FileText className="w-5 h-5" />, label: "Invoices" },
  ],
  responsable: [
    { href: "/dashboard", icon: <LayoutDashboard className="w-5 h-5" />, label: "Dashboard" },
    { href: "/repairs", icon: <Wrench className="w-5 h-5" />, label: "Repairs" },
    { href: "/invoices", icon: <FileText className="w-5 h-5" />, label: "Invoices" },
    { href: "/inventory", icon: <Package className="w-5 h-5" />, label: "Inventory" },
  ],
  technician: [
    { href: "/dashboard", icon: <LayoutDashboard className="w-5 h-5" />, label: "Dashboard" },
    { href: "/repairs", icon: <Wrench className="w-5 h-5" />, label: "My Repairs" },
  ],
}

export function Sidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const isActive = (path: string) => pathname === path

  const navItems = user ? navigationByRole[user.role] || [] : []

  const handleLogout = () => {
    logout()
    window.location.href = "/login"
  }

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border h-screen flex flex-col fixed left-0 top-0">
      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
        {navItems.map((item) => (
          <SidebarLink
            key={item.href}
            href={item.href}
            icon={item.icon}
            label={item.label}
            active={isActive(item.href)}
          />
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-4 space-y-2">
        {user?.role === "admin" && (
          <SidebarLink
            href="/settings"
            icon={<Settings className="w-5 h-5" />}
            label="Settings"
            active={isActive("/settings")}
          />
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 text-sidebar-foreground hover:bg-sidebar-accent rounded-md transition-colors text-sm"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}

function SidebarLink({
  href,
  icon,
  label,
  active,
}: {
  href: string
  icon: React.ReactNode
  label: string
  active: boolean
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-sm font-medium ${
        active
          ? "bg-sidebar-primary text-sidebar-primary-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent"
      }`}
    >
      {icon}
      <span>{label}</span>
    </Link>
  )
}
