import pb from '@/lib/pocketbase/client'
import type { RecordModel } from 'pocketbase'

export interface AllocationRow {
  id: string
  competency: string
  employee_id: string
  employee_name: string
  project_id: string
  project_name: string
  days: number
  source: string
  import_batch: string
  created?: string
  updated?: string
}

export interface ImportEmployeePreview {
  id: string
  name: string
  projects: Record<string, number>
  totalDays: number
}

export interface ImportPreview {
  competency: string
  period: { start: string; end: string }
  sourceRows: number
  distinctDays: number
  employees: ImportEmployeePreview[]
  projectNames: Record<string, string>
  unmatchedProjects: string[]
  partials: string[]
  unmatched: string[]
  existing: number
}

export interface ImportResult {
  stage: 'committed'
  importBatch: string
  summary: ImportPreview
}

export const allocationService = {
  async list(competency: string): Promise<AllocationRow[]> {
    const records = await pb.collection<RecordModel>('allocations').getFullList({
      filter: `competency = "${competency}"`,
      expand: 'employee_id,project_id',
      sort: '-updated',
    })
    return records.map((record) => ({
      id: record.id,
      competency: record.competency,
      employee_id: record.employee_id,
      employee_name: record.expand?.employee_id?.name || 'Colaborador não encontrado',
      project_id: record.project_id,
      project_name:
        record.expand?.project_id?.name ||
        record.expand?.project_id?.code ||
        'Projeto não encontrado',
      days: record.days,
      source: record.source,
      import_batch: record.import_batch || '',
      created: record.created,
      updated: record.updated,
    }))
  },

  preview(competency: string): Promise<{ stage: 'preview'; preview: ImportPreview }> {
    return pb.send('/backend/v1/allocation/import', {
      method: 'POST',
      body: JSON.stringify({ competency, confirm: false }),
      headers: { 'Content-Type': 'application/json' },
    })
  },

  confirm(competency: string): Promise<ImportResult> {
    return pb.send('/backend/v1/allocation/import', {
      method: 'POST',
      body: JSON.stringify({ competency, confirm: true }),
      headers: { 'Content-Type': 'application/json' },
    })
  },
}
