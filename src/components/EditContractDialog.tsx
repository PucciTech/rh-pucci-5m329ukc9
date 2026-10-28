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
import { contractService, type Contract, type Project, type Tomador } from '@/services/rh'

interface EditContractDialogProps {
  contract: Contract | null
  projects: Project[]
  tomadores: Tomador[]
  onClose: () => void
  onSaved: (contract: Contract) => void
}

const statusLabels: Record<Contract['status'], string> = {
  draft: 'Rascunho',
  active: 'Ativo',
  closed: 'Fechado',
}

export default function EditContractDialog({
  contract,
  projects,
  tomadores,
  onClose,
  onSaved,
}: EditContractDialogProps) {
  const [contractNumber, setContractNumber] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [status, setStatus] = useState<Contract['status']>('active')
  const [projectId, setProjectId] = useState('')
  const [tomadorId, setTomadorId] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDiscard, setConfirmDiscard] = useState(false)

  useEffect(() => {
    if (!contract) return
    setContractNumber(contract.contract_number)
    setStartDate(contract.start_date ? contract.start_date.slice(0, 10) : '')
    setEndDate(contract.end_date ? contract.end_date.slice(0, 10) : '')
    setStatus(contract.status)
    setProjectId(contract.project_id)
    setTomadorId(contract.tomador_id)
    setNotes(contract.notes || '')
    setError('')
    setConfirmDiscard(false)
  }, [contract])

  const hasUnsavedChanges =
    contract !== null &&
    (contractNumber !== contract.contract_number ||
      startDate !== (contract.start_date ? contract.start_date.slice(0, 10) : '') ||
      endDate !== (contract.end_date ? contract.end_date.slice(0, 10) : '') ||
      status !== contract.status ||
      projectId !== contract.project_id ||
      tomadorId !== contract.tomador_id ||
      notes !== (contract.notes || ''))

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
    if (!contract) return

    const trimmedNumber = contractNumber.trim()
    if (!trimmedNumber) {
      setError('Informe o número do contrato.')
      return
    }
    if (!projectId || !tomadorId) {
      setError('Selecione projeto e tomador do contrato.')
      return
    }

    setSaving(true)
    setError('')
    try {
      const updated = await contractService.update(contract.id, {
        contract_number: trimmedNumber,
        start_date: startDate,
        end_date: endDate,
        status,
        project_id: projectId,
        tomador_id: tomadorId,
        notes: notes.trim(),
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
        open={contract !== null}
        onOpenChange={(open) => {
          if (!open) requestClose()
        }}
      >
        <DialogContent className="w-[calc(100%-2rem)] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar contrato</DialogTitle>
            <DialogDescription>
              Atualize os dados do contrato. O número precisa ser único.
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
              <label htmlFor="edit-contract-number" className="text-sm font-medium">
                Número do contrato *
              </label>
              <Input
                id="edit-contract-number"
                className="min-h-11"
                required
                maxLength={120}
                value={contractNumber}
                onChange={(event) => setContractNumber(event.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="edit-contract-start" className="text-sm font-medium">
                  Início
                </label>
                <Input
                  id="edit-contract-start"
                  className="min-h-11"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="edit-contract-end" className="text-sm font-medium">
                  Fim (opcional)
                </label>
                <Input
                  id="edit-contract-end"
                  className="min-h-11"
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select
                value={status}
                onValueChange={(value) => setStatus(value as Contract['status'])}
              >
                <SelectTrigger className="min-h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Rascunho</SelectItem>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="closed">Fechado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Projeto/obra *</label>
              <Select value={projectId} onValueChange={setProjectId}>
                <SelectTrigger className="min-h-11">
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
              <label htmlFor="edit-contract-notes" className="text-sm font-medium">
                Observações (opcional)
              </label>
              <Input
                id="edit-contract-notes"
                className="min-h-11"
                maxLength={400}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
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
