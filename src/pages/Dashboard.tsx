import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import ClientDashboard from "./ClientDashboard"
import FreelancerDashboard from "./FreelancerDashboard"

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  // Early return for faster loading - check authentication first
  if (!isAuthenticated) {
    navigate('/')
    return null
  }

  // Immediate role-based routing without useEffect for faster loading
  if (user?.role === 2) { // Client role
    return <ClientDashboard />
  }
  
  if (user?.role === 3) { // Freelancer role
    return <FreelancerDashboard />
  }

  // Default to freelancer dashboard if role is unclear
  return <FreelancerDashboard />
}