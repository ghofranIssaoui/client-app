"use client"

import { LayoutWrapper } from "@/components/layout-wrapper"
import { useAuth } from "@/hooks/use-auth"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Plus } from "lucide-react"
import { useState, useEffect } from "react"
import { api } from "@/lib/api"
import { useRouter, useSearchParams } from "next/navigation"

interface Client {
  _id: string
  name: string
  email: string
  phone?: string
  company?: string
}

interface Technician {
  _id: string
  username: string
  firstName: string
  lastName: string
  role: string
}

export default function NewRepairPage() {
  const { user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const clientId = searchParams.get('clientId')
  
  const [clients, setClients] = useState<Client[]>([])
  const [technicians, setTechnicians] = useState<Technician[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [formData, setFormData] = useState({
    clientId: clientId || "",
    device: "",
    issue: "",
    assignedTo: "",
    parts: [] as string[],
    notes: "",
    estimatedCompletion: ""
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [clientsResponse, techniciansResponse] = await Promise.all([
        api.getClients(),
        api.getTechnicians()
      ])
      
      setClients((clientsResponse.data || clientsResponse) as Client[])
      setTechnicians((techniciansResponse.data || techniciansResponse) as Technician[])
    } catch (error) {
      setError("Error loading data")
      console.error('Data fetch error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handlePartsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const parts = e.target.value.split(',').map(part => part.trim()).filter(part => part)
    setFormData(prev => ({
      ...prev,
      parts
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsSubmitting(true)

    try {
      const response = await api.createRepair(formData)
      router.push('/repairs')
    } catch (error: any) {
      console.error('Repair creation error:', error)
      setError(error.message || "Failed to create repair")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <LayoutWrapper>
        <div className="flex items-center justify-center min-h-96">
          <Card className="p-8 text-center">
            <h2 className="text-xl font-bold mb-2">Loading...</h2>
          </Card>
        </div>
      </LayoutWrapper>
    )
  }

  return (
    <LayoutWrapper>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold">New Repair</h1>
            <p className="text-muted-foreground">Create a new repair ticket</p>
          </div>
        </div>

        {/* Form */}
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Client *</label>
                <select
                  name="clientId"
                  value={formData.clientId}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">Select a client</option>
                  {clients.map((client) => (
                    <option key={client._id} value={client._id}>
                      {client.name} {client.company && `(${client.company})`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Device *</label>
                <input
                  type="text"
                  name="device"
                  value={formData.device}
                  onChange={handleInputChange}
                  placeholder="e.g., iPhone 13, Dell Laptop"
                  required
                  className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Issue Description *</label>
                <textarea
                  name="issue"
                  value={formData.issue}
                  onChange={handleInputChange}
                  placeholder="Describe the issue with the device..."
                  required
                  rows={4}
                  className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Assigned To</label>
                <select
                  name="assignedTo"
                  value={formData.assignedTo}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">Select a technician</option>
                  {technicians.map((technician) => (
                    <option key={technician._id} value={technician._id}>
                      {technician.firstName} {technician.lastName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Estimated Completion</label>
                <input
                  type="date"
                  name="estimatedCompletion"
                  value={formData.estimatedCompletion}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Parts Needed</label>
                <input
                  type="text"
                  name="parts"
                  value={formData.parts.join(', ')}
                  onChange={handlePartsChange}
                  placeholder="Enter parts separated by commas"
                  className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Enter multiple parts separated by commas
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Additional Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Any additional notes or special instructions..."
                  rows={3}
                  className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            <div className="flex gap-4 pt-6">
              <Button
                type="button"
                variant="outline"
                className="flex-1 bg-transparent"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Repair"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </LayoutWrapper>
  )
}
