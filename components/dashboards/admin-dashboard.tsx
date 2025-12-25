"use client"

import type React from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, Wrench, Package, FileText, Settings } from "lucide-react"
import type { User } from "@/hooks/use-auth"
import { useDashboardData } from "@/hooks/use-dashboard-data"

export function AdminDashboard({ user }: { user: User }) {
  const { stats, loading, error } = useDashboardData()

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Administrator Dashboard</h1>
          <p className="text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Administrator Dashboard</h1>
          <p className="text-red-600">Error loading dashboard: {error}</p>
        </div>
      </div>
    )
  }

  const dashboardStats = [
    { label: "Total Clients", value: stats.totalClients.toString(), icon: Users, color: "bg-blue-50 text-blue-600" },
    { label: "Active Repairs", value: stats.activeRepairs.toString(), icon: Wrench, color: "bg-orange-50 text-orange-600" },
    { label: "Low Stock Items", value: stats.lowStockItems.toString(), icon: Package, color: "bg-red-50 text-red-600" },
    { label: "Pending Invoices", value: stats.pendingInvoices.toString(), icon: FileText, color: "bg-green-50 text-green-600" },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Administrator Dashboard</h1>
        <p className="text-muted-foreground">Welcome, {user.firstName} {user.lastName}. Full system overview and management.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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

      {/* Management Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Management */}
        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">System Management</h2>
          <div className="space-y-2">
            <Button className="w-full justify-start">Manage Users</Button>
            <Button className="w-full justify-start bg-transparent" variant="outline">
              System Settings
            </Button>
            <Button className="w-full justify-start bg-transparent" variant="outline">
              View Audit Logs
            </Button>
          </div>
        </Card>

        {/* Quick Stats */}
        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {[
              { activity: "New user created", time: "2 hours ago" },
              { activity: "Repair completed", time: "4 hours ago" },
              { activity: "Stock updated", time: "6 hours ago" },
            ].map((item, idx) => (
              <div key={idx} className="flex justify-between items-center py-2 border-b last:border-0">
                <p className="text-sm">{item.activity}</p>
                <p className="text-xs text-muted-foreground">{item.time}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
