import { useState, useEffect } from 'react'
import { departmentService, employeeService, type Department, type Employee } from '@/services/rh'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Building2,
  Plus,
  Users,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Hash,
} from 'lucide-react'

// Paleta sugerida para os setores
const PRESET_COLORS = [
  { label: 'Esmeralda', value: '#059669' },
  { label: 'Azul Corporativo', value: '#2563eb' },
  { label: 'Roxo / Violeta', value: '#7c3aed' },
  { label: 'Âmbar / Laranja', value: '#d97706' },
  { label: 'Ciano', value: '#0891b2' },
  { label: 'Rosa / Magenta', value: '#db2777' },
  { label: 'Grafite', value: '#475569' },
]

export default function Departments() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)

  // Feedback
  const [feedbackMessage, setFeedbackMessage] = useState('')

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDept, setEditingDept] = useState<Department | null>(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  // Campos do Formulário
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState('#059669')

  const loadData = async () => {
    try {
      setLoading(true)
      const [deptList, empList] = await Promise.all([
        departmentService.list(),
        employeeService.list(),
      ])
      setDepartments(deptList)
      setEmployees(empList)
    } catch (err) {
      console.error('Erro ao carregar dados:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleOpenCreate = () => {
    setEditingDept(null)
    setName('')
    setCode('')
    setDescription('')
    setColor('#059669')
    setFormError('')
    setIsModalOpen(true)
  }

  const handleOpenEdit = (dept: Department) => {
    setEditingDept(dept)
    setName(dept.name)
    setCode(dept.code || '')
    setDescription(dept.description || '')
    setColor(dept.color || '#059669')
    setFormError('')
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')

    if (!name.trim()) {
      setFormError('Informe o nome do setor ou departamento.')
      return
    }

    setFormSubmitting(true)
    try {
      if (editingDept) {
        await departmentService.update(editingDept.id, {
          name: name.trim(),
          code: code.trim().toUpperCase(),
          description: description.trim(),
          color,
        })
        setFeedbackMessage('Departamento atualizado com sucesso!')
      } else {
        await departmentService.create({
          name: name.trim(),
          code: code.trim().toUpperCase() || name.substring(0, 3).toUpperCase(),
          description: description.trim(),
          color,
        })
        setFeedbackMessage('Novo setor cadastrado com sucesso!')
      }

      setIsModalOpen(false)
      await loadData()
      setTimeout(() => setFeedbackMessage(''), 3500)
    } catch (err: unknown) {
      if (err instanceof Error) {
        setFormError(err.message)
      } else {
        setFormError('Erro ao salvar departamento.')
      }
    } finally {
      setFormSubmitting(false)
    }
  }

  const handleDelete = async (dept: Department) => {
    const attachedCount = employees.filter((e) => e.department_id === dept.id).length
    if (attachedCount > 0) {
      alert(
        `Não é possível remover o setor "${dept.name}" pois existem ${attachedCount} colaborador(es) associados a ele. Realoque os colaboradores antes de excluir.`,
      )
      return
    }

    if (!window.confirm(`Deseja remover o setor "${dept.name}"?`)) {
      return
    }

    try {
      await departmentService.delete(dept.id)
      await loadData()
      setFeedbackMessage(`Setor "${dept.name}" excluído.`)
      setTimeout(() => setFeedbackMessage(''), 3000)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Setores & Departamentos
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Estruture as divisões organizacionais utilizadas pelo cadastro de colaboradores.
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Novo Departamento
        </Button>
      </div>

      {/* Alerta de Feedback */}
      {feedbackMessage && (
        <Alert className="bg-emerald-50 border-emerald-200 text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <AlertTitle className="text-xs font-semibold">Operação concluída</AlertTitle>
          <AlertDescription className="text-xs">{feedbackMessage}</AlertDescription>
        </Alert>
      )}

      {/* Grid de Departamentos */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full py-12 text-center text-xs text-slate-500">
            Carregando setores e alocações...
          </div>
        ) : departments.length === 0 ? (
          <div className="col-span-full py-12 text-center text-xs text-slate-500">
            Nenhum setor cadastrado. Clique em "Novo Departamento" para iniciar a estrutura.
          </div>
        ) : (
          departments.map((dept) => {
            const count = employees.filter((e) => e.department_id === dept.id).length
            const activeCount = employees.filter(
              (e) => e.department_id === dept.id && e.status === 'active',
            ).length

            return (
              <Card
                key={dept.id}
                className="border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="h-10 w-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-xs"
                        style={{ backgroundColor: dept.color || '#059669' }}
                      >
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-sm font-bold text-slate-900">
                          {dept.name}
                        </CardTitle>
                        {dept.code && (
                          <Badge
                            variant="secondary"
                            className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 font-mono mt-0.5"
                          >
                            <Hash className="h-2.5 w-2.5 mr-0.5 inline" />
                            {dept.code}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <CardDescription className="text-xs text-slate-500 pt-2 line-clamp-2">
                    {dept.description || 'Sem descrição cadastrada para este setor.'}
                  </CardDescription>
                </CardHeader>

                <CardContent className="pt-0">
                  <div className="rounded-lg bg-slate-50 p-3 border border-slate-100 flex items-center justify-between text-xs mb-4">
                    <span className="text-slate-600 flex items-center gap-1.5 font-medium">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      Colaboradores
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-900">{count}</span>
                      <span className="text-[11px] text-slate-400">({activeCount} ativos)</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenEdit(dept)}
                      className="text-xs text-slate-600 hover:text-emerald-700 h-8 gap-1"
                    >
                      <Edit2 className="h-3 w-3" />
                      Editar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(dept)}
                      className="text-xs text-slate-400 hover:text-red-600 hover:bg-red-50 h-8 gap-1"
                    >
                      <Trash2 className="h-3 w-3" />
                      Excluir
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      {/* Modal de Setor */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900">
              {editingDept ? 'Editar Departamento' : 'Novo Departamento'}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Identifique o setor e escolha a cor de representação no sistema.
            </DialogDescription>
          </DialogHeader>

          {formError && (
            <Alert variant="destructive" className="py-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">{formError}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Nome do Departamento *</label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Operações Ambientais"
                className="text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Código / Sigla</label>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ex: OP-AMB"
                className="text-xs uppercase font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Cor de Identificação</label>
              <div className="flex items-center gap-2 pt-1 flex-wrap">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setColor(c.value)}
                    className={`h-7 w-7 rounded-full transition-transform ${
                      color === c.value
                        ? 'scale-110 ring-2 ring-slate-900 ring-offset-2'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c.value }}
                    title={c.label}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Descrição do Setor</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Finalidade e atribuições deste setor na empresa..."
                className="text-xs"
                rows={3}
              />
            </div>

            <DialogFooter className="pt-2">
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
                {formSubmitting ? 'Salvando...' : editingDept ? 'Atualizar' : 'Criar Setor'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
