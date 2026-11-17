import { useState } from 'react'
import { allocationService, type AllocationRow, type ImportPreview } from '@/services/allocation'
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
import { toast } from 'sonner'
import { AlertCircle, CalendarRange, CheckCircle2, RefreshCw, Upload } from 'lucide-react'

const formatDays = (value: number) => {
  const rounded = Math.round(value * 100) / 100
  return rounded.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
}

const statusFor = (total: number) => {
  if (Math.abs(total - 30) < 0.005) {
    return { label: '30 dias', tone: 'ok' as const }
  }
  if (total < 30) {
    return { label: `Lacuna de ${formatDays(30 - total)} dia(s)`, tone: 'gap' as const }
  }
  return { label: `Excedente de ${formatDays(total - 30)} dia(s)`, tone: 'over' as const }
}

export default function Allocation() {
  const [competency, setCompetency] = useState('')
  const [loading, setLoading] = useState(false)
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState<ImportPreview | null>(null)
  const [rows, setRows] = useState<AllocationRow[]>([])
  const [confirmOpen, setConfirmOpen] = useState(false)

  const competencyPattern = /^\d{4}-\d{2}$/

  const loadRows = async (target: string) => {
    try {
      setLoading(true)
      setError('')
      const list = await allocationService.list(target)
      setRows(list)
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : 'Não foi possível carregar a alocação.',
      )
    } finally {
      setLoading(false)
    }
  }

  const loadCompetency = async () => {
    const target = competency.trim()
    if (!competencyPattern.test(target)) {
      setError('Informe a competência no formato AAAA-MM (ex.: 2026-10).')
      return
    }
    await loadRows(target)
  }

  const runPreview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const target = competency.trim()
    if (!competencyPattern.test(target)) {
      setError('Informe a competência no formato AAAA-MM (ex.: 2026-10).')
      return
    }
    setImporting(true)
    setError('')
    try {
      const result = await allocationService.preview(target)
      setPreview(result.preview)
      toast.success(
        `Prévia pronta: ${result.preview.employees.length} colaborador(es), ${result.preview.distinctDays} dia(s) distinto(s).`,
      )
    } catch (previewError) {
      setPreview(null)
      const message =
        previewError instanceof Error
          ? previewError.message
          : 'Não foi possível gerar a prévia da importação.'
      setError(message)
      toast.error(message)
    } finally {
      setImporting(false)
    }
  }

  const runConfirm = async () => {
    if (!preview) return
    setImporting(true)
    setError('')
    try {
      const result = await allocationService.confirm(preview.competency)
      setPreview(null)
      toast.success('Alocação importada. Rateio gravado para a competência.')
      await loadRows(result.summary.competency)
    } catch (confirmError) {
      const message =
        confirmError instanceof Error
          ? confirmError.message
          : 'Não foi possível confirmar a importação.'
      setError(message)
      toast.error(message)
    } finally {
      setImporting(false)
      setConfirmOpen(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Alocação mensal</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Importe a alocação do Flipchart e veja o rateio por colaborador e projeto, validado
            contra 30 dias.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => preview && void loadRows(preview.competency)}
          disabled={loading}
        >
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

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarRange className="h-5 w-5 text-emerald-600" /> Importar competência
          </CardTitle>
          <CardDescription>
            A prévia não grava nada. Só depois de confirmar é que a competência é substituída por
            inteiro.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={runPreview} className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <div className="space-y-2">
              <label htmlFor="competency-input" className="text-sm font-medium">
                Competência (AAAA-MM)
              </label>
              <Input
                id="competency-input"
                className="min-h-11 sm:w-48"
                placeholder="2026-10"
                value={competency}
                onChange={(event) => setCompetency(event.target.value)}
              />
            </div>
            <Button type="submit" className="min-h-11" disabled={importing}>
              <Upload className="h-4 w-4 mr-2" />
              {importing ? 'Processando...' : 'Gerar prévia'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {preview && (
        <Card>
          <CardHeader>
            <CardTitle>Prévia da importação — {preview.competency}</CardTitle>
            <CardDescription>
              Período {preview.period.start} a {preview.period.end} · {preview.sourceRows}{' '}
              registro(s) no Flipchart · {preview.distinctDays} dia(s) distinto(s)
              {preview.existing > 0
                ? ` · ${preview.existing} alocação(ões) já gravada(s) serão substituídas`
                : ''}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {(preview.unmatched.length > 0 || preview.unmatchedProjects.length > 0) && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Nomes não conciliados</AlertTitle>
                <AlertDescription>
                  {preview.unmatched.length > 0 && (
                    <p>
                      Colaboradores no Flipchart sem correspondência no cadastro:{' '}
                      {preview.unmatched.join(', ')}. Corrija o nome no Flipchart ou no cadastro e
                      gere a prévia novamente.
                    </p>
                  )}
                  {preview.unmatchedProjects.length > 0 && (
                    <p>
                      Projetos no Flipchart sem correspondência no cadastro:{' '}
                      {preview.unmatchedProjects.join(', ')}.
                    </p>
                  )}
                  Estes registros serão ignorados na gravação até serem conciliados.
                </AlertDescription>
              </Alert>
            )}
            {preview.partials && preview.partials.length > 0 && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Casamentos parciais — confira antes de confirmar</AlertTitle>
                <AlertDescription>
                  Estas células casaram por parte do texto (texto excedente além do que foi
                  reconhecido): {preview.partials.join(' · ')}.
                </AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              {preview.employees.map((employee) => {
                const status = statusFor(employee.totalDays)
                return (
                  <div key={employee.id} className="rounded-lg border p-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <p className="text-sm font-semibold">{employee.name}</p>
                      <Badge
                        variant={status.tone === 'ok' ? 'outline' : 'secondary'}
                        className={
                          status.tone === 'ok'
                            ? 'text-emerald-700 border-emerald-200'
                            : status.tone === 'gap'
                              ? 'text-amber-700 bg-amber-50'
                              : 'text-red-700 bg-red-50'
                        }
                      >
                        {status.label}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Total: {formatDays(employee.totalDays)} dia(s) ·{' '}
                      {Object.keys(employee.projects)
                        .map(
                          (projectId) =>
                            `${preview.projectNames[projectId] || projectId}: ${formatDays(employee.projects[projectId])}`,
                        )
                        .join(' · ')}
                    </p>
                  </div>
                )
              })}
              {preview.employees.length === 0 && (
                <p className="text-sm text-slate-500">
                  Nenhum colaborador conciliado nesta competência.
                </p>
              )}
            </div>
            <div className="flex justify-end">
              <Button
                className="min-h-11"
                onClick={() => setConfirmOpen(true)}
                disabled={importing}
              >
                <CheckCircle2 className="h-4 w-4 mr-2" /> Confirmar importação
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Rateio gravado</CardTitle>
          <CardDescription>Alocações já gravadas para a competência consultada.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {loading ? (
            <p className="text-sm text-slate-500">Carregando...</p>
          ) : rows.length === 0 ? (
            <p className="text-sm text-slate-500">
              Nenhuma alocação gravada ainda. Gere a prévia e confirme a importação.
            </p>
          ) : (
            (() => {
              const totals: Record<string, number> = {}
              for (const row of rows) {
                totals[row.employee_name] = (totals[row.employee_name] || 0) + row.days
              }
              return rows.map((row) => {
                const status = statusFor(totals[row.employee_name] || 0)
                return (
                  <div
                    key={row.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg border p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold">{row.employee_name}</p>
                      <p className="text-xs text-slate-500">
                        {row.project_name} · {row.competency} · lote {row.import_batch || '—'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{formatDays(row.days)} dia(s)</Badge>
                      <Badge
                        variant={status.tone === 'ok' ? 'outline' : 'secondary'}
                        className={
                          status.tone === 'ok'
                            ? 'text-emerald-700 border-emerald-200'
                            : status.tone === 'gap'
                              ? 'text-amber-700 bg-amber-50'
                              : 'text-red-700 bg-red-50'
                        }
                      >
                        Total {formatDays(totals[row.employee_name] || 0)} · {status.label}
                      </Badge>
                    </div>
                  </div>
                )
              })
            })()
          )}
        </CardContent>
      </Card>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {preview && preview.existing > 0
                ? 'Substituir a competência inteira?'
                : 'Confirmar importação?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {preview && preview.existing > 0
                ? `Já existem ${preview.existing} alocação(ões) para ${preview.competency}. Elas serão apagadas e substituídas pelos dados desta importação. Esta ação não pode ser desfeita.`
                : 'As alocações da prévia serão gravadas para a competência. Nomes não conciliados ficam de fora até serem corrigidos.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11" disabled={importing}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              className="min-h-11"
              disabled={importing}
              onClick={(event) => {
                event.preventDefault()
                void runConfirm()
              }}
            >
              {importing ? 'Gravando...' : 'Confirmar'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
