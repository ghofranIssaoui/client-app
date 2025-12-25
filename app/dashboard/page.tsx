"use client"

import { useAuth } from "@/hooks/use-auth"
import { LayoutWrapper } from "@/components/layout-wrapper"
import { AdminDashboard } from "@/components/dashboards/admin-dashboard"
import { RscDashboard } from "@/components/dashboards/rsc-dashboard"
import { ResponsableDashboard } from "@/components/dashboards/responsable-dashboard"
import { TechnicianDashboard } from "@/components/dashboards/technician-dashboard"

export default function DashboardPage() {
  const { user } = useAuth()

  console.log('Current user role:', user?.role)
  console.log('User object:', user)

  return (
    <LayoutWrapper>
      {!user ? (
        <div>Loading...</div>
      ) : user.role === "admin" ? (
        <AdminDashboard user={user} />
      ) : user.role === "rsc" ? (
        <RscDashboard user={user} />
      ) : user.role === "customer_service_manager" || user.role === "responsable" ? (
        <ResponsableDashboard user={user} />
      ) : (
        <TechnicianDashboard user={user} />
      )}
    </LayoutWrapper>
  )
}
