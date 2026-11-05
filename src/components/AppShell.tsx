import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  LayoutDashboard,
  Users,
  Building,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Shield,
  Briefcase,
  Layers,
  CalendarRange,
} from 'lucide-react'

interface AppShellProps {
  children: React.ReactNode
}

export default function AppShell({ children }: AppShellProps) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navigation = [
    {
      name: 'Dashboard',
      href: '/',
      icon: LayoutDashboard,
      current: location.pathname === '/',
      badge: null,
    },
    {
      name: 'Colaboradores',
      href: '/colaboradores',
      icon: Users,
      current: location.pathname.startsWith('/colaboradores'),
      badge: 'Principal',
    },
    {
      name: 'Setores & Departamentos',
      href: '/setores',
      icon: Building,
      current: location.pathname.startsWith('/setores'),
      badge: null,
    },
    {
      name: 'Cadastros mestres',
      href: '/cadastros',
      icon: Briefcase,
      current: location.pathname.startsWith('/cadastros'),
      badge: null,
    },
    {
      name: 'Alocação mensal',
      href: '/alocacao',
      icon: CalendarRange,
      current: location.pathname.startsWith('/alocacao'),
      badge: 'F1',
    },
    {
      name: 'Fechamento operacional',
      href: '/fechamento',
      icon: Layers,
      current: location.pathname.startsWith('/fechamento'),
      badge: 'F1',
    },
  ]

  const userRoleLabel =
    user?.role === 'champion'
      ? 'Gestor(a) / Champion'
      : user?.role === 'analyst'
        ? 'Analista de RH'
        : user?.role === 'finance'
          ? 'Financeiro'
          : 'Administrador'

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row text-slate-900">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200 bg-white shadow-sm z-30">
        <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
          {/* Logo Brand */}
          <div className="flex items-center gap-3 px-6 pb-6 border-b border-slate-100">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg text-slate-900 tracking-tight">RH Pucci</span>
              </div>
              <span className="text-[11px] font-medium text-emerald-600 uppercase tracking-wider block">
                Pucci Ambiental
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="mt-6 flex-1 px-3 space-y-1">
            <div className="px-3 pb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Navegação Interna
            </div>
            {navigation.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`group flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${
                    item.current
                      ? 'bg-emerald-50 text-emerald-700 font-semibold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 transition-colors ${
                        item.current
                          ? 'text-emerald-600'
                          : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <Badge
                      variant="secondary"
                      className="text-[10px] bg-emerald-100/70 text-emerald-700 py-0 h-5"
                    >
                      {item.badge}
                    </Badge>
                  )}
                  {item.current && !item.badge && (
                    <ChevronRight className="h-3.5 w-3.5 text-emerald-500" />
                  )}
                </Link>
              )
            })}
          </div>

          {/* Card Info Corporativa */}
          <div className="px-4 mt-auto pt-4">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                <Layers className="h-3.5 w-3.5 text-emerald-600" />
                <span>Módulo de Gestão</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Ambiente integrado de colaboradores, departamentos e métricas internas.
              </p>
            </div>
          </div>

          {/* Perfil & Logout */}
          <div className="p-4 border-t border-slate-100 mt-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-9 w-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-sm">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {user?.name || user?.email}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                    <Shield className="h-2.5 w-2.5 text-emerald-600" />
                    {userRoleLabel}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                title="Sair do sistema"
                className="text-slate-400 hover:text-red-600 hover:bg-red-50 h-8 w-8 rounded-lg"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </aside>

      {/* HEADER MOBILE */}
      <div className="md:hidden flex items-center justify-between bg-white border-b border-slate-200 px-4 py-3 sticky top-0 z-40 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
            <Briefcase className="h-4 w-4" />
          </div>
          <span className="font-bold text-base text-slate-900">RH Pucci</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-slate-700"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* DRAWER / MENU MOBILE */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex">
          <div className="w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col p-4 animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                  <Briefcase className="h-4 w-4" />
                </div>
                <span className="font-bold text-base text-slate-900">RH Pucci</span>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="mt-4 flex-1 space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg ${
                      item.current
                        ? 'bg-emerald-50 text-emerald-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    {user?.name || user?.email}
                  </p>
                  <p className="text-[11px] text-slate-500">{userRoleLabel}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="text-red-600 text-xs"
                >
                  Sair
                </Button>
              </div>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* ÁREA DE CONTEÚDO PRINCIPAL */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        {/* Top Header Barra Superior para Desktop */}
        <header className="hidden md:flex h-16 border-b border-slate-200 bg-white/80 backdrop-blur items-center justify-between px-8 sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Painel Corporativo
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-xs font-medium text-slate-700">
              {location.pathname === '/'
                ? 'Dashboard Geral'
                : location.pathname.startsWith('/colaboradores')
                  ? 'Quadro de Colaboradores'
                  : location.pathname.startsWith('/setores')
                    ? 'Gestão de Setores'
                    : location.pathname.startsWith('/cadastros')
                      ? 'Cadastros mestres'
                      : location.pathname.startsWith('/alocacao')
                        ? 'Alocação mensal'
                        : 'Fechamento operacional'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs font-semibold text-slate-900">{user?.name || user?.email}</p>
              <p className="text-[11px] text-emerald-600 font-medium">{userRoleLabel}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-xs gap-1.5 text-slate-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </Button>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>

        {/* Footer interno */}
        <footer className="border-t border-slate-200 bg-white py-4 px-8 text-center text-xs text-slate-400">
          RH Pucci · Sistema Interno de Recursos Humanos e Departamento Pessoal · Pucci Ambiental
        </footer>
      </div>
    </div>
  )
}
