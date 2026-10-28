import { useEffect, useState } from 'react'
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
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { projectService, type Project, type Tomador } from '@/services/rh'

interface EditProjectDialogProps {
  project: Project | null
  tomadores: Tomador[]
  onClose: () => void
  onSaved: (project: Project) => void
}

export default function EditProjectDialog({
  project,
  tomadores,
  onClose,
  onSaved,
}: EditProjectDialogProps) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [kind, setKind] = useState<Project['kind']>('project')
  const [status, setStatus] = useState<Project['status']>('active')
  const [tomadorId, setTomadorId] = useState('')
  const [description, setDescription] = useState('')
  const [startDate, setStartDate] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDiscard, setConfirmDiscard] = useState(false)

  useEffect(() => {
    if (!project) return
    setName(project.name)
    setCode(project.code)
    setKind(project.kind)
    setStatus(project.status)
    setTomadorId(project.tomador_id)
    setDescription(project.description || '')
    setStartDate(project.start_date ? project.start_date.slice(0, 10) : '')
    setError('')
    setConfirmDiscard(false)
  }, [project])

  const hasUnsavedChanges =
    project !== null &&
    (name !== project.name ||
      code !== project.code ||
      kind !== project.kind ||
      status !== project.status ||
      tomadorId !== project.tomador_id ||
      description !== (project.description || '') ||
      startDate !== (project.start_date ? project.start_date.slice(0, 10) : ''))

  const requestClose = () => {
    if (saving) return
    if (hasUnsavedChanges) {
      setConfirmDiscard(true)
      return
    }
    onClose()
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!project) return

    const trimmedName = name.trim()
    const trimmedCode = code.trim().toUpperCase()
    if (!trimmedName || !trimmedCode) {
      setError('Informe nome e código do projeto.')
      return
    }
    if (!tomadorId) {
      setError('Selecione o tomador do projeto.')
      return
    }

    setSaving(true)
    setError('')
    try {
      const updated = await projectService.update(project.id, {
        name: trimmedName,
        code: trimmedCode,
        kind,
        status,
        tomador_id: tomadorId,
        description: description.trim(),
        start_date: startDate,
      })
      onSaved(updated)
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível salvar. Seus dados continuam no formulário; tente de novo.',
      )
    } finally {
      setSaving(false)
    }
  }

  const discardChanges = () => {
    setConfirmDiscard(false)
    onClose()
  }

  return (
    <>
      <Dialog
        open={project !== null}
        onOpenChange={(open) => {
          if (!open) requestClose()
        }}
      >
        <DialogContent className="w-[calc(100%-2rem)] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar projeto/obra</DialogTitle>
            <DialogDescription>
              Atualize os dados do projeto. O código precisa ser único.
            </DialogDescription>
          </DialogHeader>

          {error && (
            <Alert variant="destructive">
              <AlertTitle>Não foi possível salvar</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="edit-project-name" className="text-sm font-medium">
                Nome do projeto ou obra *
              </label>
              <Input
                id="edit-project-name"
                className="min-h-11"
                required
                maxLength={160}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="edit-project-code" className="text-sm font-medium">
                  Código único *
                </label>
                <Input
                  id="edit-project-code"
                  className="min-h-11"
                  required
                  maxLength={60}
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="edit-project-start" className="text-sm font-medium">
                  Início
                </label>
                <Input
                  id="edit-project-start"
                  className="min-h-11"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Tipo</label>
                <Select value={kind} onValueChange={(value) => setKind(value as Project['kind'])}>
                  <SelectTrigger className="min-h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="project">Projeto</SelectItem>
                    <SelectItem value="work">Obra</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <Select
                  value={status}
                  onValueChange={(value) => setStatus(value as Project['status'])}
                >
                  <SelectTrigger className="min-h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Ativo</SelectItem>
                    <SelectItem value="inactive">Inativo</SelectItem>
                    <SelectItem value="closed">Fechado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Tomador *</label>
              <Select value={tomadorId} onValueChange={setTomadorId}>
                <SelectTrigger className="min-h-11">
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
            </div>

            <div className="space-y-2">
              <label htmlFor="edit-project-description" className="text-sm font-medium">
                Descrição (opcional)
              </label>
              <Input
                id="edit-project-description"
                className="min-h-11"
                maxLength={400}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                disabled={saving}
                onClick={requestClose}
              >
                Cancelar
              </Button>
              <Button type="submit" className="min-h-11" disabled={saving}>
                {saving ? 'Salvando...' : 'Salvar alterações'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Descartar alterações?</AlertDialogTitle>
            <AlertDialogDescription>O que você preencheu será perdido.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11">Continuar editando</AlertDialogCancel>
            <AlertDialogAction className="min-h-11" onClick={discardChanges}>
              Descartar alterações
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
