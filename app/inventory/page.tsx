"use client"

import { LayoutWrapper } from "@/components/layout-wrapper"
import { useAuth } from "@/hooks/use-auth"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, AlertTriangle } from "lucide-react"
import { useState, useEffect } from "react"
import { api } from "@/lib/api"

interface InventoryItem {
  _id: string
  name: string
  sku: string
  category: string
  quantity: number
  minStock: number
  price: number
  supplier: string
  createdAt: string
  updatedAt: string
}

interface InventoryStats {
  totalItems: number
  totalValue: number
  uniqueItemsCount: number
  avgUnitPrice: number
  lowStockAlerts: number
}

export default function InventoryPage() {
  const { user } = useAuth()
  const [showAdd, setShowAdd] = useState(false)
  const [items, setItems] = useState<InventoryItem[]>([])
  const [stats, setStats] = useState<InventoryStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  
  // Form state for new inventory item
  const [newItem, setNewItem] = useState({
    name: "",
    sku: "",
    category: "Parts",
    quantity: "",
    minStock: "",
    price: "",
    supplier: "",
  })

  // Fetch data on component mount
  useEffect(() => {
    fetchInventory()
    fetchStats()
  }, [])

  const fetchInventory = async () => {
    try {
      const response = await api.getInventory()
      const inventoryData = Array.isArray(response) ? response : response.data || []
      setItems(inventoryData as InventoryItem[])
    } catch (error) {
      setError("Failed to fetch inventory")
    }
  }

  const fetchStats = async () => {
    try {
      const response = await api.getInventoryStats()
      const statsData = response.data || response
      setStats(statsData as InventoryStats)
    } catch (error) {
      console.error("Failed to fetch stats:", error)
    } finally {
      setLoading(false)
    }
  }

  // Handle form submission for new inventory item
  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newItem.name || !newItem.sku || !newItem.quantity || !newItem.minStock) {
      alert("Please fill in all required fields")
      return
    }

    try {
      const itemData = {
        name: newItem.name,
        sku: newItem.sku,
        category: newItem.category || "General",
        quantity: parseInt(newItem.quantity),
        minStock: parseInt(newItem.minStock),
        price: newItem.price ? parseFloat(newItem.price) : 0,
        supplier: newItem.supplier || "Unknown",
      }

      await api.createInventoryItem(itemData)
      
      // Reset form and close modal
      setNewItem({
        name: "",
        sku: "",
        category: "Parts",
        quantity: "",
        minStock: "",
        price: "",
        supplier: "",
      })
      setShowAdd(false)
      
      // Refresh inventory list and stats
      fetchInventory()
      fetchStats()
    } catch (error) {
      console.error("Error creating inventory item:", error)
      alert("Failed to create inventory item")
    }
  }

  const lowStockItems = items.filter((item) => item.quantity <= item.minStock)

  // Handle automatic stock decrement when parts are used in repairs
  const decrementStock = async (partName: string, quantity: number = 1) => {
    try {
      // Find the inventory item by name or SKU
      const item = items.find(item => 
        item.name.toLowerCase().includes(partName.toLowerCase()) ||
        item.sku.toLowerCase().includes(partName.toLowerCase())
      )
      
      if (item) {
        const newQuantity = item.quantity - quantity
        await api.updateInventoryItem(item._id, { quantity: newQuantity })
        
        // Check for low stock alert
        if (newQuantity <= item.minStock) {
          alert(`Low stock alert: ${item.name} (${item.sku}) has ${newQuantity} units remaining (min: ${item.minStock})`)
        }
        
        // Refresh inventory
        fetchInventory()
        fetchStats()
      } else {
        console.warn(`Inventory item not found for part: ${partName}`)
      }
    } catch (error) {
      console.error("Error decrementing stock:", error)
    }
  }

  // Check for low stock alerts
  const checkLowStockAlerts = () => {
    const alerts = lowStockItems.map(item => 
      `${item.name} (${item.sku}): ${item.quantity} units remaining (min: ${item.minStock})`
    )
    
    if (alerts.length > 0) {
      console.log("Low Stock Alerts:\n" + alerts.join('\n'))
    }
    
    return alerts
  }

  if (user && !["admin", "customer_service_manager", "responsable", "technician"].includes(user.role)) {
    return (
      <LayoutWrapper>
        <div className="flex items-center justify-center min-h-96">
          <Card className="p-8 text-center">
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">You don't have permission to manage inventory.</p>
          </Card>
        </div>
      </LayoutWrapper>
    )
  }

  if (loading) {
    return (
      <LayoutWrapper>
        <div className="flex items-center justify-center min-h-96">
          <Card className="p-8 text-center">
            <h2 className="text-xl font-bold mb-2">Loading inventory...</h2>
          </Card>
        </div>
      </LayoutWrapper>
    )
  }

  if (error) {
    return (
      <LayoutWrapper>
        <div className="flex items-center justify-center min-h-96">
          <Card className="p-8 text-center">
            <h2 className="text-xl font-bold mb-2 text-red-600">Error</h2>
            <p className="text-muted-foreground">{error}</p>
          </Card>
        </div>
      </LayoutWrapper>
    )
  }

  return (
    <LayoutWrapper>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Inventory Management</h1>
            <p className="text-muted-foreground">Track parts and supplies</p>
          </div>
          <Button onClick={() => setShowAdd(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Item
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Total Items</p>
            <p className="text-2xl font-bold">{stats?.uniqueItemsCount || items.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Total Value</p>
            <p className="text-2xl font-bold">{stats?.totalValue || items.reduce((sum, item) => sum + item.price * item.quantity, 0)}Dt</p>
          </Card>
          <Card className="p-4 border-2 border-red-200">
            <p className="text-xs text-red-600 mb-1">Low Stock Alerts</p>
            <p className="text-2xl font-bold text-red-600">{stats?.lowStockAlerts || lowStockItems.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Avg. Unit Cost</p>
            <p className="text-2xl font-bold">
              {stats?.avgUnitPrice || (items.length > 0 ? Math.round(items.reduce((sum, item) => sum + item.price, 0) / items.length) : 0)}Dt
            </p>
          </Card>
        </div>

        {/* Low Stock Alert */}
        {lowStockItems.length > 0 && (
          <Card className="p-4 border-l-4 border-l-red-500 bg-red-50">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-900">Low Stock Items</p>
                <p className="text-sm text-red-700 mt-1">
                  {lowStockItems.length} item{lowStockItems.length > 1 ? "s" : ""} below minimum stock level.{" "}
                  <button className="underline font-medium">Reorder now</button>
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Inventory Table */}
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">Name</th>
                  <th className="px-6 py-3 text-left font-semibold">SKU</th>
                  <th className="px-6 py-3 text-left font-semibold">Category</th>
                  <th className="px-6 py-3 text-left font-semibold">Quantity</th>
                  <th className="px-6 py-3 text-left font-semibold">Min. Stock</th>
                  <th className="px-6 py-3 text-left font-semibold">Unit Price</th>
                  <th className="px-6 py-3 text-left font-semibold">Value</th>
                  <th className="px-6 py-3 text-left font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 font-medium">{item.name}</td>
                    <td className="px-6 py-4 text-muted-foreground">{item.sku}</td>
                    <td className="px-6 py-4">{item.category}</td>
                    <td className="px-6 py-4">{item.quantity}</td>
                    <td className="px-6 py-4">{item.minStock}</td>
                    <td className="px-6 py-4">{item.price}Dt</td>
                    <td className="px-6 py-4 font-semibold">{item.price * item.quantity}Dt</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-2 py-1 rounded-md text-xs font-medium ${
                          item.quantity <= item.minStock
                            ? "bg-red-50 text-red-700"
                            : item.quantity <= item.minStock * 1.5
                              ? "bg-yellow-50 text-yellow-700"
                              : "bg-green-50 text-green-700"
                        }`}
                      >
                        {item.quantity <= item.minStock ? "Low Stock" : "In Stock"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Add Item Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Add New Item</h2>
              <form onSubmit={handleCreateItem} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Item Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Pickup Roller"
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    value={newItem.name}
                    onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">SKU *</label>
                  <input
                    type="text"
                    placeholder="e.g. PUR-001"
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    value={newItem.sku}
                    onChange={(e) => setNewItem({...newItem, sku: e.target.value})}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Quantity *</label>
                    <input
                      type="number"
                      placeholder="0"
                      className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      value={newItem.quantity}
                      onChange={(e) => setNewItem({...newItem, quantity: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Min. Stock *</label>
                    <input
                      type="number"
                      placeholder="0"
                      className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      value={newItem.minStock}
                      onChange={(e) => setNewItem({...newItem, minStock: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Category *</label>
                    <select
                      className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      value={newItem.category}
                      onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                      required
                    >
                      <option value="">Select a category</option>
                      <option value="Parts">Parts</option>
                      <option value="Supplies">Supplies</option>
                      <option value="Consumables">Consumables</option>
                      <option value="Accessories">Accessories</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Price</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      value={newItem.price}
                      onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Supplier</label>
                  <input
                    type="text"
                    placeholder="e.g. Tech Supplies Inc"
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    value={newItem.supplier}
                    onChange={(e) => setNewItem({...newItem, supplier: e.target.value})}
                  />
                </div>
                <div className="flex gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => setShowAdd(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1">
                    Add Item
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </div>
      )}
    </LayoutWrapper>
  )
}
