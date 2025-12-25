"use client"

import { LayoutWrapper } from "@/components/layout-wrapper"
import { useAuth } from "@/hooks/use-auth"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Download, Eye, Send, Edit2 } from "lucide-react"
import { useState, useEffect } from "react"
import { api } from "@/lib/api"

interface Invoice {
  _id: string
  invoiceId: string
  repairId: string
  clientId: string
  amount: number
  status: 'pending' | 'paid' | 'overdue'
  date: string
  dueDate: string
  items: Array<{
    description: string
    quantity: number
    price: number
  }>
  createdAt: string
  updatedAt: string
}

interface Client {
  _id: string
  name: string
  email: string
}

interface InvoiceStats {
  totalRevenue: number
  pendingAmount: number
  paidAmount: number
  overdueAmount: number
  pendingCount: number
  paidCount: number
  overdueCount: number
}

export default function InvoicesPage() {
  const { user } = useAuth()
  const [showNew, setShowNew] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<string | null>(null)
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null)
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [stats, setStats] = useState<InvoiceStats | null>(null)
  const [completedRepairs, setCompletedRepairs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  
  // Form state for new invoice
  const [newInvoice, setNewInvoice] = useState({
    clientId: "",
    repairId: "",
    dueDate: "",
    items: [
      { description: "", quantity: "1", price: "0" }
    ],
  })

  // Fetch data on component mount
  useEffect(() => {
    fetchInvoices()
    fetchClients()
    fetchStats()
    if (user?.role === 'customer_service_manager') {
      fetchCompletedRepairs()
    }
  }, [user?.role])

  const fetchInvoices = async () => {
    try {
      const response = await api.getInvoices()
      const invoicesData = Array.isArray(response) ? response : response.data || []
      setInvoices(invoicesData as Invoice[])
    } catch (error: any) {
      console.error("Failed to fetch invoices:", error)
      if (error.message === "Access token required") {
        setError("Authentication required. Please log in again.")
      } else if (error.message?.includes("403")) {
        setError("Access denied. You don't have permission to view invoices.")
      } else {
        setError("Failed to load invoices")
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

  const fetchStats = async () => {
    try {
      console.log('=== INVOICE STATS FETCH DEBUG ===')
      console.log('Fetching invoice stats from API...')
      const token = localStorage.getItem('auth_token')
      console.log('Token in localStorage:', !!token)
      console.log('Token length:', token?.length || 0)
      
      if (!token) {
        console.log('No token found, user needs to login')
        setError("Authentication required. Please log in again.")
        return
      }
      
      const response = await api.getInvoiceStats()
      console.log('Invoice stats API response:', response)
      const statsData = response.data || response
      console.log('Processed stats data:', statsData)
      console.log('=== END INVOICE STATS FETCH DEBUG ===')
      setStats(statsData as InvoiceStats)
    } catch (error: any) {
      console.error("Failed to fetch stats:", error)
      if (error.message === "Invalid token" || error.message === "Token expired") {
        console.log('Token is invalid/expired, clearing localStorage')
        localStorage.removeItem('auth_token')
        setError("Authentication expired. Please log in again.")
      } else if (error.message === "Access token required") {
        setError("Authentication required. Please log in again.")
      } else if (error.message?.includes("403")) {
        setError("Access denied. You don't have permission to view invoices.")
      } else {
        setError("Failed to load invoice statistics")
      }
    } finally {
      setLoading(false)
    }
  }

  const fetchCompletedRepairs = async () => {
    try {
      const response = await api.getRepairs()
      const repairsData = Array.isArray(response) ? response : Array.isArray(response.data) ? response.data : []
      // Filter for completed repairs that don't have invoices yet
      const completed = repairsData.filter((repair: any) => 
        (repair.status === 'Terminé' || repair.status === 'completed') && 
        !invoices.some(inv => inv.repairId === repair._id)
      )
      setCompletedRepairs(completed)
    } catch (error: any) {
      console.error("Failed to fetch completed repairs:", error)
    }
  }

  // Generate invoice from completed repair
  const generateInvoiceFromRepair = async (repair: any) => {
    try {
      // Calculate total based on parts used and labor
      let items = []
      
      // Add parts as invoice items
      if (repair.parts && Array.isArray(repair.parts)) {
        repair.parts.forEach((part: any) => {
          items.push({
            description: part.name || part.description || `Part: ${part.sku || 'Unknown'}`,
            quantity: part.quantity || 1,
            price: part.price || 50 // Default price if not specified
          })
        })
      }
      
      // Add labor cost
      if (repair.repairDuration) {
        items.push({
          description: `Labor (${repair.repairDuration} hours)`,
          quantity: 1,
          price: repair.repairDuration * 40 // $40 per hour
        })
      }
      
      // If no items, add default service fee
      if (items.length === 0) {
        items.push({
          description: "Repair Service",
          quantity: 1,
          price: 100
        })
      }
      
      // Calculate total amount
      const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.price), 0)
      
      const invoiceData = {
        clientId: repair.clientId,
        repairId: repair._id,
        amount: totalAmount,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
        items: items
      }
      
      await api.createInvoice(invoiceData)
      fetchInvoices()
      fetchCompletedRepairs()
      fetchStats()
      
      alert(`Invoice generated successfully for repair ${repair.repairId}`)
    } catch (error: any) {
      console.error("Failed to generate invoice:", error)
      alert("Failed to generate invoice. Please try again.")
    }
  }

  // Helper function to get client name by ID
  const getClientName = (clientId: string) => {
    const client = clients.find(c => c._id === clientId)
    return client?.name || "Unknown Client"
  }

  // Helper function to get full client object by ID
  const getClientById = (clientId: string) => {
    return clients.find(c => c._id === clientId)
  }

  // Helper function to get selected invoice details
  const getSelectedInvoiceDetails = () => {
    if (!selectedInvoice) return null
    return invoices.find(inv => inv.invoiceId === selectedInvoice)
  }

  // Calculate invoice totals
  const calculateInvoiceTotals = () => {
    const subtotal = newInvoice.items.reduce((sum, item) => {
      const quantity = parseInt(item.quantity) || 0
      const price = parseFloat(item.price) || 0
      return sum + (quantity * price)
    }, 0)
    const tax = subtotal * 0.2
    const total = subtotal + tax
    return { subtotal, tax, total }
  }

  // Handle form submission for new invoice
  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newInvoice.clientId || !newInvoice.dueDate) {
      alert("Please fill in all required fields")
      return
    }

    // Check if at least one item has a description and price
    const hasValidItem = newInvoice.items.some(item => item.description && item.price && parseFloat(item.price) > 0)
    if (!hasValidItem) {
      alert("Please add at least one valid item to the invoice")
      return
    }

    try {
      const { subtotal, tax, total } = calculateInvoiceTotals()
      
      const invoiceData = {
        clientId: newInvoice.clientId,
        repairId: newInvoice.repairId || undefined,
        dueDate: newInvoice.dueDate,
        amount: total,
        items: newInvoice.items
          .filter(item => item.description && parseFloat(item.price) > 0)
          .map(item => ({
            description: item.description,
            quantity: parseInt(item.quantity) || 1,
            price: parseFloat(item.price) || 0,
          })),
      }

      await api.createInvoice(invoiceData)
      
      // Reset form and close modal
      setNewInvoice({
        clientId: "",
        repairId: "",
        dueDate: "",
        items: [
          { description: "", quantity: "1", price: "0" }
        ],
      })
      setShowNew(false)
      
      // Refresh invoices list and stats
      fetchInvoices()
      fetchStats()
    } catch (error) {
      console.error("Error creating invoice:", error)
      alert("Failed to create invoice")
    }
  }

  // Update invoice item
  const updateInvoiceItem = (index: number, field: 'description' | 'quantity' | 'price', value: string) => {
    const updatedItems = [...newInvoice.items]
    updatedItems[index] = { ...updatedItems[index], [field]: value }
    setNewInvoice({ ...newInvoice, items: updatedItems })
  }

  // Add new invoice item
  const addInvoiceItem = () => {
    setNewInvoice({
      ...newInvoice,
      items: [...newInvoice.items, { description: "", quantity: "1", price: "0" }]
    })
  }

  // Remove invoice item
  const removeInvoiceItem = (index: number) => {
    if (newInvoice.items.length > 1) {
      const updatedItems = newInvoice.items.filter((_, i) => i !== index)
      setNewInvoice({ ...newInvoice, items: updatedItems })
    }
  }

  // Generate PDF invoice
  const generatePDFInvoice = (invoice: Invoice, client: Client) => {
    const invoiceContent = `
<!DOCTYPE html>
<html>
<head>
    <title>Invoice - ${invoice.invoiceId}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
        .header h1 { color: #333; margin: 0; }
        .info { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .info-section { width: 45%; }
        .info-section h3 { margin: 0 0 10px 0; color: #333; }
        .info-section p { margin: 5px 0; }
        .items { margin-bottom: 30px; }
        .items table { width: 100%; border-collapse: collapse; }
        .items th, .items td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        .items th { background-color: #f5f5f5; font-weight: bold; }
        .totals { text-align: right; margin-bottom: 30px; }
        .totals p { margin: 5px 0; }
        .total { font-weight: bold; font-size: 18px; border-top: 2px solid #333; padding-top: 10px; }
        .footer { text-align: center; margin-top: 50px; font-size: 12px; color: #666; }
        @media print {
            body { margin: 0; padding: 10px; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>REPAIR APP BURO</h1>
        <p>Service Invoice</p>
    </div>
    
    <div class="info">
        <div class="info-section">
            <h3>Bill To:</h3>
            <p><strong>${client.name}</strong></p>
            <p>Email: ${client.email}</p>
        </div>
        <div class="info-section">
            <h3>Invoice Details:</h3>
            <p>Invoice #: ${invoice.invoiceId}</p>
            <p>Date: ${new Date(invoice.date).toLocaleDateString()}</p>
            <p>Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}</p>
            <p>Status: ${invoice.status.toUpperCase()}</p>
        </div>
    </div>
    
    <div class="items">
        <table>
            <thead>
                <tr>
                    <th>Description</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                ${invoice.items.map(item => `
                    <tr>
                        <td>${item.description}</td>
                        <td>${item.quantity}</td>
                        <td>${item.price.toFixed(2)}Dt</td>
                        <td>${(item.quantity * item.price).toFixed(2)}Dt</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
    
    <div class="totals">
        <p>Subtotal: ${invoice.items.reduce((sum, item) => sum + (item.quantity * item.price), 0).toFixed(2)}Dt</p>
        <p>Tax (20%): ${(invoice.items.reduce((sum, item) => sum + (item.quantity * item.price), 0) * 0.2).toFixed(2)}Dt</p>
        <p class="total">Total: ${invoice.amount.toFixed(2)}Dt</p>
    </div>
    
    <div class="footer">
        <p>Thank you for your business!</p>
        <p>REPAIR APP BURO - Professional Repair Services</p>
    </div>
    
    <script>
        window.onload = function() {
            window.print();
        }
    </script>
</body>
</html>
    `

    // Create a new window for printing
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(invoiceContent)
      printWindow.document.close()
    }
  }

  
  // Handle edit invoice
  const handleEditInvoice = (invoice: Invoice) => {
    setEditingInvoice(invoice)
    setShowEdit(true)
  }

  // Handle update invoice
  const handleUpdateInvoice = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!editingInvoice) return

    try {
      console.log('Updating invoice:', editingInvoice.invoiceId, editingInvoice)
      await api.updateInvoice(editingInvoice.invoiceId, editingInvoice)
      console.log('Invoice updated successfully')
      
      // Close edit modal and refresh invoices
      setShowEdit(false)
      setEditingInvoice(null)
      fetchInvoices()
      fetchStats()
    } catch (error) {
      console.error("Error updating invoice:", error)
      alert("Failed to update invoice: " + (error as any).message)
    }
  }

  // Generate and download PDF invoice
  const downloadPDFInvoice = (invoice: Invoice, client: Client) => {
    const invoiceContent = `
<!DOCTYPE html>
<html>
<head>
    <title>Invoice - ${invoice.invoiceId}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
        .header h1 { color: #333; margin: 0; }
        .info { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .info-section { width: 45%; }
        .info-section h3 { margin: 0 0 10px 0; color: #333; }
        .info-section p { margin: 5px 0; }
        .items { margin-bottom: 30px; }
        .items table { width: 100%; border-collapse: collapse; }
        .items th, .items td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        .items th { background-color: #f5f5f5; font-weight: bold; }
        .totals { text-align: right; margin-bottom: 30px; }
        .totals p { margin: 5px 0; }
        .total { font-weight: bold; font-size: 18px; border-top: 2px solid #333; padding-top: 10px; }
        .footer { text-align: center; margin-top: 50px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="header">
        <h1>REPAIR APP BURO</h1>
        <p>Service Invoice</p>
    </div>
    
    <div class="info">
        <div class="info-section">
            <h3>Bill To:</h3>
            <p><strong>${client.name}</strong></p>
            <p>Email: ${client.email}</p>
        </div>
        <div class="info-section">
            <h3>Invoice Details:</h3>
            <p>Invoice #: ${invoice.invoiceId}</p>
            <p>Date: ${new Date(invoice.date).toLocaleDateString()}</p>
            <p>Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}</p>
            <p>Status: ${invoice.status.toUpperCase()}</p>
        </div>
    </div>
    
    <div class="items">
        <table>
            <thead>
                <tr>
                    <th>Description</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                ${invoice.items.map(item => `
                    <tr>
                        <td>${item.description}</td>
                        <td>${item.quantity}</td>
                        <td>${item.price.toFixed(2)}Dt</td>
                        <td>${(item.quantity * item.price).toFixed(2)}Dt</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
    
    <div class="totals">
        <p>Subtotal: ${invoice.items.reduce((sum, item) => sum + (item.quantity * item.price), 0).toFixed(2)}Dt</p>
        <p>Tax (20%): ${(invoice.items.reduce((sum, item) => sum + (item.quantity * item.price), 0) * 0.2).toFixed(2)}Dt</p>
        <p class="total">Total: ${invoice.amount.toFixed(2)}Dt</p>
    </div>
    
    <div class="footer">
        <p>Thank you for your business!</p>
        <p>REPAIR APP BURO - Professional Repair Services</p>
    </div>
</body>
</html>
    `

    // Create a new window and trigger download
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(invoiceContent)
      printWindow.document.close()
      
      // Wait for content to load, then trigger print/download
      setTimeout(() => {
        printWindow.print()
      }, 500)
    }
  }

  // Send invoice to client via email
  const sendInvoiceToClient = async (invoice: Invoice, client: Client) => {
    try {
      console.log('=== FRONTEND EMAIL DEBUG ===')
      console.log('Invoice ID:', invoice.invoiceId)
      console.log('Client Email:', client.email)
      console.log('Client Name:', client.name)
      console.log('Making API call...')
      
      // Call the real email API
      const response = await api.sendInvoiceEmail(invoice.invoiceId, client.email, client.name)
      console.log('API Response:', response)
      
      // Show success message
      alert(`Invoice ${invoice.invoiceId} has been sent to ${client.email}`)
      
    } catch (error: any) {
      console.error('=== FRONTEND EMAIL ERROR ===')
      console.error('Error object:', error)
      console.error('Error response:', error.response)
      console.error('Error message:', error.message)
      
      const errorMessage = error.response?.data?.message || error.message || 'Failed to send invoice. Please try again.'
      alert(`Failed to send invoice: ${errorMessage}`)
    }
  }

  if (user && !["admin", "customer_service_manager", "responsable"].includes(user.role)) {
    return (
      <LayoutWrapper>
        <div className="flex items-center justify-center min-h-96">
          <Card className="p-8 text-center">
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">Only billing staff can access invoices.</p>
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
            <h2 className="text-xl font-bold mb-2">Loading invoices...</h2>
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

  const statusColors = {
    pending: "bg-yellow-50 text-yellow-700",
    paid: "bg-green-50 text-green-700",
    overdue: "bg-red-50 text-red-700",
  }

  return (
    <LayoutWrapper>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Invoices</h1>
            <p className="text-muted-foreground">Manage and track all invoices</p>
          </div>
          <Button onClick={() => setShowNew(true)}>
            <Plus className="w-4 h-4 mr-2" />
            New Invoice
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Total Revenue</p>
            <p className="text-2xl font-bold">{stats?.totalRevenue || 0}Dt</p>
            <p className="text-xs text-green-600 mt-2">+12% from last month</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Pending</p>
            <p className="text-2xl font-bold text-yellow-600">{stats?.pendingAmount || 0}Dt</p>
            <p className="text-xs text-muted-foreground mt-2">{stats?.pendingCount || 0} invoices</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Paid</p>
            <p className="text-2xl font-bold text-green-600">{stats?.paidAmount || 0}Dt</p>
            <p className="text-xs text-muted-foreground mt-2">{stats?.paidCount || 0} invoice</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Overdue</p>
            <p className="text-2xl font-bold text-red-600">{stats?.overdueAmount || 0}Dt</p>
            <p className="text-xs text-red-600 mt-2">Requires action</p>
          </Card>
        </div>

        {/* Completed Repairs for Invoicing - Customer Service Manager Only */}
        {user?.role === 'customer_service_manager' && completedRepairs.length > 0 && (
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4 text-orange-600">Repairs Ready for Invoicing</h2>
            <div className="space-y-3">
              {completedRepairs.map((repair) => (
                <div key={repair._id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50">
                  <div>
                    <p className="font-medium">{repair.repairId}</p>
                    <p className="text-sm text-muted-foreground">
                      {repair.device} - {repair.issue}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Client: {getClientName(repair.clientId)}
                    </p>
                  </div>
                  <Button 
                    size="sm" 
                    onClick={() => generateInvoiceFromRepair(repair)}
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    Generate Invoice
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Invoices Table */}
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold">Invoice</th>
                  <th className="px-6 py-3 text-left font-semibold">Client</th>
                  <th className="px-6 py-3 text-left font-semibold">Repair</th>
                  <th className="px-6 py-3 text-left font-semibold">Date</th>
                  <th className="px-6 py-3 text-left font-semibold">Due Date</th>
                  <th className="px-6 py-3 text-left font-semibold">Amount</th>
                  <th className="px-6 py-3 text-left font-semibold">Status</th>
                  <th className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice._id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 font-medium">{invoice.invoiceId}</td>
                    <td className="px-6 py-4">{getClientName(invoice.clientId)}</td>
                    <td className="px-6 py-4 text-muted-foreground">{invoice.repairId}</td>
                    <td className="px-6 py-4">{new Date(invoice.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{new Date(invoice.dueDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4 font-semibold">{invoice.amount}Dt</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-2 py-1 rounded-md text-xs font-medium ${statusColors[invoice.status as keyof typeof statusColors]}`}
                      >
                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedInvoice(invoice.invoiceId)}
                          className="p-2 hover:bg-muted rounded transition-colors"
                        >
                          <Eye className="w-4 h-4 text-muted-foreground" />
                        </button>
                        <button
                          onClick={() => handleEditInvoice(invoice)}
                          className="p-2 hover:bg-muted rounded transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-muted-foreground" />
                        </button>
                        <button 
                          onClick={() => downloadPDFInvoice(invoice, getClientById(invoice.clientId))}
                          className="p-2 hover:bg-muted rounded transition-colors"
                        >
                          <Download className="w-4 h-4 text-muted-foreground" />
                        </button>
                        {invoice.status !== "paid" && (
                          <button 
                            onClick={() => sendInvoiceToClient(invoice, getClientById(invoice.clientId))}
                            className="p-2 hover:bg-muted rounded transition-colors"
                          >
                            <Send className="w-4 h-4 text-muted-foreground" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* New Invoice Modal */}
      {showNew && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Create New Invoice</h2>
              <form onSubmit={handleCreateInvoice} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Client *</label>
                    <select 
                      className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      value={newInvoice.clientId}
                      onChange={(e) => setNewInvoice({...newInvoice, clientId: e.target.value})}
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
                    <label className="block text-sm font-medium mb-2">Repair</label>
                    <select 
                      className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      value={newInvoice.repairId}
                      onChange={(e) => setNewInvoice({...newInvoice, repairId: e.target.value})}
                    >
                      <option value="">Select a repair (optional)</option>
                      <option value="">No repair associated</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Invoice Date *</label>
                    <input
                      type="date"
                      className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      value={new Date().toISOString().split('T')[0]}
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Due Date *</label>
                    <input
                      type="date"
                      className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      value={newInvoice.dueDate}
                      onChange={(e) => setNewInvoice({...newInvoice, dueDate: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-3">Invoice Items</label>
                  <div className="space-y-2 bg-muted/30 p-4 rounded-md">
                    <div className="grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground mb-3">
                      <div className="col-span-6">Description</div>
                      <div className="col-span-2">Quantity</div>
                      <div className="col-span-2">Price</div>
                      <div className="col-span-2">Total</div>
                    </div>
                    {newInvoice.items.map((item, index) => (
                      <div key={index} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          placeholder="Item description"
                          className="col-span-6 px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                          value={item.description}
                          onChange={(e) => updateInvoiceItem(index, 'description', e.target.value)}
                        />
                        <input
                          type="number"
                          placeholder="1"
                          className="col-span-2 px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                          value={item.quantity}
                          onChange={(e) => updateInvoiceItem(index, 'quantity', e.target.value)}
                        />
                        <input
                          type="number"
                          step="0.01"
                          placeholder="0"
                          className="col-span-2 px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                          value={item.price}
                          onChange={(e) => updateInvoiceItem(index, 'price', e.target.value)}
                        />
                        <div className="col-span-2 text-sm font-medium">
                          {(parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0)}Dt
                        </div>
                      </div>
                    ))}
                    <div className="flex justify-between items-center pt-3 border-t border-border">
                      <button
                        type="button"
                        onClick={addInvoiceItem}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                      >
                        + Add Item
                      </button>
                      {newInvoice.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeInvoiceItem(newInvoice.items.length - 1)}
                          className="text-sm text-red-600 hover:text-red-700 font-medium"
                        >
                          - Remove Last Item
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <div className="w-full md:w-64">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Subtotal</span>
                      <span>{calculateInvoiceTotals().subtotal.toFixed(2)}Dt</span>
                    </div>
                    <div className="flex justify-between text-sm mb-3 pb-3 border-b border-border">
                      <span>Tax (20%)</span>
                      <span>{calculateInvoiceTotals().tax.toFixed(2)}Dt</span>
                    </div>
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span>{calculateInvoiceTotals().total.toFixed(2)}Dt</span>
                    </div>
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
                    Create Invoice
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </div>
      )}

      {/* Invoice Details Modal */}
      {selectedInvoice && (() => {
        const invoice = getSelectedInvoiceDetails()
        if (!invoice) return null
        
        const subtotal = invoice.items.reduce((sum, item) => sum + (item.quantity * item.price), 0)
        const tax = subtotal * 0.2
        const total = subtotal + tax
        
        // Get client information for PDF and email functions
        const client = clients.find(c => c._id === invoice.clientId)
        
        return (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-2xl max-h-96 overflow-y-auto">
              <div className="p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold">Invoice {invoice.invoiceId}</h2>
                    <p className="text-muted-foreground">{getClientName(invoice.clientId)}</p>
                  </div>
                  <button
                    onClick={() => setSelectedInvoice(null)}
                    className="text-muted-foreground hover:text-foreground text-2xl"
                  >
                    ×
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-6 pb-6 border-b border-border">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Invoice Date</p>
                    <p className="font-medium">{new Date(invoice.date).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Due Date</p>
                    <p className="font-medium">{new Date(invoice.dueDate).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  {invoice.items.map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span>
                        {item.description} × {item.quantity}
                      </span>
                      <span>{item.quantity * item.price}Dt</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-border space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>{subtotal.toFixed(2)}Dt</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax (20%)</span>
                    <span>{tax.toFixed(2)}Dt</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>{total.toFixed(2)}Dt</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <Button 
                    variant="outline" 
                    className="flex-1 bg-transparent"
                    onClick={() => client && downloadPDFInvoice(invoice, client)}
                    disabled={!client}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button 
                    className="flex-1"
                    onClick={() => client && sendInvoiceToClient(invoice, client)}
                    disabled={!client}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Send to Client
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )
      })()}

      {/* Edit Invoice Modal */}
      {showEdit && editingInvoice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Edit Invoice {editingInvoice.invoiceId}</h2>
              <form onSubmit={handleUpdateInvoice} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Client *</label>
                    <select 
                      className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      value={editingInvoice.clientId}
                      onChange={(e) => setEditingInvoice({...editingInvoice, clientId: e.target.value})}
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
                    <label className="block text-sm font-medium mb-2">Status</label>
                    <select 
                      className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      value={editingInvoice.status}
                      onChange={(e) => setEditingInvoice({...editingInvoice, status: e.target.value as 'pending' | 'paid' | 'overdue'})}
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="overdue">Overdue</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Invoice Date</label>
                    <input
                      type="date"
                      className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      value={new Date(editingInvoice.date).toISOString().split('T')[0]}
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Due Date *</label>
                    <input
                      type="date"
                      className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                      value={new Date(editingInvoice.dueDate).toISOString().split('T')[0]}
                      onChange={(e) => setEditingInvoice({...editingInvoice, dueDate: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-3">Invoice Items</label>
                  <div className="space-y-2 bg-muted/30 p-4 rounded-md">
                    <div className="grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground mb-3">
                      <div className="col-span-6">Description</div>
                      <div className="col-span-2">Quantity</div>
                      <div className="col-span-2">Price</div>
                      <div className="col-span-2">Total</div>
                    </div>
                    {editingInvoice.items.map((item, index) => (
                      <div key={index} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          placeholder="Item description"
                          className="col-span-6 px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                          value={item.description}
                          onChange={(e) => {
                            const updatedItems = [...editingInvoice.items]
                            updatedItems[index] = { ...updatedItems[index], description: e.target.value }
                            setEditingInvoice({ ...editingInvoice, items: updatedItems })
                          }}
                        />
                        <input
                          type="number"
                          placeholder="1"
                          className="col-span-2 px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                          value={item.quantity}
                          onChange={(e) => {
                            const updatedItems = [...editingInvoice.items]
                            updatedItems[index] = { ...updatedItems[index], quantity: parseInt(e.target.value) || 1 }
                            setEditingInvoice({ ...editingInvoice, items: updatedItems })
                          }}
                        />
                        <input
                          type="number"
                          step="0.01"
                          placeholder="0"
                          className="col-span-2 px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                          value={item.price}
                          onChange={(e) => {
                            const updatedItems = [...editingInvoice.items]
                            updatedItems[index] = { ...updatedItems[index], price: parseFloat(e.target.value) || 0 }
                            setEditingInvoice({ ...editingInvoice, items: updatedItems })
                          }}
                        />
                        <div className="col-span-2 text-sm font-medium">
                          {item.quantity * item.price}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <div className="w-full md:w-64">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Total</span>
                      <span>{editingInvoice.amount.toFixed(2)}Dt</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => {
                      setShowEdit(false)
                      setEditingInvoice(null)
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1">
                    Update Invoice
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
