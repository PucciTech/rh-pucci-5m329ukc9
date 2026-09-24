import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  employeeService,
  departmentService,
  type Employee,
  type Department,
  type EmployeeStatus,
} from '@/services/rh'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  UserPlus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Building,
  Mail,
  Power,
  RotateCcw,
} from 'lucide-react'

export default function Employees() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [feedbackMessage, setFeedbackMessage] = useState('')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [roleTitle, setRoleTitle] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [status, setStatus] = useState<EmployeeStatus>('active')
  const [admissionDate, setAdmissionDate] = useState('')

  const loadData = async () => {
    try {
      setLoading(true)
      setLoadError('')
      const [empList, deptList] = await Promise.all([
        employeeService.list(),
        departmentService.list(),
      ])
      setEmployees(empList)
      setDepartments(deptList)
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Não foi possível carregar o cadastro.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  useEffect(() => {
    if (searchParams.get('novo') === '1') {
      handleOpenCreate()
      setSearchParams({}, { replace: true })
    }
  }, [searchParams])

  const handleOpenCreate = () => {
    setEditingEmployee(null)
    setName('')
    setEmail('')
    setRoleTitle('')
    setDepartmentId(departments[0]?.id || '')
    setStatus('active')
    setAdmissionDate(new Date().toISOString().split('T')[0])
    setFormError('')
    setIsModalOpen(true)
  }

  const handleOpenEdit = (employee: Employee) => {
    setEditingEmployee(employee)
    setName(employee.name)
    setEmail(employee.email)
    setRoleTitle(employee.role_title)
    setDepartmentId(employee.department_id)
    setStatus(employee.status)
    setAdmissionDate(employee.admission_date ? employee.admission_date.split('T')[0] : '')
    setFormError('')
    setIsModalOpen(true)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')
    if (!name.trim()) return setFormError('Informe o nome do colaborador.')
    if (!email.trim() || !email.includes('@')) return setFormError('Informe um e-mail válido.')
    if (!roleTitle.trim()) return setFormError('Informe o cargo ou função.')
    if (!departmentId) return setFormError('Selecione o departamento.')
    if (!admissionDate) return setFormError('Informe a data de admissão.')

    setFormSubmitting(true)
    try {
      const data = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role_title: roleTitle.trim(),
        department_id: departmentId,
        status,
        admission_date: admissionDate,
      }
      if (editingEmployee) {
        await employeeService.update(editingEmployee.id, data)
        setFeedbackMessage('Colaborador atualizado com sucesso.')
      } else {
        await employeeService.create(data)
        setFeedbackMessage('Colaborador cadastrado com sucesso.')
      }
      setIsModalOpen(false)
      await loadData()
      window.setTimeout(() => setFeedbackMessage(''), 3500)
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Não foi possível salvar o colaborador.',
      )
    } finally {
      setFormSubmitting(false)
    }
  }

  const handleToggleStatus = async (employee: Employee) => {
    try {
      await employeeService.toggleStatus(employee.id, employee.status)
      await loadData()
      setFeedbackMessage(
        employee.status === 'active' ? 'Colaborador inativado.' : 'Colaborador reativado.',
      )
      window.setTimeout(() => setFeedbackMessage(''), 3000)
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Não foi possível alterar o status.')
    }
  }

  const handleDelete = async (employee: Employee) => {
    if (!window.confirm(`Deseja remover o cadastro de ${employee.name}?`)) return
    try {
      await employeeService.delete(employee.id)
      await loadData()
      setFeedbackMessage('Cadastro removido.')
      window.setTimeout(() => setFeedbackMessage(''), 3000)
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Não foi possível remover o cadastro.')
    }
  }

  const filteredEmployees = employees.filter((employee) => {
    const query = searchTerm.toLowerCase()
    const matchesSearch =
      employee.name.toLowerCase().includes(query) ||
      employee.email.toLowerCase().includes(query) ||
      employee.role_title.toLowerCase().includes(query)
    return (
      matchesSearch &&
      (statusFilter === 'all' || employee.status === statusFilter) &&
      (departmentFilter === 'all' || employee.department_id === departmentFilter)
    )
  })

  const formatAdmissionDate = (date?: string) =>
    date ? new Date(date).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '—'

  const renderStatus = (employeeStatus: EmployeeStatus) => {
    if (employeeStatus === 'active')
      return (
        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs">Ativo</Badge>
      )
    if (employeeStatus === 'on_leave')
      return <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-xs">Afastado</Badge>
    return <Badge className="bg-slate-100 text-slate-600 border-slate-200 text-xs">Inativo</Badge>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Quadro de Colaboradores
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Cadastro mestre de pessoas, função, admissão e alocação setorial.
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm flex items-center gap-2 self-start sm:self-auto"
        >
          <UserPlus className="h-4 w-4" /> Adicionar colaborador
        </Button>
      </div>

      {loadError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Cadastro indisponível</AlertTitle>
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      )}
      {feedbackMessage && (
        <Alert className="bg-emerald-50 border-emerald-200 text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <AlertTitle className="text-xs font-semibold">Operação concluída</AlertTitle>
          <AlertDescription className="text-xs">{feedbackMessage}</AlertDescription>
        </Alert>
      )}

      <Card className="border-slate-200 shadow-xs">
        <CardContent className="p-4 space-y-3 sm:space-y-0 sm:flex sm:items-center sm:gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Buscar por nome, e-mail ou cargo..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="pl-9 bg-slate-50 border-slate-200 text-xs sm:text-sm"
            />
          </div>
          <div className="w-full sm:w-44">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-slate-50 border-slate-200 text-xs">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="active">Apenas ativos</SelectItem>
                <SelectItem value="on_leave">Em afastamento</SelectItem>
                <SelectItem value="inactive">Apenas inativos</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full sm:w-56">
            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
              <SelectTrigger className="bg-slate-50 border-slate-200 text-xs">
                <SelectValue placeholder="Departamento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os departamentos</SelectItem>
                {departments.map((department) => (
                  <SelectItem key={department.id} value={department.id}>
                    {department.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {(searchTerm || statusFilter !== 'all' || departmentFilter !== 'all') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchTerm('')
                setStatusFilter('all')
                setDepartmentFilter('all')
              }}
              className="text-xs text-slate-500"
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1" /> Limpar
            </Button>
          )}
        </CardContent>
      </Card>

      <Card className="border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/80">
              <TableRow className="border-slate-200">
                <TableHead className="font-semibold text-slate-700 text-xs">Colaborador</TableHead>
                <TableHead className="font-semibold text-slate-700 text-xs">
                  Cargo & função
                </TableHead>
                <TableHead className="font-semibold text-slate-700 text-xs">Departamento</TableHead>
                <TableHead className="font-semibold text-slate-700 text-xs">Admissão</TableHead>
                <TableHead className="font-semibold text-slate-700 text-xs">E-mail</TableHead>
                <TableHead className="font-semibold text-slate-700 text-xs">Status</TableHead>
                <TableHead className="font-semibold text-slate-700 text-xs text-right">
                  Ações
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-xs text-slate-500">
                    Carregando cadastro...
                  </TableCell>
                </TableRow>
              ) : filteredEmployees.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-xs text-slate-500">
                    Nenhum colaborador encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                filteredEmployees.map((employee) => (
                  <TableRow key={employee.id} className="border-slate-100 hover:bg-slate-50/70">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs">
                          {employee.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-900">{employee.name}</p>
                          <p className="text-[11px] text-slate-400">Cadastro mestre</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-medium text-slate-800">
                        {employee.role_title}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs text-slate-600">
                        <Building className="h-3.5 w-3.5 text-slate-400" />
                        {employee.department_name}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600">
                      {formatAdmissionDate(employee.admission_date)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
                        <Mail className="h-3 w-3 text-slate-400" />
                        <span className="truncate max-w-[180px]">{employee.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>{renderStatus(employee.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => void handleToggleStatus(employee)}
                          title="Alterar status"
                          className="h-8 w-8 text-slate-400 hover:text-amber-600 hover:bg-amber-50"
                        >
                          <Power className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(employee)}
                          title="Editar colaborador"
                          className="h-8 w-8 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => void handleDelete(employee)}
                          title="Excluir cadastro"
                          className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900">
              {editingEmployee ? 'Editar colaborador' : 'Novo colaborador'}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Dados cadastrais mínimos para a pré-folha. CPF, conta, PIX e remuneração permanecem em
              coleções sensíveis com regras próprias.
            </DialogDescription>
          </DialogHeader>
          {formError && (
            <Alert variant="destructive" className="py-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">{formError}</AlertDescription>
            </Alert>
          )}
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">Nome completo *</label>
                <Input
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Colaborador"
                  className="text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">E-mail *</label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nome@pucciambiental.com.br"
                  className="text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Cargo / função *</label>
                <Input
                  required
                  value={roleTitle}
                  onChange={(event) => setRoleTitle(event.target.value)}
                  placeholder="Função"
                  className="text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Departamento *</label>
                <Select value={departmentId} onValueChange={setDepartmentId}>
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((department) => (
                      <SelectItem key={department.id} value={department.id}>
                        {department.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Status *</label>
                <Select
                  value={status}
                  onValueChange={(value) => setStatus(value as EmployeeStatus)}
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Ativo</SelectItem>
                    <SelectItem value="on_leave">Afastado / licença</SelectItem>
                    <SelectItem value="inactive">Inativo / desligado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Data de admissão *</label>
                <Input
                  type="date"
                  required
                  value={admissionDate}
                  onChange={(event) => setAdmissionDate(event.target.value)}
                  className="text-xs"
                />
              </div>
            </div>
            <DialogFooter className="pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
                className="text-xs"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={formSubmitting}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
              >
                {formSubmitting
                  ? 'Salvando...'
                  : editingEmployee
                    ? 'Salvar alterações'
                    : 'Cadastrar colaborador'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
