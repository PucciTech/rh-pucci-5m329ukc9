import React, { createContext, useContext, useEffect, useState } from 'react'
import { authService, type UserSession } from '@/services/rh'

interface AuthContextType {
  user: UserSession | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, pass: string) => Promise<UserSession>
  registerAdmin: (email: string, pass: string, name: string) => Promise<UserSession>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(() => authService.getCurrentUser())
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => authService.getCurrentUser() !== null,
  )
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = authService.subscribe((nextUser) => {
      setUser(nextUser)
      setIsAuthenticated(nextUser !== null)
    })
    void authService
      .refresh()
      .then((nextUser) => {
        setUser(nextUser)
        setIsAuthenticated(nextUser !== null)
      })
      .finally(() => setIsLoading(false))
    return unsubscribe
  }, [])

  const login = async (email: string, pass: string) => {
    const session = await authService.login(email, pass)
    setUser(session)
    setIsAuthenticated(true)
    return session
  }

  const registerAdmin = async (email: string, pass: string, name: string) => {
    const session = await authService.registerAdmin(email, pass, name)
    setUser(session)
    setIsAuthenticated(true)
    return session
  }

  const logout = () => {
    authService.logout()
    setUser(null)
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, isLoading, login, registerAdmin, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider')
  }
  return context
}
