"use client"

import type React from "react"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, Wrench, Phone } from "lucide-react"
import type { User } from "@/hooks/use-auth"
import { useDashboardData } from "@/hooks/use-dashboard-data"

export function RscDashboard({ user }: { user: User }) {
  const { stats, loading, error } = useDashboardData()

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">RSC Dashboard</h1>
          <p className="text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">RSC Dashboard</h1>
          <p className="text-red-600">Error loading dashboard: {error}</p>
        </div>
      </div>
    )
  }

  const dashboardStats = [
    { label: "Total Clients", value: stats.totalClients.toString(), icon: Users, color: "bg-blue-50 text-blue-600" },
    { label: "Active Repairs", value: stats.activeRepairs.toString(), icon: Wrench, color: "bg-orange-50 text-orange-600" },
    { label: "Follow-ups Needed", value: stats.pendingRepairs.toString(), icon: Phone, color: "bg-purple-50 text-purple-600" },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">RSC Dashboard</h1>
        <p className="text-muted-foreground">Welcome, {user.firstName} {user.lastName}. Manage clients and repairs.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {dashboardStats.map((stat) => {
          const Icon = stat.icon as React.ComponentType<{ className: string }>
          return (
            <Card key={stat.label} className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">{stat.label}</p>
                  <p className="text-2xl font-bold mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <Button className="w-full justify-start">+ New Client</Button>
            <Button className="w-full justify-start bg-transparent" variant="outline">
              + New Repair
            </Button>
          </div>
        </Card>

        {/* Recent Clients */}
        <Card className="lg:col-span-2 p-6">
          <h2 className="text-lg font-bold mb-4">Recent Clients</h2>
          <div className="space-y-3">
            {[
              { name: "Acme Corp", phone: "01234567890", lastRepair: "2025-01-15" },
              { name: "Tech Solutions", phone: "01234567891", lastRepair: "2025-01-14" },
              { name: "Office Plus", phone: "01234567892", lastRepair: "2025-01-13" },
            ].map((client) => (
              <div key={client.name} className="flex justify-between items-center py-3 border-b last:border-0">
                <div>
                  <p className="font-medium">{client.name}</p>
                  <p className="text-xs text-muted-foreground">{client.phone}</p>
                </div>
                <span className="text-xs text-muted-foreground">{client.lastRepair}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
