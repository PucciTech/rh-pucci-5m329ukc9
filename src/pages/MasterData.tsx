import { useEffect, useState } from 'react'
import {
  contractService,
  departmentService,
  projectService,
  tomadorService,
  type Contract,
  type Project,
  type Tomador,
} from '@/services/rh'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import EditTomadorDialog from '@/components/EditTomadorDialog'
import EditContractDialog from '@/components/EditContractDialog'
import EditProjectDialog from '@/components/EditProjectDialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Edit2,
  FileSignature,
  FolderKanban,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'

const isSyntheticTomador = (tomador: Tomador) =>
  tomador.cnpj.toUpperCase().startsWith('CNPJ-SINTETICO-')

const isSyntheticProject = (project: Project) => project.code.toUpperCase().startsWith('SYN-')

const isSyntheticContract = (contract: Contract) =>
  contract.contract_number.toUpperCase().startsWith('CONTRATO-SINTETICO-')

const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '—'

export default function MasterData() {
  const [tomadores, setTomadores] = useState<Tomador[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [contracts, setContracts] = useState<Contract[]>([])
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingTomador, setEditingTomador] = useState<Tomador | null>(null)
  const [editingContract, setEditingContract] = useState<Contract | null>(null)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [confirmingProjectDelete, setConfirmingProjectDelete] = useState<Project | null>(null)
  const [deletingProject, setDeletingProject] = useState(false)
  const [confirmingContractDelete, setConfirmingContractDelete] = useState<Contract | null>(null)
  const [deletingContract, setDeletingContract] = useState(false)

  const [tomadorName, setTomadorName] = useState('')
  const [tomadorTradeName, setTomadorTradeName] = useState('')
  const [tomadorCnpj, setTomadorCnpj] = useState('')

  const [projectName, setProjectName] = useState('')
  const [projectCode, setProjectCode] = useState('')
  const [projectKind, setProjectKind] = useState<'project' | 'work'>('project')
  const [projectTomadorId, setProjectTomadorId] = useState('')
  const [projectDescription, setProjectDescription] = useState('')

  const [contractNumber, setContractNumber] = useState('')
  const [contractProjectId, setContractProjectId] = useState('')
  const [contractTomadorId, setContractTomadorId] = useState('')
  const [contractStartDate, setContractStartDate] = useState('')
  const [contractNotes, setContractNotes] = useState('')

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')
      const [tomadorList, projectList, contractList, departmentList] = await Promise.all([
        tomadorService.list(),
        projectService.list(),
        contractService.list(),
        departmentService.list(),
      ])
      setTomadores(tomadorList)
      setProjects(projectList)
      setContracts(contractList)
      setDepartments(departmentList)
      if (!projectTomadorId && tomadorList[0]) setProjectTomadorId(tomadorList[0].id)
      if (!contractTomadorId && tomadorList[0]) setContractTomadorId(tomadorList[0].id)
      if (!contractProjectId && projectList[0]) setContractProjectId(projectList[0].id)
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : 'Não foi possível carregar os cadastros.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const showMessage = (text: string) => {
    setMessage(text)
    toast.success(text)
  }

  const createTomador = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!tomadorName.trim() || !tomadorCnpj.trim()) {
      setError('Informe razão social e CNPJ do tomador.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const created = await tomadorService.create({
        legal_name: tomadorName.trim(),
        trade_name: tomadorTradeName.trim(),
        cnpj: tomadorCnpj.trim(),
        status: 'active',
      })
      setTomadorName('')
      setTomadorTradeName('')
      setTomadorCnpj('')
      if (!projectTomadorId) setProjectTomadorId(created.id)
      if (!contractTomadorId) setContractTomadorId(created.id)
      showMessage('Tomador cadastrado.')
      await loadData()
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Não foi possível cadastrar o tomador.',
      )
    } finally {
      setSaving(false)
    }
  }

  const openTomadorEdit = (tomador: Tomador) => {
    setEditingTomador(tomador)
  }

  const handleTomadorSaved = (updated: Tomador) => {
    const displayName = updated.trade_name || updated.legal_name
    setTomadores((current) => current.map((item) => (item.id === updated.id ? updated : item)))
    setProjects((current) =>
      current.map((project) =>
        project.tomador_id === updated.id ? { ...project, tomador_name: displayName } : project,
      ),
    )
    setContracts((current) =>
      current.map((contract) =>
        contract.tomador_id === updated.id ? { ...contract, tomador_name: displayName } : contract,
      ),
    )
    setEditingTomador(null)
    showMessage('Alterações salvas.')
  }

  const createProject = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!projectName.trim() || !projectCode.trim() || !projectTomadorId) {
      setError('Informe nome, código e tomador do projeto.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const created = await projectService.create({
        name: projectName.trim(),
        code: projectCode.trim().toUpperCase(),
        kind: projectKind,
        status: 'active',
        tomador_id: projectTomadorId,
        description: projectDescription.trim(),
        start_date: new Date().toISOString().split('T')[0],
      })
      setProjectName('')
      setProjectCode('')
      setProjectDescription('')
      if (!contractProjectId) setContractProjectId(created.id)
      showMessage('Projeto/obra cadastrado.')
      await loadData()
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Não foi possível cadastrar o projeto.',
      )
    } finally {
      setSaving(false)
    }
  }

  const openProjectEdit = (project: Project) => {
    setEditingProject(project)
  }

  const handleProjectSaved = (updated: Project) => {
    setProjects((current) => current.map((item) => (item.id === updated.id ? updated : item)))
    setContracts((current) =>
      current.map((contract) =>
        contract.project_id === updated.id ? { ...contract, project_name: updated.name } : contract,
      ),
    )
    setEditingProject(null)
    showMessage('Alterações salvas.')
  }

  const requestProjectDelete = (project: Project) => {
    setConfirmingProjectDelete(project)
  }

  const deleteProject = async () => {
    const project = confirmingProjectDelete
    if (!project) return
    setDeletingProject(true)
    setError('')
    try {
      await projectService.delete(project.id)
      setProjects((current) => current.filter((item) => item.id !== project.id))
      if (contractProjectId === project.id) setContractProjectId('')
      if (editingProject?.id === project.id) setEditingProject(null)
      setConfirmingProjectDelete(null)
      showMessage('Projeto excluído.')
    } catch (deleteError) {
      setConfirmingProjectDelete(null)
      const deleteMessage =
        deleteError instanceof Error ? deleteError.message : 'Não foi possível excluir o projeto.'
      setError(deleteMessage)
      toast.error(deleteMessage)
    } finally {
      setDeletingProject(false)
    }
  }

  const requestContractDelete = (contract: Contract) => {
    setConfirmingContractDelete(contract)
  }

  const deleteContract = async () => {
    const contract = confirmingContractDelete
    if (!contract) return
    setDeletingContract(true)
    setError('')
    try {
      await contractService.delete(contract.id)
      setContracts((current) => current.filter((item) => item.id !== contract.id))
      if (editingContract?.id === contract.id) setEditingContract(null)
      setConfirmingContractDelete(null)
      showMessage('Contrato excluído.')
    } catch (deleteError) {
      setConfirmingContractDelete(null)
      const deleteMessage =
        deleteError instanceof Error ? deleteError.message : 'Não foi possível excluir o contrato.'
      setError(deleteMessage)
      toast.error(deleteMessage)
    } finally {
      setDeletingContract(false)
    }
  }

  const createContract = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!contractNumber.trim() || !contractProjectId || !contractTomadorId) {
      setError('Informe número do contrato, projeto e tomador.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await contractService.create({
        contract_number: contractNumber.trim(),
        project_id: contractProjectId,
        tomador_id: contractTomadorId,
        status: 'active',
        start_date: contractStartDate || new Date().toISOString().split('T')[0],
        notes: contractNotes.trim(),
      })
      setContractNumber('')
      setContractStartDate('')
      setContractNotes('')
      showMessage('Contrato cadastrado.')
      await loadData()
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Não foi possível cadastrar o contrato.',
      )
    } finally {
      setSaving(false)
    }
  }

  const openContractEdit = (contract: Contract) => {
    setEditingContract(contract)
  }

  const handleContractSaved = (updated: Contract) => {
    setContracts((current) => current.map((item) => (item.id === updated.id ? updated : item)))
    setEditingContract(null)
    showMessage('Alterações salvas.')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Cadastros mestres</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Tomadores, projetos, obras e contratos que sustentam a alocação da pré-folha.
          </p>
        </div>
        <Button variant="outline" onClick={() => void loadData()} disabled={loading}>
          <RefreshCw className="h-4 w-4 mr-2" /> Atualizar
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Operação recusada</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {message && (
        <Alert className="bg-emerald-50 border-emerald-200 text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <AlertTitle className="text-xs">Operação concluída</AlertTitle>
          <AlertDescription className="text-xs">{message}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-emerald-600" /> Tomadores
            </CardTitle>
            <CardDescription>
              Razão social e CNPJ; todo projeto precisa de um tomador.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <form onSubmit={createTomador} className="space-y-3 rounded-lg border bg-slate-50 p-4">
              <Input
                required
                value={tomadorName}
                onChange={(event) => setTomadorName(event.target.value)}
                placeholder="Razão social"
              />
              <Input
                value={tomadorTradeName}
                onChange={(event) => setTomadorTradeName(event.target.value)}
                placeholder="Nome fantasia"
              />
              <Input
                required
                value={tomadorCnpj}
                onChange={(event) => setTomadorCnpj(event.target.value)}
                placeholder="CNPJ"
              />
              <Button type="submit" disabled={saving}>
                <Plus className="h-4 w-4 mr-2" /> Cadastrar tomador
              </Button>
            </form>
            <div className="space-y-2">
              {loading ? (
                <p className="text-sm text-slate-500">Carregando...</p>
              ) : (
                tomadores.map((tomador) => (
                  <div
                    key={tomador.id}
                    className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold">
                        {tomador.trade_name || tomador.legal_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {tomador.legal_name} · {tomador.cnpj}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <Badge variant="outline">
                        {tomador.status === 'active' ? 'Ativo' : 'Inativo'}
                      </Badge>
                      {isSyntheticTomador(tomador) ? (
                        <Badge variant="secondary">Sintético · edição bloqueada</Badge>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          className="min-h-11"
                          onClick={() => openTomadorEdit(tomador)}
                        >
                          <Edit2 className="h-4 w-4" /> Editar
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderKanban className="h-5 w-5 text-blue-600" /> Projetos e obras
            </CardTitle>
            <CardDescription>
              Cadastro consultável por projeto, tipo, tomador e status.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <form onSubmit={createProject} className="space-y-3 rounded-lg border bg-slate-50 p-4">
              <Input
                required
                value={projectName}
                onChange={(event) => setProjectName(event.target.value)}
                placeholder="Nome do projeto ou obra"
              />
              <Input
                required
                value={projectCode}
                onChange={(event) => setProjectCode(event.target.value)}
                placeholder="Código único"
              />
              <Select
                value={projectKind}
                onValueChange={(value) => setProjectKind(value as 'project' | 'work')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="project">Projeto</SelectItem>
                  <SelectItem value="work">Obra</SelectItem>
                </SelectContent>
              </Select>
              <Select value={projectTomadorId} onValueChange={setProjectTomadorId}>
                <SelectTrigger>
                  <SelectValue placeholder="Tomador" />
                </SelectTrigger>
                <SelectContent>
                  {tomadores.map((tomador) => (
                    <SelectItem key={tomador.id} value={tomador.id}>
                      {tomador.trade_name || tomador.legal_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                value={projectDescription}
                onChange={(event) => setProjectDescription(event.target.value)}
                placeholder="Descrição (opcional)"
              />
              <Button type="submit" disabled={saving || tomadores.length === 0}>
                <Plus className="h-4 w-4 mr-2" /> Cadastrar projeto/obra
              </Button>
              {tomadores.length === 0 && (
                <p className="text-xs text-amber-700">
                  Cadastre um tomador antes de criar um projeto.
                </p>
              )}
            </form>
            <div className="space-y-2">
              {loading ? (
                <p className="text-sm text-slate-500">Carregando...</p>
              ) : (
                projects.map((project) => (
                  <div key={project.id} className="rounded-lg border p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{project.name}</p>
                        <p className="text-xs text-slate-500">
                          {project.code} · {project.tomador_name}
                        </p>
                      </div>
                      <Badge variant="outline">
                        {project.kind === 'project' ? 'Projeto' : 'Obra'}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">
                      {project.description || 'Sem descrição'}
                    </p>
                    <div className="mt-3 flex items-center justify-end gap-2">
                      {isSyntheticProject(project) ? (
                        <Badge variant="secondary">Sintético · edição bloqueada</Badge>
                      ) : (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            className="min-h-11"
                            onClick={() => openProjectEdit(project)}
                          >
                            <Edit2 className="h-4 w-4" /> Editar
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            className="min-h-11 text-red-600 hover:bg-red-50"
                            onClick={() => requestProjectDelete(project)}
                          >
                            <Trash2 className="h-4 w-4" /> Excluir
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSignature className="h-5 w-5 text-violet-600" /> Contratos
          </CardTitle>
          <CardDescription>
            Vínculo obrigatório entre contrato, projeto e tomador. O contrato é o cadastro que fecha
            a base para o rateio.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <form
            onSubmit={createContract}
            className="grid gap-3 rounded-lg border bg-slate-50 p-4 md:grid-cols-2"
          >
            <Input
              required
              value={contractNumber}
              onChange={(event) => setContractNumber(event.target.value)}
              placeholder="Número do contrato"
            />
            <Input
              type="date"
              value={contractStartDate}
              onChange={(event) => setContractStartDate(event.target.value)}
              aria-label="Início do contrato"
            />
            <Select value={contractProjectId} onValueChange={setContractProjectId}>
              <SelectTrigger>
                <SelectValue placeholder="Projeto/obra" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.code} · {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={contractTomadorId} onValueChange={setContractTomadorId}>
              <SelectTrigger>
                <SelectValue placeholder="Tomador" />
              </SelectTrigger>
              <SelectContent>
                {tomadores.map((tomador) => (
                  <SelectItem key={tomador.id} value={tomador.id}>
                    {tomador.trade_name || tomador.legal_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              className="md:col-span-2"
              value={contractNotes}
              onChange={(event) => setContractNotes(event.target.value)}
              placeholder="Observações do contrato (opcional)"
            />
            <Button
              type="submit"
              disabled={saving || projects.length === 0 || tomadores.length === 0}
              className="md:w-fit"
            >
              <Plus className="h-4 w-4 mr-2" /> Cadastrar contrato
            </Button>
          </form>
          <div className="grid gap-3 md:grid-cols-2">
            {loading ? (
              <p className="text-sm text-slate-500">Carregando...</p>
            ) : (
              contracts.map((contract) => (
                <div key={contract.id} className="rounded-lg border p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{contract.contract_number}</p>
                      <p className="text-xs text-slate-500">
                        {contract.project_name} · {contract.tomador_name}
                      </p>
                    </div>
                    <Badge variant="outline">
                      {contract.status === 'active' ? 'Ativo' : contract.status}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">
                    Início: {formatDate(contract.start_date)}
                    {contract.notes ? ` · ${contract.notes}` : ''}
                  </p>
                  <div className="mt-3 flex items-center justify-end gap-2">
                    {isSyntheticContract(contract) ? (
                      <Badge variant="secondary">Sintético · edição bloqueada</Badge>
                    ) : (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          className="min-h-11"
                          onClick={() => openContractEdit(contract)}
                        >
                          <Edit2 className="h-4 w-4" /> Editar
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          className="min-h-11 text-red-600 hover:bg-red-50"
                          onClick={() => requestContractDelete(contract)}
                        >
                          <Trash2 className="h-4 w-4" /> Excluir
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <EditTomadorDialog
        tomador={editingTomador}
        onClose={() => setEditingTomador(null)}
        onSaved={handleTomadorSaved}
      />

      <EditContractDialog
        contract={editingContract}
        projects={projects}
        tomadores={tomadores}
        onClose={() => setEditingContract(null)}
        onSaved={handleContractSaved}
      />

      <EditProjectDialog
        project={editingProject}
        tomadores={tomadores}
        onClose={() => setEditingProject(null)}
        onSaved={handleProjectSaved}
      />

      <AlertDialog
        open={confirmingProjectDelete !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmingProjectDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir projeto?</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmingProjectDelete
                ? `O projeto "${confirmingProjectDelete.name}" (${confirmingProjectDelete.code}) será excluído. Esta ação não pode ser desfeita.`
                : 'Esta ação não pode ser desfeita.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11" disabled={deletingProject}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              className="min-h-11 bg-red-600 hover:bg-red-700"
              disabled={deletingProject}
              onClick={(event) => {
                event.preventDefault()
                void deleteProject()
              }}
            >
              {deletingProject ? 'Excluindo...' : 'Excluir projeto'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={confirmingContractDelete !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmingContractDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir contrato?</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmingContractDelete
                ? `O contrato "${confirmingContractDelete.contract_number}" (${confirmingContractDelete.project_name} · ${confirmingContractDelete.tomador_name}) será excluído. Esta ação não pode ser desfeita.`
                : 'Esta ação não pode ser desfeita.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11" disabled={deletingContract}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              className="min-h-11 bg-red-600 hover:bg-red-700"
              disabled={deletingContract}
              onClick={(event) => {
                event.preventDefault()
                void deleteContract()
              }}
            >
              {deletingContract ? 'Excluindo...' : 'Excluir contrato'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle>Base preparada para alocação</CardTitle>
          <CardDescription>
            Colaboradores e departamentos permanecem nos módulos próprios. Estes registros serão
            usados pela próxima task para importar o rateio.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{departments.length} departamentos</Badge>
            <Badge variant="outline">{tomadores.length} tomadores</Badge>
            <Badge variant="outline">{projects.length} projetos/obras</Badge>
            <Badge variant="outline">{contracts.length} contratos</Badge>
            <Badge variant="secondary">Somente fixtures sintéticas até homologação</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
