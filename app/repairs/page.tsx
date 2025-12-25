"use client"

import { LayoutWrapper } from "@/components/layout-wrapper"
import { useAuth } from "@/hooks/use-auth"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Clock, CheckCircle, AlertCircle, Package } from "lucide-react"
import { useState, useEffect } from "react"
import { api } from "@/lib/api"

interface Repair {
  _id: string
  repairId: string
  clientId: string
  device: string
  issue: string
  status: 'Déposé' | 'En cours' | 'Terminé' | 'Rendu'
  depositedAt: string
  estimatedCompletion?: string
  actualCompletion?: string
  assignedTo?: User | string
  parts: Array<{name: string, quantity: number, sku: string}>
  diagnosis?: string
  repairDuration?: number
  finalDiagnosis?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

interface Client {
  _id: string
  name: string
  email: string
  phone?: string
}

interface User {
  _id: string
  firstName: string
  lastName: string
  role: string
}

const statusColors = {
  'Déposé': "bg-blue-50 text-blue-700 border-blue-200",
  'En cours': "bg-yellow-50 text-yellow-700 border-yellow-200",
  'Terminé': "bg-green-50 text-green-700 border-green-200",
  'Rendu': "bg-gray-50 text-gray-700 border-gray-200",
}

export default function RepairsPage() {
  const { user } = useAuth()
  const [filter, setFilter] = useState("all")
  const [showNew, setShowNew] = useState(false)
  const [repairs, setRepairs] = useState<Repair[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [technicians, setTechnicians] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [editingRepair, setEditingRepair] = useState<string | null>(null)
  const [editingStatus, setEditingStatus] = useState<{id: string, status: string} | null>(null)
  const [showDiagnosisModal, setShowDiagnosisModal] = useState<{repairId: string, repair: Repair} | null>(null)
  const [diagnosisForm, setDiagnosisForm] = useState({
    finalDiagnosis: "",
    parts: [] as Array<{name: string, quantity: number, sku: string, price: number}>,
    repairDuration: 0,
    hourlyRate: 40,
    notes: ""
  })
  const [inventory, setInventory] = useState<any[]>([])
  const [showInventorySelector, setShowInventorySelector] = useState(false)
  const [error, setError] = useState("")

  // Form state for new repair
  const [newRepair, setNewRepair] = useState({
    clientId: "",
    device: "",
    issue: "",
    diagnosis: "",
    assignedTo: "",
    depositedAt: new Date().toISOString().split('T')[0],
    estimatedCompletion: "",
    parts: [],
  })

  // Fetch data on component mount
  useEffect(() => {
    fetchRepairs()
    fetchClients()
    fetchTechnicians()
    fetchInventory()
  }, [])

  const fetchRepairs = async () => {
    try {
      console.log('=== REPAIRS FETCH DEBUG ===')
      console.log('Fetching repairs from API...')
      const token = localStorage.getItem('auth_token')
      console.log('Token in localStorage:', !!token)
      console.log('Token length:', token?.length || 0)
      
      if (!token) {
        console.log('No token found, user needs to login')
        setError("Authentication required. Please log in again.")
        return
      }
      
      const response = await api.getRepairs()
      console.log('API response:', response)
      const repairData = Array.isArray(response) ? response : response.data || []
      console.log('Processed repair data:', repairData)
      console.log('Number of repairs:', (repairData as any[]).length)
      console.log('=== END REPAIRS FETCH DEBUG ===')
      setRepairs(repairData as Repair[])
    } catch (error: any) {
      console.error('Error fetching repairs:', error)
      if (error.message === "Invalid token" || error.message === "Token expired") {
        console.log('Token is invalid/expired, clearing localStorage')
        localStorage.removeItem('auth_token')
        setError("Authentication expired. Please log in again.")
      } else {
        setError("Failed to fetch repairs")
      }
    }
  }

  const fetchClients = async () => {
    try {
      const response = await api.getClients()
      const clientData = Array.isArray(response) ? response : response.data || []
      setClients(clientData as Client[])
    } catch (error) {
      console.error("Failed to fetch clients:", error)
    }
  }

  const fetchTechnicians = async () => {
    try {
      const response = await api.getTechnicians()
      const userData = Array.isArray(response) ? response : response.data || []
      console.log('All users fetched:', userData)
      
      // Check if userData is an array before mapping
      if (Array.isArray(userData)) {
        console.log('User roles in data:', userData.map((u: any) => ({ id: u._id, role: u.role, name: `${u.firstName} ${u.lastName}` })))
        // Filter users to get only technicians
        const techUsers = (userData as User[]).filter(u => 
          u.role === 'technician'
        )
        console.log('Filtered technicians:', techUsers)
        setTechnicians(techUsers)
      } else {
        console.error('userData is not an array:', userData)
        setTechnicians([])
      }
    } catch (error) {
      console.error("Failed to fetch technicians:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchInventory = async () => {
    try {
      const response = await api.getInventory()
      const data = Array.isArray(response) ? response : Array.isArray(response.data) ? response.data : []
      setInventory(data)
    } catch (error) {
      console.error("Failed to fetch inventory:", error)
      setInventory([])
    }
  }

  // Generate unique repair ID
  const generateRepairId = () => {
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    return `REP-${year}${month}${day}-${random}` 
  }

  // Generate and print label
  const generateLabel = (repair: Repair, client?: Client) => {
    if (!client) {
      console.error('Client is undefined for repair:', repair.repairId)
      console.error('Available clients:', clients.map(c => ({ id: c._id, name: c.name })))
      console.error('Repair clientId:', repair.clientId)
      alert('Client information not available for this repair')
      return
    }

    const labelContent = `
========================================
          REPAIR APP BURO
========================================

Repair ID: ${repair.repairId}
Client: ${client.name}
Phone: ${clients.find(c => c._id === repair.clientId)?.phone || 'N/A'}

Device: ${repair.device}
Issue: ${repair.issue}

Deposit Date: ${new Date(repair.depositedAt).toLocaleDateString()}
Status: ${repair.status}

========================================
    `

    // Create a new window for printing
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Repair Label - ${repair.repairId}</title>
            <style>
              body { font-family: monospace; padding: 20px; margin: 0; }
              pre { white-space: pre-wrap; }
              @media print {
                body { margin: 0; padding: 10px; }
              }
            </style>
          </head>
          <body>
            <pre>${labelContent}</pre>
            <script>
              window.onload = function() {
                window.print();
                window.close();
              }
            </script>
          </body>
        </html>
      `)
      printWindow.document.close()
    }
  }

  // Handle repair assignment and status change
  const assignRepair = async (repairId: string, technicianId: string) => {
    try {
      await api.updateRepair(repairId, { 
        assignedTo: technicianId,
        status: 'En cours'
      })
      fetchRepairs() // Refresh repairs list
    } catch (error) {
      console.error("Error assigning repair:", error)
      alert("Failed to assign repair")
    }
  }

  // Handle technician updating repair with diagnosis and parts
  const updateRepairProgress = async (repairId: string, updates: any) => {
    try {
      await api.updateRepair(repairId, updates)
      fetchRepairs() // Refresh repairs list
    } catch (error) {
      console.error("Error updating repair:", error)
      alert("Failed to update repair")
    }
  }

  // Complete repair with modal system
  const completeRepair = async () => {
    if (!diagnosisForm.finalDiagnosis || diagnosisForm.repairDuration <= 0) {
      alert('Please fill in final diagnosis and repair duration')
      return
    }
    
    try {
      const response = await api.patch(`/repairs/${showDiagnosisModal?.repairId}/complete`, {
        finalDiagnosis: diagnosisForm.finalDiagnosis,
        repairDuration: diagnosisForm.repairDuration,
        hourlyRate: diagnosisForm.hourlyRate,
        partsUsed: diagnosisForm.parts,
        notes: diagnosisForm.notes
      })
      
      alert('Repair completed and invoice generated successfully!')
      setShowDiagnosisModal(null)
      fetchRepairs() // Refresh the repairs list
    } catch (error: any) {
      console.error('Complete repair error:', error)
      alert(error.response?.data?.message || 'Failed to complete repair')
    }
  }

  // Mark repair as returned to client
  const returnRepairToClient = async (repairId: string) => {
    const paymentStatus = confirm('Has the client paid for this repair?')
    
    try {
      await updateRepairProgress(repairId, {
        status: 'Rendu',
        returnedAt: new Date().toISOString(),
        paymentStatus: paymentStatus ? 'paid' : 'pending'
      })
      
      if (paymentStatus) {
        alert('Repair marked as returned and paid. Client has been notified.')
      } else {
        alert('Repair marked as returned. Payment status set as pending.')
      }
    } catch (error) {
      console.error("Error returning repair to client:", error)
      alert("Failed to update repair status")
    }
  }

  if (!user) {
    return (
      <LayoutWrapper>
        <div>Loading...</div>
      </LayoutWrapper>
    )
  }

  if (loading) {
    return (
      <LayoutWrapper>
        <div className="flex items-center justify-center min-h-96">
          <Card className="p-8 text-center">
            <h2 className="text-xl font-bold mb-2">Loading repairs...</h2>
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

  const canCreate = ["admin", "rsc"].includes(user.role)

  // Status mapping: English (backend) <-> French (display)
  const statusMap = {
    'deposited': 'Déposé',
    'in-progress': 'En cours', 
    'completed': 'Terminé',
    'returned': 'Rendu'
  }
  
  // Reverse mapping: French -> English
  const reverseStatusMap = {
    'Déposé': 'deposited',
    'En cours': 'in-progress',
    'Terminé': 'completed', 
    'Rendu': 'returned'
  }
  
  const statusOptions = ['deposited', 'in-progress', 'completed', 'returned']

  // Filter repairs based on selected status and user role
  const filteredRepairs = repairs.filter((repair) => {
    // Handle both French and English status values
    const normalizedStatus = reverseStatusMap[repair.status as keyof typeof reverseStatusMap] || repair.status
    const statusMatch = filter === "all" || normalizedStatus === filter
    
    if ((user.role as any) === "technician") {
      // TEMP: Show all repairs to technicians until assignment system is working
      return statusMatch
    }
    return statusMatch
  })
  
  // Debug: Show repair loading status
  console.log('=== REPAIR DISPLAY DEBUG ===')
  console.log('Loading:', loading)
  console.log('Total repairs:', repairs.length)
  console.log('Filtered repairs:', filteredRepairs.length)
  console.log('Filter:', filter)
  console.log('Repairs data:', repairs)
  console.log('=== END DEBUG ===')

  // Helper function to get client name by ID
  const getClientName = (clientId: string) => {
    const client = clients.find(c => c._id === clientId)
    return client?.name || "Unknown Client"
  }

  // Helper function to get technician name by ID or object
  const getTechnicianName = (assignedTo: User | string | undefined) => {
    if (!assignedTo) return "Unassigned"
    
    // If assignedTo is a User object (populated from backend)
    if (typeof assignedTo === 'object' && assignedTo.firstName && assignedTo.lastName) {
      return `${assignedTo.firstName} ${assignedTo.lastName}`
    }
    
    // If assignedTo is a string ID
    if (typeof assignedTo === 'string') {
      const technician = technicians.find(t => t._id === assignedTo)
      return technician ? `${technician.firstName} ${technician.lastName}` : "Unassigned"
    }
    
    return "Unassigned"
  }

  // Handle stock management integration
  const updateStockForRepair = async (repairId: string, parts: Array<{name: string, quantity: number, sku: string}>) => {
    try {
      for (const part of parts) {
        // Find inventory item by SKU
        const inventoryResponse = await api.getInventoryItem(part.sku)
        const inventoryItem = Array.isArray(inventoryResponse) ? inventoryResponse : inventoryResponse.data
        
        if (inventoryItem && typeof inventoryItem === 'object' && 'quantity' in inventoryItem) {
          const newQuantity = (inventoryItem as any).quantity - part.quantity
          await api.updateInventoryItem(part.sku, { quantity: newQuantity })
          console.log(`Updated stock for ${part.name}: ${(inventoryItem as any).quantity} - ${part.quantity} = ${newQuantity}`)
        }
      }
    } catch (error) {
      console.error('Error updating stock:', error)
    }
  }

  // Handle device return to customer
  const returnDeviceToCustomer = async (repairId: string) => {
    try {
      const repair = repairs.find(r => r._id === repairId)
      if (repair) {
        await api.updateRepair(repairId, { 
          status: 'Rendu',
          actualCompletion: new Date().toISOString() as any,
          repairDuration: Math.floor((Date.now() - new Date(repair.depositedAt).getTime()) / (1000 * 60 * 60)) as any
        } as any)
      }
      fetchRepairs()
      alert('Device returned to customer successfully')
    } catch (error) {
      console.error('Error returning device:', error)
      alert('Failed to return device to customer')
    }
  }

  // Handle diagnosis and repair completion
  const completeRepairWithDiagnosis = async (repairId: string, diagnosis: string, finalDiagnosis: string, usedParts: Array<{name: string, quantity: number, sku: string}>) => {
    try {
      const repair = repairs.find(r => r._id === repairId)
      const repairDuration = repair ? Math.floor((Date.now() - new Date(repair.depositedAt).getTime()) / (1000 * 60 * 60)) : 0
      
      await api.updateRepair(repairId, { 
        status: 'completed',
        diagnosis,
        finalDiagnosis,
        repairDuration,
        parts: usedParts
      })
      
      // Update stock for used parts
      await updateStockForRepair(repairId, usedParts)
      
      setEditingStatus(null)
      fetchRepairs()
      alert('Repair completed successfully')
    } catch (error) {
      console.error('Error completing repair:', error)
      alert('Failed to complete repair')
    }
  }

  const updateRepairStatus = async (repairId: string, newStatus: string, parts?: Array<{name: string, quantity: number, sku: string}>) => {
    try {
      console.log('Updating repair status - ID:', repairId, 'Status:', newStatus)
      await api.updateRepair(repairId, { status: newStatus })
      
      // Update stock if repair is completed and parts were used
      if (newStatus === 'Terminé' && parts && parts.length > 0) {
        await updateStockForRepair(repairId, parts)
      }
      
      setEditingStatus(null)
      fetchRepairs()
    } catch (error) {
      console.error("Error updating repair status:", error)
      alert("Failed to update repair status")
    }
  }

  // Handle inline status editing
  const handleStatusClick = (repairId: string, currentStatus: string) => {
    setEditingStatus({ id: repairId, status: currentStatus })
  }

  // Handle status change
  const handleStatusChange = (newStatus: string) => {
    if (editingStatus) {
      updateRepairStatus(editingStatus.id, newStatus)
    }
  }

  const handleCreateRepair = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Check if user is authenticated
    if (!user) {
      alert("Please log in to create a repair")
      return
    }
    
    if (!newRepair.clientId || !newRepair.device || !newRepair.issue) {
      alert("Please fill in all required fields")
      return
    }

    try {
      const repairData = {
        clientId: newRepair.clientId,
        device: newRepair.device,
        issue: newRepair.issue,
        diagnosis: newRepair.diagnosis,
        status: 'Déposé',
        depositedAt: newRepair.depositedAt,
        assignedTo: newRepair.assignedTo || undefined,
        estimatedCompletion: newRepair.estimatedCompletion || undefined,
        parts: [],
      }

      console.log('User authenticated:', !!user)
      console.log('User role:', user.role)
      console.log('Creating repair with data:', repairData)
      await api.createRepair(repairData)
      
      // Reset form and close modal
      setNewRepair({
        clientId: "",
        device: "",
        issue: "",
        diagnosis: "",
        assignedTo: "",
        depositedAt: new Date().toISOString().split('T')[0],
        estimatedCompletion: "",
        parts: [],
      })
      setShowNew(false)
      
      // Refresh repairs list
      fetchRepairs()
    } catch (error) {
      console.error("Error creating repair:", error)
      alert("Failed to create repair")
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Déposé":
        return <AlertCircle className="w-4 h-4" />
      case "En cours":
        return <Clock className="w-4 h-4" />
      case "Terminé":
        return <CheckCircle className="w-4 h-4" />
      default:
        return null
    }
  }

  return (
    <LayoutWrapper>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Repairs</h1>
            <p className="text-muted-foreground">Track all repair requests and statuses</p>
          </div>
          {canCreate && (
            <Button onClick={() => setShowNew(true)}>
              <Plus className="w-4 h-4 mr-2" />
              New Repair
            </Button>
          )}
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="flex gap-4 flex-wrap">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                filter === "all" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/80"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter("deposited")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                filter === "deposited"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground hover:bg-muted/80"
              }`}
            >
              Déposé
            </button>
            <button
              onClick={() => setFilter("in-progress")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                filter === "in-progress"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground hover:bg-muted/80"
              }`}
            >
              En cours
            </button>
            <button
              onClick={() => setFilter("completed")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                filter === "completed"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground hover:bg-muted/80"
              }`}
            >
              Terminé
            </button>
            <button
              onClick={() => setFilter("returned")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                filter === "returned"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground hover:bg-muted/80"
              }`}
            >
              Rendu
            </button>
          </div>
        </Card>

        {/* Repairs Table */}
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">ID</th>
                  <th className="px-6 py-3 text-left font-semibold">Client</th>
                  <th className="px-6 py-3 text-left font-semibold">Device</th>
                  <th className="px-6 py-3 text-left font-semibold">Issue</th>
                  <th className="px-6 py-3 text-left font-semibold">Status</th>
                  <th className="px-6 py-3 text-left font-semibold">Technician</th>
                  <th className="px-6 py-3 text-left font-semibold">Completion</th>
                  <th className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRepairs.map((repair) => (
                  <tr key={repair._id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 font-medium">{repair.repairId}</td>
                    <td className="px-6 py-4">{getClientName(repair.clientId)}</td>
                    <td className="px-6 py-4 text-muted-foreground">{repair.device}</td>
                    <td className="px-6 py-4">{repair.issue}</td>
                    <td className="px-6 py-4">
                      {editingStatus?.id === repair._id ? (
                        <select
                          value={editingStatus.status}
                          onChange={(e) => handleStatusChange(e.target.value)}
                          className="px-2 py-1 border rounded text-sm"
                        >
                          {statusOptions.map(status => (
                            <option key={status} value={status}>
                              {statusMap[status as keyof typeof statusMap]}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div
                          className={`inline-flex items-center gap-2 px-2 py-1 rounded-md border text-xs font-medium ${statusColors[repair.status as keyof typeof statusColors]}`}
                          onClick={() => handleStatusClick(repair._id, repair.status)}
                        >
                          {getStatusIcon(repair.status)}
                          {statusMap[repair.status as keyof typeof statusMap] || reverseStatusMap[repair.status as keyof typeof reverseStatusMap] || repair.status}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">{getTechnicianName(repair.assignedTo)}</td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {repair.estimatedCompletion ? new Date(repair.estimatedCompletion).toLocaleDateString() : 'Not set'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex gap-2 justify-end">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="bg-transparent"
                          onClick={() => {
                            const client = clients.find(c => c._id === repair.clientId)
                            console.log('Repair clientId:', repair.clientId)
                            console.log('Found client:', client)
                            console.log('All clients:', clients.map(c => ({ id: c._id, name: c.name })))
                            if (client) {
                              generateLabel(repair, client)
                            } else {
                              alert('Client information not available for this repair')
                            }
                          }}
                        >
                          Label
                        </Button>
                        {repair.status === 'Déposé' && (user.role === 'admin' || user.role === 'rsc') && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="bg-transparent"
                            onClick={() => {
                              const technicianId = prompt('Select technician ID:\n' + 
                                technicians.map(t => `${t._id}: ${t.firstName} ${t.lastName}`).join('\n'))
                              if (technicianId) {
                                assignRepair(repair._id, technicianId)
                              }
                            }}
                          >
                            Assign
                          </Button>
                        )}
                        {(repair.status === 'En cours' || repair.status === 'in-progress' as any) && (user.role as any) === 'technician' && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="bg-transparent"
                            onClick={() => {
                              setShowDiagnosisModal({repairId: repair._id, repair})
                              setDiagnosisForm({
                                finalDiagnosis: "",
                                parts: [],
                                repairDuration: 0,
                                hourlyRate: 40,
                                notes: ""
                              })
                            }}
                          >
                            Complete Repair
                          </Button>
                        )}
                        {repair.status === 'Terminé' && (user.role === 'customer_service_manager' || user.role === 'admin') && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="bg-transparent"
                            onClick={() => returnDeviceToCustomer(repair._id)}
                          >
                            Return to Customer
                          </Button>
                        )}
                        {["admin", "rsc"].includes(user.role) && (
                          <Button variant="outline" size="sm" className="bg-transparent">
                            Edit
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Total Repairs</p>
            <p className="text-2xl font-bold">{repairs.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">In Progress</p>
            <p className="text-2xl font-bold text-yellow-600">
              {repairs.filter((r) => r.status === "En cours").length}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Completed</p>
            <p className="text-2xl font-bold text-green-600">
              {repairs.filter((r) => r.status === "Terminé").length}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Avg. Time</p>
            <p className="text-2xl font-bold">
              {repairs.length > 0 ? 
                (repairs
                  .filter(r => r.depositedAt && (r.actualCompletion || r.estimatedCompletion))
                  .reduce((acc, r) => {
                    const start = new Date(r.depositedAt).getTime()
                    const end = new Date(r.actualCompletion || r.estimatedCompletion!).getTime()
                    return acc + (end - start)
                  }, 0) / 
                  repairs.filter(r => r.depositedAt && (r.actualCompletion || r.estimatedCompletion)).length / 
                  (1000 * 60 * 60 * 24)
                ).toFixed(1) 
                : '0'} days
            </p>
          </Card>
        </div>

        {/* New Repair Modal */}
        {showNew && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-full w-full">
              <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto my-4">
                <div className="p-6">
                  <h2 className="text-xl font-bold mb-4">Create New Repair</h2>
                  <form onSubmit={handleCreateRepair} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Client *</label>
                        <select 
                          className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                          value={newRepair.clientId}
                          onChange={(e) => setNewRepair({...newRepair, clientId: e.target.value})}
                          required
                        >
                          <option value="">Select a client</option>
                          {clients.map((client) => (
                            <option key={client._id} value={client._id}>
                              {client.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Device *</label>
                        <input
                          type="text"
                          placeholder="e.g. Canon MF445dw"
                          className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                          value={newRepair.device}
                          onChange={(e) => setNewRepair({...newRepair, device: e.target.value})}
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Issue *</label>
                      <textarea
                        placeholder="Describe the issue..."
                        className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring h-24 resize-none"
                        value={newRepair.issue}
                        onChange={(e) => setNewRepair({...newRepair, issue: e.target.value})}
                        required
                      ></textarea>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Initial Diagnosis</label>
                      <textarea
                        placeholder="Initial diagnosis..."
                        className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring h-24 resize-none"
                        value={newRepair.diagnosis}
                        onChange={(e) => setNewRepair({...newRepair, diagnosis: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Deposit Date *</label>
                        <input
                          type="date"
                          className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                          value={newRepair.depositedAt}
                          onChange={(e) => setNewRepair({...newRepair, depositedAt: e.target.value})}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Technician</label>
                        <select 
                          className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                          value={newRepair.assignedTo}
                          onChange={(e) => setNewRepair({...newRepair, assignedTo: e.target.value})}
                        >
                          <option value="">Unassigned</option>
                          {technicians.map((technician) => (
                            <option key={technician._id} value={technician._id}>
                              {technician.firstName} {technician.lastName}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Est. Completion</label>
                        <input
                          type="date"
                          className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                          value={newRepair.estimatedCompletion}
                          onChange={(e) => setNewRepair({...newRepair, estimatedCompletion: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1 bg-transparent"
                        onClick={() => setShowNew(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-1">
                        Create Repair
                      </Button>
                    </div>
                  </form>
                </div>
              </Card>
            </div>
          </div>
        )}

      {/* Diagnosis Modal for Technicians */}
      {showDiagnosisModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Complete Repair - Diagnosis</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Final Diagnosis *</label>
                  <textarea
                    value={diagnosisForm.finalDiagnosis}
                    onChange={(e) => setDiagnosisForm({...diagnosisForm, finalDiagnosis: e.target.value})}
                    placeholder="Enter final diagnosis (e.g., Faulty screen cable)"
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Repair Duration (hours) *</label>
                  <input
                    type="number"
                    value={diagnosisForm.repairDuration}
                    onChange={(e) => setDiagnosisForm({...diagnosisForm, repairDuration: parseInt(e.target.value) || 0})}
                    placeholder="Enter repair duration in hours"
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    min="0"
                    step="0.5"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Hourly Rate (Dt)</label>
                  <input
                    type="number"
                    value={diagnosisForm.hourlyRate}
                    onChange={(e) => setDiagnosisForm({...diagnosisForm, hourlyRate: parseFloat(e.target.value) || 0})}
                    placeholder="Enter hourly rate"
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    min="0"
                    step="1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Parts Used</label>
                  
                  {/* Inventory Parts Selector */}
                  <div className="mb-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowInventorySelector(!showInventorySelector)}
                      className="mb-2"
                    >
                      <Package className="w-4 h-4 mr-2" />
                      Select from Inventory
                    </Button>
                    
                    {showInventorySelector && (
                      <div className="border rounded-md p-3 max-h-48 overflow-y-auto">
                        <p className="text-sm font-medium mb-2">Available Parts:</p>
                        {inventory.filter(item => item.quantity > 0).map((item, index) => (
                          <div key={index} className="flex items-center justify-between py-1 px-2 hover:bg-muted rounded">
                            <div className="text-sm">
                              <span className="font-medium">{item.name}</span>
                              <span className="text-muted-foreground ml-2">({item.sku})</span>
                              <span className="text-green-600 ml-2">Stock: {item.quantity}</span>
                              <span className="text-blue-600 ml-2">{item.price}Dt</span>
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                const existingPart = diagnosisForm.parts.find(p => p.sku === item.sku)
                                if (existingPart) {
                                  // Update quantity if part already exists
                                  const newParts = diagnosisForm.parts.map(p => 
                                    p.sku === item.sku 
                                      ? {...p, quantity: p.quantity + 1, name: item.name, price: item.price}
                                      : p
                                  )
                                  setDiagnosisForm({...diagnosisForm, parts: newParts})
                                } else {
                                  // Add new part
                                  setDiagnosisForm({
                                    ...diagnosisForm,
                                    parts: [...diagnosisForm.parts, {
                                      name: item.name,
                                      quantity: 1,
                                      sku: item.sku,
                                      price: item.price
                                    }]
                                  })
                                }
                              }}
                            >
                              Add
                            </Button>
                          </div>
                        ))}
                        {inventory.filter(item => item.quantity > 0).length === 0 && (
                          <p className="text-sm text-muted-foreground">No parts available in inventory</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Manual Parts Entry */}
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">Or add parts manually:</p>
                    {diagnosisForm.parts.map((part, index) => (
                    <div key={index} className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={part.name}
                        onChange={(e) => {
                          const newParts = [...diagnosisForm.parts]
                          newParts[index].name = e.target.value
                          setDiagnosisForm({...diagnosisForm, parts: newParts})
                        }}
                        placeholder="Part name"
                        className="flex-1 px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      <input
                        type="number"
                        value={part.quantity}
                        onChange={(e) => {
                          const newParts = [...diagnosisForm.parts]
                          newParts[index].quantity = parseInt(e.target.value) || 1
                          setDiagnosisForm({...diagnosisForm, parts: newParts})
                        }}
                        placeholder="Qty"
                        className="w-20 px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                        min="1"
                      />
                      <input
                        type="text"
                        value={part.sku}
                        onChange={(e) => {
                          const newParts = [...diagnosisForm.parts]
                          newParts[index].sku = e.target.value
                          setDiagnosisForm({...diagnosisForm, parts: newParts})
                        }}
                        placeholder="SKU (e.g., P-789)"
                        className="w-24 px-3 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const newParts = diagnosisForm.parts.filter((_, i) => i !== index)
                          setDiagnosisForm({...diagnosisForm, parts: newParts})
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setDiagnosisForm({
                        ...diagnosisForm,
                        parts: [...diagnosisForm.parts, {name: "", quantity: 1, sku: "", price: 0}]
                      })
                    }}
                  >
                    Add Part
                  </Button>
                </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Notes</label>
                  <textarea
                    value={diagnosisForm.notes}
                    onChange={(e) => setDiagnosisForm({...diagnosisForm, notes: e.target.value})}
                    placeholder="Additional notes about the repair..."
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    rows={2}
                  />
                </div>
              </div>

              <div className="flex gap-2 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowDiagnosisModal(null)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={completeRepair}
                  className="flex-1"
                >
                  Complete Repair
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
      </div>
    </LayoutWrapper>
  )
}
