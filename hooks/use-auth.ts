"use client"

import { useContext } from "react"
import { AuthContext } from "@/components/auth-provider"
import type { User } from "@/components/auth-provider"

export type { User }

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
