import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { UserDTO } from '@/lib/api/auth'

interface AuthContextType {
  user: UserDTO | null
  setUser: (user: UserDTO | null) => void
  isAuthenticated: boolean
  isProfileComplete: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDTO | null>(null)

  useEffect(() => {
    // Load user from localStorage on mount
    const storedUser = localStorage.getItem('authUser')
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (error) {
        console.error('Failed to parse stored user:', error)
        localStorage.removeItem('authUser')
      }
    }
  }, [])

  // Enhanced setUser function that also updates localStorage
  const updateUser = (newUser: UserDTO | null) => {
    setUser(newUser)
    if (newUser) {
      localStorage.setItem('authUser', JSON.stringify(newUser))
    } else {
      localStorage.removeItem('authUser')
    }
  }

  const isAuthenticated = !!user && !!localStorage.getItem('authToken')
  
  // Check if profile is complete based on required fields
  const isProfileComplete = !!(
    user && 
    user.skills && user.skills.length > 0 && 
    user.bio && 
    user.portfolio && user.portfolio.length > 0 &&
    user.experiences && user.experiences.length > 0
  )

  return (
    <AuthContext.Provider value={{ 
      user, 
      setUser: updateUser, 
      isAuthenticated, 
      isProfileComplete 
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('Your account seems not to be available on our platform. Please sign up to enjoy exclusive features!')
  }
  return context
}