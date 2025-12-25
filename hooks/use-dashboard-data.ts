"use client"

import { useState, useEffect } from "react"
import { api } from "@/lib/api"

interface DashboardStats {
  totalClients: number
  activeRepairs: number
  lowStockItems: number
  pendingInvoices: number
  totalUsers: number
  completedRepairs: number
  pendingRepairs: number
  inProgressRepairs: number
  assignedRepairs: any[]
  inventoryItems: any[]
}

export function useDashboardData() {
  const [stats, setStats] = useState<DashboardStats>({
    totalClients: 0,
    activeRepairs: 0,
    lowStockItems: 0,
    pendingInvoices: 0,
    totalUsers: 0,
    completedRepairs: 0,
    pendingRepairs: 0,
    inProgressRepairs: 0,
    assignedRepairs: [],
    inventoryItems: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError(null)

        // Fetch clients count
        let totalClients = 0
        try {
          const clientsResponse = await api.getClients()
          totalClients = Array.isArray(clientsResponse.data) ? clientsResponse.data.length : 0
        } catch (err) {
          console.log('Cannot fetch clients - permission denied or API error:', err)
          // Set default value for clients if permission denied
        }

        // Fetch repairs for stats and assigned repairs
        let activeRepairs = 0, completedRepairs = 0, pendingRepairs = 0, inProgressRepairs = 0
        let assignedRepairs: any[] = []
        try {
          const repairsResponse = await api.getRepairs()
          const repairs = Array.isArray(repairsResponse.data) ? repairsResponse.data : []
          
          activeRepairs = repairs.filter((r: any) => 
            r.status === 'deposited' || r.status === 'in-progress'
          ).length
          
          completedRepairs = repairs.filter((r: any) => r.status === 'completed').length
          pendingRepairs = repairs.filter((r: any) => r.status === 'deposited').length
          inProgressRepairs = repairs.filter((r: any) => r.status === 'in-progress').length
          
          // Get assigned repairs (for technician dashboard)
          assignedRepairs = repairs.slice(0, 5).map((r: any) => ({
            id: `#REP-${r._id?.slice(-6).toUpperCase() || '000'}`,
            client: r.clientId?.name || 'Unknown Client',
            device: r.device || 'Unknown Device',
            status: r.status === 'in-progress' ? 'In Progress' : 
                   r.status === 'deposited' ? 'Not Started' : 
                   r.status === 'completed' ? 'Completed' : 'Waiting Parts',
            priority: r.priority || 'Medium'
          }))
        } catch (err) {
          console.log('Cannot fetch repairs - permission denied or API error:', err)
          // Set default values for repairs if permission denied
        }

        // Fetch users count (admin only)
        let totalUsers = 0
        try {
          const usersResponse = await api.getUsers()
          totalUsers = Array.isArray(usersResponse.data) ? usersResponse.data.length : 0
        } catch (err) {
          // User might not have permission to view users
          console.log('Cannot fetch users - permission denied')
        }

        // Fetch inventory data
        let lowStockItems = 0
        let inventoryItems: any[] = []
        try {
          const inventoryResponse = await api.getInventory()
          const items = Array.isArray(inventoryResponse.data) ? inventoryResponse.data : []
          
          lowStockItems = items.filter((item: any) => item.quantity <= item.minStock).length
          
          // Get sample inventory items for dashboard
          inventoryItems = items.slice(0, 3).map((item: any) => ({
            part: item.name || 'Unknown Part',
            stock: item.quantity || 0,
            location: item.location || 'A1'
          }))
        } catch (err) {
          console.log('Cannot fetch inventory - permission denied or API error:', err)
          // Set default values for inventory if permission denied
          lowStockItems = 0
          inventoryItems = [
            { part: "Screen 15.6\"", stock: 8, location: "A1" },
            { part: "Keyboard Laptop", stock: 12, location: "B2" },
            { part: "RAM 8GB DDR4", stock: 5, location: "C3" },
          ]
        }

        // TODO: Implement invoices API
        const pendingInvoices = 0 // Will be implemented when invoice API is ready

        setStats({
          totalClients,
          activeRepairs,
          lowStockItems,
          pendingInvoices,
          totalUsers,
          completedRepairs,
          pendingRepairs,
          inProgressRepairs,
          assignedRepairs,
          inventoryItems,
        })
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err)
        const errorMessage = err instanceof Error ? err.message : 'Failed to load dashboard data'
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  return { stats, loading, error }
}
