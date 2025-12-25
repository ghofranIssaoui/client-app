"use client"

import { LayoutWrapper } from "@/components/layout-wrapper"
import { useAuth } from "@/hooks/use-auth"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { api } from "@/lib/api"
import { useRouter } from "next/navigation"

interface SystemUser {
  _id: string
  id: string
  firstName: string
  lastName: string
  email: string
  username: string
  role: string
  isActive: boolean
}

interface CompanySettings {
  companyName: string
  email: string
  address: string
  phone?: string
}

interface SystemSettings {
  autoBackup: boolean
  emailNotifications: boolean
  maintenanceMode: boolean
  maxFileSize: number
  sessionTimeout: number
}

export default function SettingsPage() {
  const { user } = useAuth()
  const router = useRouter()
  
  const [users, setUsers] = useState<SystemUser[]>([])
  const [companySettings, setCompanySettings] = useState<CompanySettings>({
    companyName: "",
    email: "",
    address: "",
    phone: ""
  })
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    autoBackup: true,
    emailNotifications: true,
    maintenanceMode: false,
    maxFileSize: 10,
    sessionTimeout: 30
  })
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null)
  const [editFormData, setEditFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: ""
  })
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  })

  useEffect(() => {
    if (user?.role === "admin") {
      fetchSettingsData()
    }
  }, [user])

  const fetchSettingsData = async () => {
    try {
      const [usersResponse, companyResponse, systemResponse] = await Promise.all([
        api.getUsers(),
        api.getCompanySettings().catch(() => ({ companyName: "RepAppBuro", email: "contact@repappburo.fr", address: "123 Avenue Paris, Paris", phone: "+33 1 23 45 67 89" })),
        api.getSystemSettings().catch(() => ({ autoBackup: true, emailNotifications: true, maintenanceMode: false, maxFileSize: 10, sessionTimeout: 30 }))
      ])
      
      const userData = Array.isArray(usersResponse) ? usersResponse : usersResponse.data || []
      setUsers(userData as SystemUser[])
      
      // Set company settings from API or fallback defaults
      const companyData = 'data' in companyResponse ? companyResponse.data as CompanySettings : companyResponse as CompanySettings
      setCompanySettings({
        companyName: companyData.companyName || "RepAppBuro",
        email: companyData.email || "contact@repappburo.fr",
        address: companyData.address || "123 Avenue Paris, Paris",
        phone: companyData.phone || "+33 1 23 45 67 89"
      })
      
      // Set system settings from API or fallback defaults
      const systemData = 'data' in systemResponse ? systemResponse.data as SystemSettings : systemResponse as SystemSettings
      setSystemSettings({
        autoBackup: systemData.autoBackup !== undefined ? systemData.autoBackup : true,
        emailNotifications: systemData.emailNotifications !== undefined ? systemData.emailNotifications : true,
        maintenanceMode: systemData.maintenanceMode !== undefined ? systemData.maintenanceMode : false,
        maxFileSize: systemData.maxFileSize || 10,
        sessionTimeout: systemData.sessionTimeout || 30
      })
      
    } catch (error) {
      setError("Failed to load settings")
    } finally {
      setLoading(false)
    }
  }

  const handleCompanySettingsSave = async () => {
    setSaving(true)
    setError("")
    setSuccess("")
    
    try {
      await api.updateCompanySettings(companySettings)
      setSuccess("Company settings saved successfully")
    } catch (error) {
      setError("Failed to save company settings")
    } finally {
      setSaving(false)
    }
  }

  const handleSystemSettingsSave = async () => {
    setSaving(true)
    setError("")
    setSuccess("")
    
    try {
      await api.updateSystemSettings(systemSettings)
      setSuccess("System settings saved successfully")
    } catch (error) {
      setError("Failed to save system settings")
    } finally {
      setSaving(false)
    }
  }

  const handleUserRoleChange = async (userId: string, newRole: string) => {
    try {
      await api.updateUser(userId, { role: newRole })
      setUsers(prev => prev.map(u => 
        u._id === userId ? { ...u, role: newRole } : u
      ))
      setSuccess("User role updated successfully")
    } catch (error) {
      setError("Failed to update user role")
    }
  }

  const handleUserStatusToggle = async (userId: string) => {
    try {
      const user = users.find(u => u._id === userId)
      if (user) {
        await api.updateUser(userId, { isActive: !user.isActive })
        setUsers(prev => prev.map(u => 
          u._id === userId ? { ...u, isActive: !u.isActive } : u
        ))
        setSuccess("User status updated successfully")
      }
    } catch (error) {
      setError("Failed to update user status")
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("New passwords do not match")
      return
    }
    
    setSaving(true)
    setError("")
    
    try {
      await api.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      })
      setSuccess("Password changed successfully")
      setShowPasswordModal(false)
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      })
    } catch (error) {
      setError("Failed to change password")
    } finally {
      setSaving(false)
    }
  }

  const handleEditUser = (systemUser: SystemUser) => {
    setEditingUser(systemUser)
    setEditFormData({
      firstName: systemUser.firstName,
      lastName: systemUser.lastName,
      email: systemUser.email,
      role: systemUser.role
    })
    setShowEditModal(true)
    setError("")
  }

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return

    setSaving(true)
    setError("")

    try {
      const updateData = {
        firstName: editFormData.firstName,
        lastName: editFormData.lastName,
        email: editFormData.email,
        role: editFormData.role
      }

      const response = await api.updateUser(editingUser._id, updateData)
      const updatedUser = response.user || response.data || response

      // Update the user in the list
      setUsers(prev => prev.map(u => 
        u._id === editingUser._id ? updatedUser as SystemUser : u
      ))

      setSuccess("User updated successfully")
      setShowEditModal(false)
      setEditingUser(null)
      setEditFormData({
        firstName: "",
        lastName: "",
        email: "",
        role: ""
      })
    } catch (error: any) {
      setError(error.message || "Failed to update user")
    } finally {
      setSaving(false)
    }
  }

  if (user && user.role !== "admin") {
    return (
      <LayoutWrapper>
        <div className="flex items-center justify-center min-h-96">
          <Card className="p-8 text-center">
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground">Only administrators can access system settings.</p>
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
            <h2 className="text-xl font-bold mb-2">Loading settings...</h2>
          </Card>
        </div>
      </LayoutWrapper>
    )
  }

  return (
    <LayoutWrapper>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">Settings</h1>
          <p className="text-muted-foreground">Manage system settings and users</p>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-md">
            <p className="text-sm text-green-600">{success}</p>
          </div>
        )}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Company Settings */}
        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">Company Information</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Company Name</label>
                <input
                  type="text"
                  value={companySettings.companyName}
                  onChange={(e) => setCompanySettings(prev => ({ ...prev, companyName: e.target.value }))}
                  className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={companySettings.email}
                  onChange={(e) => setCompanySettings(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Address</label>
              <input
                type="text"
                value={companySettings.address}
                onChange={(e) => setCompanySettings(prev => ({ ...prev, address: e.target.value }))}
                className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Phone</label>
              <input
                type="tel"
                value={companySettings.phone}
                onChange={(e) => setCompanySettings(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <Button onClick={handleCompanySettingsSave} disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </Card>

        {/* Role Definitions */}
        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">System Roles & Permissions</h2>
          <div className="space-y-6">
            <div className="border-l-4 border-blue-500 pl-4">
              <h3 className="font-semibold text-blue-700">RSC (Représentant du Service Clientèle)</h3>
              <p className="text-sm text-muted-foreground mb-2">Manage clients and repair tickets</p>
              <ul className="text-sm space-y-1">
                <li>• Add/edit/delete client information</li>
                <li>• Create and update repair forms</li>
                <li>• Search clients by name, phone, device, or serial number</li>
                <li>• Prepare device labels</li>
              </ul>
            </div>
            
            <div className="border-l-4 border-green-500 pl-4">
              <h3 className="font-semibold text-green-700">Technicien</h3>
              <p className="text-sm text-muted-foreground mb-2">Update repair information</p>
              <ul className="text-sm space-y-1">
                <li>• Change repair status (Déposé → En cours → Terminé → Rendu)</li>
                <li>• Enter final diagnosis, parts used, repair duration</li>
                <li>• Mark repairs as completed or irreparable</li>
              </ul>
            </div>
            
            <div className="border-l-4 border-orange-500 pl-4">
              <h3 className="font-semibold text-orange-700">Responsable Clientèle</h3>
              <p className="text-sm text-muted-foreground mb-2">Manage billing and supervise</p>
              <ul className="text-sm space-y-1">
                <li>• Generate PDF invoices</li>
                <li>• Oversee RSC and technicians</li>
                <li>• Handle billing exceptions (e.g., irreparable devices)</li>
              </ul>
            </div>
            
            <div className="border-l-4 border-red-500 pl-4">
              <h3 className="font-semibold text-red-700">Administrator</h3>
              <p className="text-sm text-muted-foreground mb-2">Manage users</p>
              <ul className="text-sm space-y-1">
                <li>• Create/modify/delete user accounts</li>
                <li>• Assign roles and permissions</li>
                <li>• Ensure system security and password policies</li>
              </ul>
            </div>
          </div>
        </Card>

        {/* User Management */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">User Management</h2>
            <Button onClick={() => router.push('/users')}>Manage Users</Button>
          </div>

          <div className="space-y-3">
            {users.map((systemUser) => (
              <div key={systemUser._id} className="flex items-center justify-between p-4 border border-border rounded-md">
                <div>
                  <p className="font-medium">{systemUser.firstName} {systemUser.lastName}</p>
                  <p className="text-sm text-muted-foreground">{systemUser.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={systemUser.role}
                    onChange={(e) => handleUserRoleChange(systemUser._id, e.target.value)}
                    className="px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="admin">Administrator</option>
                    <option value="rsc">RSC (Représentant Service Client)</option>
                    <option value="responsable">Responsable Clientèle</option>
                    <option value="technicien">Technicien</option>
                  </select>
                  <span className={`inline-block px-2 py-1 rounded-md text-xs font-medium ${
                    systemUser.isActive ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                  }`}>
                    {systemUser.isActive ? "Active" : "Inactive"}
                  </span>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="bg-transparent"
                    onClick={() => handleEditUser(systemUser)}
                  >
                    Edit
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="bg-transparent"
                    onClick={() => handleUserStatusToggle(systemUser._id)}
                    disabled={systemUser._id === user?.id}
                  >
                    {systemUser.isActive ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Security Settings */}
        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">Security</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Change Password</p>
                <p className="text-sm text-muted-foreground">Update your account password</p>
              </div>
              <Button variant="outline" className="bg-transparent" onClick={() => setShowPasswordModal(true)}>
                Change Password
              </Button>
            </div>
            <div className="border-t border-border pt-4 flex items-center justify-between">
              <div>
                <p className="font-medium">Two-Factor Authentication</p>
                <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
              </div>
              <Button variant="outline" className="bg-transparent" disabled>
                Coming Soon
              </Button>
            </div>
          </div>
        </Card>

        {/* System Settings */}
        <Card className="p-6">
          <h2 className="text-lg font-bold mb-4">System Settings</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Auto-backup</p>
                <p className="text-sm text-muted-foreground">Automatically backup data daily</p>
              </div>
              <input 
                type="checkbox" 
                checked={systemSettings.autoBackup}
                onChange={(e) => setSystemSettings(prev => ({ ...prev, autoBackup: e.target.checked }))}
                className="w-5 h-5" 
              />
            </div>
            <div className="border-t border-border pt-4 flex items-center justify-between">
              <div>
                <p className="font-medium">Email Notifications</p>
                <p className="text-sm text-muted-foreground">Receive important updates via email</p>
              </div>
              <input 
                type="checkbox" 
                checked={systemSettings.emailNotifications}
                onChange={(e) => setSystemSettings(prev => ({ ...prev, emailNotifications: e.target.checked }))}
                className="w-5 h-5" 
              />
            </div>
            <div className="border-t border-border pt-4 flex items-center justify-between">
              <div>
                <p className="font-medium">Maintenance Mode</p>
                <p className="text-sm text-muted-foreground">Temporarily disable user access</p>
              </div>
              <input 
                type="checkbox" 
                checked={systemSettings.maintenanceMode}
                onChange={(e) => setSystemSettings(prev => ({ ...prev, maintenanceMode: e.target.checked }))}
                className="w-5 h-5" 
              />
            </div>
            <div className="border-t border-border pt-4">
              <Button onClick={handleSystemSettingsSave} disabled={saving}>
                {saving ? "Saving..." : "Save System Settings"}
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Change Password</h2>
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Current Password</label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                    required
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">New Password</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                    required
                    minLength={6}
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Confirm New Password</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    required
                    minLength={6}
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="flex gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => {
                      setShowPasswordModal(false)
                      setPasswordData({
                        currentPassword: "",
                        newPassword: "",
                        confirmPassword: ""
                      })
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1" disabled={saving}>
                    {saving ? "Changing..." : "Change Password"}
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && editingUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Edit User</h2>
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}
              <form onSubmit={handleUpdateUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Username</label>
                  <input
                    type="text"
                    value={editingUser.username}
                    disabled
                    className="w-full px-4 py-2 border border-input rounded-md bg-muted text-muted-foreground"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Username cannot be changed</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">First Name *</label>
                    <input
                      type="text"
                      name="firstName"
                      value={editFormData.firstName}
                      onChange={handleEditInputChange}
                      placeholder="First name"
                      required
                      className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Last Name *</label>
                    <input
                      type="text"
                      name="lastName"
                      value={editFormData.lastName}
                      onChange={handleEditInputChange}
                      placeholder="Last name"
                      required
                      className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={editFormData.email}
                    onChange={handleEditInputChange}
                    placeholder="Enter email"
                    required
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Role *</label>
                  <select
                    name="role"
                    value={editFormData.role}
                    onChange={handleEditInputChange}
                    required
                    className="w-full px-4 py-2 border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="">Select a role</option>
                    <option value="admin">Administrator</option>
                    <option value="rsc">RSC (Représentant Service Client)</option>
                    <option value="responsable">Responsable Clientèle</option>
                    <option value="technicien">Technicien</option>
                  </select>
                </div>
                <div className="flex gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 bg-transparent"
                    onClick={() => {
                      setShowEditModal(false)
                      setEditingUser(null)
                      setError("")
                      setEditFormData({
                        firstName: "",
                        lastName: "",
                        email: "",
                        role: ""
                      })
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1" disabled={saving}>
                    {saving ? "Updating..." : "Update User"}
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
