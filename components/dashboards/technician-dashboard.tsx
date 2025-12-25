"use client"

import type React from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Wrench, CheckCircle, Clock, Package } from "lucide-react"
import type { User } from "@/hooks/use-auth"
import { useDashboardData } from "@/hooks/use-dashboard-data"

export function TechnicianDashboard({ user }: { user: User }) {
  const { stats, loading, error } = useDashboardData()

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Technician Dashboard</h1>
          <p className="text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Technician Dashboard</h1>
          <p className="text-red-600">Error loading dashboard: {error}</p>
        </div>
      </div>
    )
  }

  const dashboardStats = [
    { label: "Assigned Repairs", value: stats.activeRepairs.toString(), icon: Wrench, color: "bg-blue-50 text-blue-600" },
    { label: "Completed Today", value: stats.completedRepairs.toString(), icon: CheckCircle, color: "bg-green-50 text-green-600" },
    { label: "In Progress", value: stats.inProgressRepairs.toString(), icon: Clock, color: "bg-orange-50 text-orange-600" },
    { label: "Parts Available", value: stats.lowStockItems.toString(), icon: Package, color: "bg-purple-50 text-purple-600" },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Technician Dashboard</h1>
        <p className="text-muted-foreground">Welcome, {user.firstName} {user.lastName}. Manage your assigned repairs.</p>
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

      {/* Assigned Repairs */}
      <Card className="p-6">
        <h2 className="text-lg font-bold mb-4">Your Assigned Repairs</h2>
        <div className="space-y-3">
          {stats.assignedRepairs.length > 0 ? (
            stats.assignedRepairs.map((repair) => (
              <div key={repair.id} className="flex justify-between items-center py-3 border-b last:border-0">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <p className="font-medium">{repair.id}</p>
                    <span className={`text-xs px-2 py-1 rounded ${
                      repair.priority === 'High' ? 'bg-red-100 text-red-700' : 
                      repair.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {repair.priority}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{repair.client} - {repair.device}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded ${
                    repair.status === 'In Progress' ? 'bg-blue-100 text-blue-700' : 
                    repair.status === 'Waiting Parts' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {repair.status}
                  </span>
                  <Button size="sm" variant="outline">Update</Button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground text-center py-8">No assigned repairs found</p>
          )}
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <Button className="w-full justify-start">Update Repair Status</Button>
            <Button className="w-full justify-start bg-transparent" variant="outline">
              Check Parts Availability
            </Button>
            <Button className="w-full justify-start bg-transparent" variant="outline">
              Add Technical Notes
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">Parts Inventory</h2>
          <div className="space-y-3">
          {stats.inventoryItems.length > 0 ? (
            stats.inventoryItems.map((part) => (
              <div key={part.part} className="flex justify-between items-center py-2 border-b last:border-0">
                <div>
                  <p className="font-medium text-sm">{part.part}</p>
                  <p className="text-xs text-muted-foreground">Location: {part.location}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded ${
                  part.stock > 10 ? 'bg-green-100 text-green-700' : 
                  part.stock > 5 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                }`}>
                  Stock: {part.stock}
                </span>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground text-center py-8">No inventory data available</p>
          )}
        </div>
        </Card>
      </div>
    </div>
  )
}
