"use client"

import { LayoutWrapper } from "@/components/layout-wrapper"
import { useAuth } from "@/hooks/use-auth"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Search, MoreVertical, Plus, Phone, Mail, MapPin } from "lucide-react"
import { useState, useEffect } from "react"
import { api } from "@/lib/api"
import { useRouter } from "next/navigation"

interface Client {
  _id: string
  name: string
  email: string
  phone?: string
  company?: string
  address?: string
  deviceType?: string
  deviceBrand?: string
  deviceModel?: string
  serialNumber?: string
  symptoms?: string
  createdAt: string
  updatedAt: string
}

export default function ClientsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [showNewClient, setShowNewClient] = useState(false)
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    address: "",
    deviceType: "",
    deviceBrand: "",
    deviceModel: "",
    serialNumber: "",
    symptoms: ""
  })
  const [formError, setFormError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch clients from API
  useEffect(() => {
    fetchClients()
  }, [])

  const fetchClients = async () => {
    try {
      const response = await api.getClients()
      // Handle both response formats: direct data or wrapped in data property
      const clientData = Array.isArray(response) ? response : response.data || []
      setClients(clientData as Client[])
    } catch (error) {
      setError("Error fetching clients")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError("")
    setIsSubmitting(true)

    // Check if user is authenticated
    if (!user) {
      setFormError("Please log in to create a client")
      setIsSubmitting(false)
      return
    }

    try {
      console.log('Creating client with data:', formData)
      console.log('User authenticated:', user)
      const response = await api.createClient(formData)
      console.log('Client creation response:', response)
      // Extract the client data from the response
      const newClient = response.data || response
      setClients(prev => [newClient as Client, ...prev])
      
      setShowNewClient(false)
      setFormData({
        name: "",
        email: "",
        phone: "",
        company: "",
        address: "",
        deviceType: "",
        deviceBrand: "",
        deviceModel: "",
        serialNumber: "",
        symptoms: ""
      })
    } catch (error: any) {
      console.error('Client creation error:', error)
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        response: error.response
      })
      
      // Extract meaningful error message
      let errorMessage = "Failed to create client"
      if (error.message) {
        errorMessage = error.message
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.response?.data?.errors?.length > 0) {
        errorMessage = error.response.data.errors.map((err: any) => err.msg || err.message).join(', ')
      }
      
      setFormError(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Role-based access control - only administrateur and rsc can access
  if (user && !["admin", "rsc"].includes(user.role)) {
    return (
      <LayoutWrapper>
        <div className="flex items-center justify-center min-h-96">
          <Card className="p-8 text-center">
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">You don't have permission to access this page.</p>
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
            <h2 className="text-xl font-bold mb-2">Loading clients...</h2>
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
            <h1 className="text-3xl font-bold mb-2">Clients</h1>
            <p className="text-muted-foreground">Manage and view all your clients</p>
          </div>
          <Button onClick={() => setShowNewClient(true)} disabled={!user}>
            <Plus className="w-4 h-4 mr-2" />
            Add Client
          </Button>
        </div>

        {/* Search and Filter */}
        <Card className="p-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search clients by name, email..."
                className="w-full pl-10 pr-4 py-2 bg-background border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <select className="px-4 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring">
              <option>All Status</option>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
        </Card>

        {/* Clients Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {clients.map((client) => (
            <Card key={client._id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-1">{client.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {client.company || 'Individual'} • Client since {new Date(client.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button className="p-2 hover:bg-muted rounded-md transition-colors">
                  <MoreVertical className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-foreground">{client.email}</span>
                </div>
                {client.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-foreground">{client.phone}</span>
                  </div>
                )}
                {client.address && (
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-foreground">{client.address}</span>
                  </div>
                )}
                {client.deviceType && client.deviceBrand && (
                  <div className="mt-3 pt-3 border-t">
                    <div className="text-sm font-medium text-muted-foreground mb-1">Device</div>
                    <div className="text-sm">
                      {client.deviceBrand} {client.deviceModel} ({client.deviceType})
                    </div>
                    {client.serialNumber && (
                      <div className="text-xs text-muted-foreground mt-1">
                        S/N: {client.serialNumber}
                      </div>
                    )}
                    {client.symptoms && (
                      <div className="text-xs text-muted-foreground mt-1">
                        Issue: {client.symptoms}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1 bg-transparent"
                  onClick={() => router.push(`/clients/${client._id}`)}
                >
                  View Details
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-1 bg-transparent"
                  onClick={() => router.push(`/repairs/new?clientId=${client._id}`)}
                >
                  New Repair
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {clients.length === 0 && (
          <Card className="p-8 text-center">
            <h3 className="text-lg font-semibold mb-2">No clients found</h3>
            <p className="text-muted-foreground mb-4">Start by adding your first client</p>
            <Button onClick={() => setShowNewClient(true)} disabled={!user}>
              <Plus className="w-4 h-4 mr-2" />
              Add Client
            </Button>
          </Card>
        )}
      </div>

      {/* New Client Modal */}
      {showNewClient && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-full w-full">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto my-4">
              <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Add New Client</h2>
              {formError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600">{formError}</p>
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Client Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter client name"
                    required
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter email"
                    required
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Enter phone number"
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Company</label>
                  <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleInputChange}
                    placeholder="Enter company name"
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Enter address"
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="border-t pt-4">
                  <h3 className="text-sm font-medium mb-4 text-muted-foreground">Device Information</h3>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Device Type *</label>
                  <select
                    name="deviceType"
                    value={formData.deviceType}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">Select device type</option>
                    <option value="laptop">Laptop</option>
                    <option value="desktop">Desktop</option>
                    <option value="phone">Phone</option>
                    <option value="tablet">Tablet</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Brand *</label>
                  <input
                    type="text"
                    name="deviceBrand"
                    value={formData.deviceBrand}
                    onChange={handleInputChange}
                    placeholder="e.g., DELL, HP, Apple"
                    required
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Model *</label>
                  <input
                    type="text"
                    name="deviceModel"
                    value={formData.deviceModel}
                    onChange={handleInputChange}
                    placeholder="e.g., Inspiron, MacBook Pro"
                    required
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Serial Number</label>
                  <input
                    type="text"
                    name="serialNumber"
                    value={formData.serialNumber}
                    onChange={handleInputChange}
                    placeholder="Enter serial number"
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Symptoms *</label>
                  <textarea
                    name="symptoms"
                    value={formData.symptoms}
                    onChange={handleInputChange}
                    placeholder="Describe the issue..."
                    required
                    rows={3}
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="flex gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => {
                      setShowNewClient(false)
                      setFormError("")
                      setFormData({
                        name: "",
                        email: "",
                        phone: "",
                        company: "",
                        address: "",
                        deviceType: "",
                        deviceBrand: "",
                        deviceModel: "",
                        serialNumber: "",
                        symptoms: ""
                      })
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1" disabled={isSubmitting}>
                    {isSubmitting ? "Creating..." : "Create Client"}
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </div>
      </div>
      )}
    </LayoutWrapper>
  )
}
