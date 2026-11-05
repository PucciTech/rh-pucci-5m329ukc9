import type { ReactNode } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AuthProvider } from '@/contexts/AuthContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import AppShell from '@/components/AppShell'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import Employees from '@/pages/Employees'
import Departments from '@/pages/Departments'
import MasterData from '@/pages/MasterData'
import Allocation from '@/pages/Allocation'
import Index from '@/pages/Index'
import NotFound from '@/pages/NotFound'

const ProtectedShell = ({ children }: { children: ReactNode }) => (
  <ProtectedRoute>
    <AppShell>{children}</AppShell>
  </ProtectedRoute>
)

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedShell>
                <Dashboard />
              </ProtectedShell>
            }
          />
          <Route
            path="/colaboradores"
            element={
              <ProtectedShell>
                <Employees />
              </ProtectedShell>
            }
          />
          <Route
            path="/setores"
            element={
              <ProtectedShell>
                <Departments />
              </ProtectedShell>
            }
          />
          <Route
            path="/cadastros"
            element={
              <ProtectedShell>
                <MasterData />
              </ProtectedShell>
            }
          />
          <Route
            path="/alocacao"
            element={
              <ProtectedShell>
                <Allocation />
              </ProtectedShell>
            }
          />
          <Route
            path="/fechamento"
            element={
              <ProtectedShell>
                <Index />
              </ProtectedShell>
            }
          />
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </TooltipProvider>
    </AuthProvider>
  </BrowserRouter>
)

export default App
