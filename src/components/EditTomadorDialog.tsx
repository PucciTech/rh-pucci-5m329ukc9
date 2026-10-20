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
import { tomadorService, type Tomador } from '@/services/rh'

interface EditTomadorDialogProps {
  tomador: Tomador | null
  onClose: () => void
  onSaved: (tomador: Tomador) => void
}

export default function EditTomadorDialog({ tomador, onClose, onSaved }: EditTomadorDialogProps) {
  const [legalName, setLegalName] = useState('')
  const [tradeName, setTradeName] = useState('')
  const [cnpj, setCnpj] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDiscard, setConfirmDiscard] = useState(false)

  useEffect(() => {
    if (!tomador) return
    setLegalName(tomador.legal_name)
    setTradeName(tomador.trade_name || '')
    setCnpj(tomador.cnpj)
    setError('')
    setConfirmDiscard(false)
  }, [tomador])

  const hasUnsavedChanges =
    tomador !== null &&
    (legalName !== tomador.legal_name ||
      tradeName !== (tomador.trade_name || '') ||
      cnpj !== tomador.cnpj)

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
    if (!tomador) return

    const trimmedLegalName = legalName.trim()
    const trimmedCnpj = cnpj.trim()
    if (!trimmedLegalName || !trimmedCnpj) {
      setError('Preencha razão social e CNPJ do tomador.')
      return
    }

    setSaving(true)
    setError('')
    try {
      const updated = await tomadorService.update(tomador.id, {
        legal_name: trimmedLegalName,
        trade_name: tradeName.trim(),
        cnpj: trimmedCnpj,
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
        open={tomador !== null}
        onOpenChange={(open) => {
          if (!open) requestClose()
        }}
      >
        <DialogContent className="w-[calc(100%-2rem)] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar tomador</DialogTitle>
            <DialogDescription>
              Atualize os dados do tomador. O status atual será mantido.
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
              <label htmlFor="edit-tomador-legal-name" className="text-sm font-medium">
                Razão social *
              </label>
              <Input
                id="edit-tomador-legal-name"
                className="min-h-11"
                required
                maxLength={160}
                autoComplete="organization"
                value={legalName}
                onChange={(event) => setLegalName(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="edit-tomador-trade-name" className="text-sm font-medium">
                Nome fantasia (opcional)
              </label>
              <Input
                id="edit-tomador-trade-name"
                className="min-h-11"
                maxLength={160}
                value={tradeName}
                onChange={(event) => setTradeName(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="edit-tomador-cnpj" className="text-sm font-medium">
                CNPJ *
              </label>
              <Input
                id="edit-tomador-cnpj"
                className="min-h-11"
                required
                inputMode="numeric"
                maxLength={40}
                value={cnpj}
                onChange={(event) => setCnpj(event.target.value)}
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
