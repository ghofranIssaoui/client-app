"use client"

import type React from "react"
import { createContext, useState, useEffect } from "react"
import { api } from "@/lib/api"

export type UserRole = "admin" | "rsc" | "technician" | "customer_service_manager" | "responsable"

export interface User {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
  isActive: boolean
  lastLogin?: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
  isLoading: boolean
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Only access localStorage on client side
        if (typeof window === 'undefined') {
          setIsLoading(false)
          return
        }
        
        const token = localStorage.getItem('auth_token')
        console.log('Checking auth, token found:', !!token)
        
        if (token) {
          api.setToken(token)
          const response = await api.getProfile()
          console.log('Profile response:', response)
          
          if (response.user) {
            console.log('Setting user from profile:', response.user)
            // Ensure the user data structure matches what the frontend expects
            const userData = {
              ...response.user,
              id: response.user._id || response.user.id // Ensure id field exists
            }
            setUser(userData)
          } else {
            console.log('No user in profile response, logging out')
            api.logout()
          }
        }
      } catch (error) {
        console.error('Auth check failed:', error)
        api.logout()
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      console.log('Attempting login with:', { email })
      const response = await api.login(email, password)
      
      console.log('Login response:', response)
      
      if (response.user) {
        console.log('Setting user data:', response.user)
        // Ensure the user data structure matches what the frontend expects
        const userData = {
          ...response.user,
          id: response.user._id || response.user.id // Ensure id field exists
        }
        setUser(userData)
      }
    } catch (error) {
      console.error('Login failed:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    api.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      isAuthenticated: !!user,
      isLoading 
    }}>
      {children}
    </AuthContext.Provider>
  )
}
