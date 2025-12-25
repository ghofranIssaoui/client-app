"use client"

import type React from "react"
import { Card } from "@/components/ui/card"
import { Wrench, Package, FileText, TrendingDown } from "lucide-react"
import type { User } from "@/hooks/use-auth"
import { useDashboardData } from "@/hooks/use-dashboard-data"

export function CustomerServiceDashboard({ user }: { user: User }) {
  const { stats, loading, error } = useDashboardData()

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Customer Service Dashboard</h1>
          <p className="text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Customer Service Dashboard</h1>
          <p className="text-red-600">Error loading dashboard: {error}</p>
        </div>
      </div>
    )
  }

  const dashboardStats = [
    { label: "Pending Repairs", value: stats.pendingRepairs.toString(), icon: Wrench, color: "bg-blue-50 text-blue-600" },
    { label: "Low Stock Items", value: stats.lowStockItems.toString(), icon: Package, color: "bg-red-50 text-red-600" },
    { label: "Unpaid Invoices", value: stats.pendingInvoices.toString(), icon: FileText, color: "bg-orange-50 text-orange-600" },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Customer Service Dashboard</h1>
        <p className="text-muted-foreground">Welcome, {user.firstName} {user.lastName}. Manage repairs, stock, and billing.</p>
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

      {/* Work Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Repairs */}
        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">Repairs to Process</h2>
          <div className="space-y-3">
            {[
              { id: "#REP-001", status: "Completed", daysWaiting: 2 },
              { id: "#REP-002", status: "Completed", daysWaiting: 1 },
              { id: "#REP-003", status: "In Progress", daysWaiting: 5 },
            ].map((repair) => (
              <div key={repair.id} className="flex justify-between items-center py-3 border-b last:border-0">
                <div>
                  <p className="font-medium">{repair.id}</p>
                  <p className="text-xs text-muted-foreground">{repair.status}</p>
                </div>
                <span className="text-xs text-muted-foreground">{repair.daysWaiting} days</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Stock Alerts */}
        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">Stock Alerts</h2>
          <div className="space-y-3">
            {[
              { item: "Toner HP Q2612A", stock: 2, threshold: 10 },
              { item: "Paper Sheets A4", stock: 5, threshold: 50 },
              { item: "Ink Cartridge", stock: 3, threshold: 15 },
            ].map((alert) => (
              <div key={alert.item} className="flex justify-between items-center py-3 border-b last:border-0">
                <div>
                  <p className="font-medium text-sm">{alert.item}</p>
                  <p className="text-xs text-muted-foreground">
                    Stock: {alert.stock}/{alert.threshold}
                  </p>
                </div>
                <TrendingDown className="w-4 h-4 text-red-600" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
