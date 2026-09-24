import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { employeeService, departmentService, type Employee, type Department } from '@/services/rh'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Users,
  Building,
  UserCheck,
  UserX,
  Clock,
  ArrowRight,
  TrendingUp,
  UserPlus,
  Briefcase,
  Calendar,
  Sparkles,
} from 'lucide-react'

export default function Dashboard() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [empData, deptData] = await Promise.all([
          employeeService.list(),
          departmentService.list(),
        ])
        setEmployees(empData)
        setDepartments(deptData)
      } catch (err) {
        console.error('Erro ao carregar métricas:', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  // Métricas calculadas
  const totalEmployees = employees.length
  const activeEmployees = employees.filter((e) => e.status === 'active').length
  const onLeaveEmployees = employees.filter((e) => e.status === 'on_leave').length
  const inactiveEmployees = employees.filter((e) => e.status === 'inactive').length
  const totalDepartments = departments.length

  // Distribuição por departamento
  const employeesByDepartment = departments.map((dept) => {
    const count = employees.filter((e) => e.department_id === dept.id).length
    const percentage = totalEmployees > 0 ? Math.round((count / totalEmployees) * 100) : 0
    return {
      dept,
      count,
      percentage,
    }
  })

  // Admissões Recentes (últimos 5 adicionados ou admitidos)
  const recentEmployees = [...employees]
    .sort((a, b) => new Date(b.admission_date).getTime() - new Date(a.admission_date).getTime())
    .slice(0, 5)

  const formatAdmissionDate = (dateStr?: string) => {
    if (!dateStr) return '—'
    try {
      const [year, month, day] = dateStr.split('T')[0].split('-')
      if (year && month && day) return `${day}/${month}/${year}`
      return new Date(dateStr).toLocaleDateString('pt-BR')
    } catch {
      return dateStr
    }
  }

  const renderStatusBadge = (status: Employee['status']) => {
    switch (status) {
      case 'active':
        return (
          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs hover:bg-emerald-100">
            Ativo
          </Badge>
        )
      case 'on_leave':
        return (
          <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-xs hover:bg-amber-100">
            Afastado / Licença
          </Badge>
        )
      case 'inactive':
        return (
          <Badge className="bg-slate-100 text-slate-600 border-slate-200 text-xs hover:bg-slate-200">
            Inativo
          </Badge>
        )
    }
  }

  return (
    <div className="space-y-8">
      {/* Top Banner de Boas-vindas */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 rounded-2xl shadow-sm border border-slate-700/50">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-xs">
              Painel de Gestão
            </Badge>
            <span className="text-xs text-slate-300">Pucci Soluções Ambientais</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Visão Geral de Recursos Humanos
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Acompanhe a força de trabalho, alocação por departamentos e indicadores essenciais de
            equipe em tempo real.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Button
            asChild
            className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/30"
          >
            <Link to="/colaboradores?novo=1" className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              Novo Colaborador
            </Link>
          </Button>
        </div>
      </div>

      {/* Grid de Cards de Métricas */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total de Colaboradores */}
        <Card className="border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Quadro Total
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Users className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">
              {loading ? '...' : totalEmployees}
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-emerald-600" />
              Colaboradores cadastrados na base
            </p>
          </CardContent>
        </Card>

        {/* Colaboradores Ativos */}
        <Card className="border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Colaboradores Ativos
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <UserCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-600">
              {loading ? '...' : activeEmployees}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {totalEmployees > 0
                ? `${Math.round((activeEmployees / totalEmployees) * 100)}% da equipe operando normalmente`
                : 'Nenhum colaborador registrado'}
            </p>
          </CardContent>
        </Card>

        {/* Em Licença / Afastados */}
        <Card className="border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Afastados / Licença
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
              <Clock className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600">
              {loading ? '...' : onLeaveEmployees}
            </div>
            <p className="text-xs text-slate-500 mt-1">Licenças médicas, maternidade ou legais</p>
          </CardContent>
        </Card>

        {/* Setores Estruturados */}
        <Card className="border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Departamentos
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
              <Building className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">
              {loading ? '...' : totalDepartments}
            </div>
            <p className="text-xs text-slate-500 mt-1">Áreas e setores corporativos ativos</p>
          </CardContent>
        </Card>
      </div>

      {/* Painéis Inferiores: Distribuição por Setor & Últimas Admissões */}
      <div className="grid gap-6 lg:grid-cols-7">
        {/* Coluna 1: Distribuição por Setor (4 cols) */}
        <Card className="lg:col-span-4 border-slate-200 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900">
                Distribuição por Setor
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Quantidade e representatividade da equipe por departamento
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-xs text-emerald-600 hover:text-emerald-700"
            >
              <Link to="/setores" className="flex items-center gap-1">
                Gerenciar
                <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {employeesByDepartment.map(({ dept, count, percentage }) => (
              <div key={dept.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 flex items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: dept.color || '#059669' }}
                    />
                    {dept.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{count} colab.</span>
                    <span className="text-slate-400">({percentage}%)</span>
                  </div>
                </div>
                {/* Barra de progresso visual */}
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: dept.color || '#059669',
                    }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Coluna 2: Últimas Admissões / Quadro Rápido (3 cols) */}
        <Card className="lg:col-span-3 border-slate-200 shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-base font-semibold text-slate-900">
                Admissões Recentes
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Últimos colaboradores incorporados ao RH Pucci
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-xs text-emerald-600 hover:text-emerald-700"
            >
              <Link to="/colaboradores" className="flex items-center gap-1">
                Ver todos
                <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentEmployees.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                Nenhum colaborador registrado.
              </p>
            ) : (
              recentEmployees.map((emp) => (
                <div
                  key={emp.id}
                  className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
                      {emp.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{emp.name}</p>
                      <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                        <Briefcase className="h-3 w-3 text-slate-400 shrink-0" />
                        {emp.role_title}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[11px] font-medium text-slate-600 flex items-center gap-1 justify-end">
                      <Calendar className="h-3 w-3 text-slate-400" />
                      {formatAdmissionDate(emp.admission_date)}
                    </div>
                    <div className="mt-0.5">{renderStatusBadge(emp.status)}</div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Destaque Institucional & Ações Rápidas */}
      <Card className="border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-50 shadow-xs">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                <span>Gestão Estratégica Pucci Ambiental</span>
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Controle de Colaboradores e Estrutura Organizacional
              </h3>
              <p className="text-xs text-slate-600 max-w-xl">
                O módulo permite manter histórico de admissão, status operacional, contatos e
                distribuição setorial das equipes de saneamento e meio ambiente.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                asChild
                variant="outline"
                className="border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-xs"
              >
                <Link to="/setores">Estruturar Setores</Link>
              </Button>
              <Button asChild className="bg-emerald-700 hover:bg-emerald-600 text-white text-xs">
                <Link to="/colaboradores">Gerenciar Equipe Completa</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
