"use client"

import type React from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, Wrench, Package, FileText, AlertTriangle } from "lucide-react"
import type { User } from "@/hooks/use-auth"
import { useDashboardData } from "@/hooks/use-dashboard-data"

export function ResponsableDashboard({ user }: { user: User }) {
  const { stats, loading, error } = useDashboardData()

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Responsable Dashboard</h1>
          <p className="text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Responsable Dashboard</h1>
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
        <h1 className="text-3xl font-bold mb-2">Responsable Dashboard</h1>
        <p className="text-muted-foreground">Welcome, {user.firstName} {user.lastName}. Supervise operations and manage billing.</p>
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
        {/* Repair Management */}
        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">Repair Management</h2>
          <div className="space-y-2">
            <Button className="w-full justify-start">Assign Technicians</Button>
            <Button className="w-full justify-start bg-transparent" variant="outline">
              View All Repairs
            </Button>
            <Button className="w-full justify-start bg-transparent" variant="outline">
              Repair Statistics
            </Button>
          </div>
        </Card>

        {/* Billing & Stock */}
        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">Billing & Stock</h2>
          <div className="space-y-2">
            <Button className="w-full justify-start">Generate Invoice</Button>
            <Button className="w-full justify-start bg-transparent" variant="outline">
              View Stock Levels
            </Button>
            <Button className="w-full justify-start bg-transparent" variant="outline">
              Stock Alerts
            </Button>
          </div>
        </Card>
      </div>

      {/* Alerts Section */}
      <Card className="p-6">
        <h2 className="text-lg font-bold mb-4">Active Alerts</h2>
        <div className="space-y-3">
          {[
            { type: "Low Stock", item: "Spare Part XYZ", urgency: "High" },
            { type: "Repair Delay", item: "Client ABC", urgency: "Medium" },
            { type: "Pending Invoice", item: "Invoice #1234", urgency: "Low" },
          ].map((alert, idx) => (
            <div key={idx} className="flex justify-between items-center py-3 border-b last:border-0">
              <div className="flex items-center gap-3">
                <AlertTriangle className={`w-4 h-4 ${
                  alert.urgency === 'High' ? 'text-red-500' : 
                  alert.urgency === 'Medium' ? 'text-yellow-500' : 'text-blue-500'
                }`} />
                <div>
                  <p className="font-medium">{alert.type}</p>
                  <p className="text-sm text-muted-foreground">{alert.item}</p>
                </div>
              </div>
              <span className={`text-xs px-2 py-1 rounded ${
                alert.urgency === 'High' ? 'bg-red-100 text-red-700' : 
                alert.urgency === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'
              }`}>
                {alert.urgency}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
