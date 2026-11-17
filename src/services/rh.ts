import { ClientResponseError, type RecordModel } from 'pocketbase'

import pb from '@/lib/pocketbase/client'
import { getErrorMessage } from '@/lib/pocketbase/errors'

export type Role = 'champion' | 'analyst' | 'finance' | 'homologator' | 'none'

export interface UserSession {
  id: string
  email: string
  name: string
  role: Role
  token?: string
}

export interface Department {
  id: string
  name: string
  code: string
  description: string
  color: string
  created?: string
  updated?: string
}

export type EmployeeStatus = 'active' | 'inactive' | 'on_leave'

export interface EmployeeInput {
  name: string
  email: string
  role_title: string
  department_id: string
  status: EmployeeStatus
  admission_date: string
}

export interface Employee extends EmployeeInput {
  id: string
  department_name: string
  created?: string
  updated?: string
}

export interface Tomador {
  id: string
  legal_name: string
  trade_name: string
  cnpj: string
  status: 'active' | 'inactive'
  created?: string
  updated?: string
}

export type TomadorInput = Omit<Tomador, 'id' | 'created' | 'updated'>

export interface Project {
  id: string
  name: string
  code: string
  kind: 'project' | 'work'
  status: 'active' | 'inactive' | 'closed'
  tomador_id: string
  tomador_name: string
  description: string
  start_date?: string
  end_date?: string
  created?: string
  updated?: string
}

export type ProjectInput = Omit<Project, 'id' | 'tomador_name' | 'created' | 'updated'>

export interface Contract {
  id: string
  contract_number: string
  project_id: string
  project_name: string
  tomador_id: string
  tomador_name: string
  status: 'draft' | 'active' | 'closed'
  start_date?: string
  end_date?: string
  notes: string
  created?: string
  updated?: string
}

export type ContractInput = Omit<
  Contract,
  'id' | 'project_name' | 'tomador_name' | 'created' | 'updated'
>

type AuthRecord = RecordModel & {
  email?: string
  name?: string
  role?: Role
}

type EmployeeRecord = RecordModel &
  EmployeeInput & {
    expand?: { department_id?: Department }
  }

type ProjectRecord = RecordModel &
  Omit<Project, 'id' | 'tomador_name' | 'created' | 'updated'> & {
    expand?: { tomador_id?: Tomador }
  }

type ContractRecord = RecordModel &
  Omit<Contract, 'id' | 'project_name' | 'tomador_name' | 'created' | 'updated'> & {
    expand?: { project_id?: Project; tomador_id?: Tomador }
  }

const toUserSession = (record: AuthRecord, token?: string): UserSession => ({
  id: record.id,
  email: record.email || '',
  name: record.name || record.email?.split('@')[0] || 'Usuário',
  role: record.role || 'none',
  token,
})

const getRecordError = (error: unknown, fallback: string) => {
  const message = getErrorMessage(error)
  return message || fallback
}

export const authService = {
  getCurrentUser(): UserSession | null {
    if (!pb.authStore.isValid || !pb.authStore.record) return null
    return toUserSession(pb.authStore.record as AuthRecord, pb.authStore.token)
  },

  subscribe(callback: (user: UserSession | null) => void): () => void {
    return pb.authStore.onChange((_token, record) => {
      callback(
        pb.authStore.isValid && record
          ? toUserSession(record as AuthRecord, pb.authStore.token)
          : null,
      )
    })
  },

  async refresh(): Promise<UserSession | null> {
    if (!pb.authStore.isValid) {
      pb.authStore.clear()
      return null
    }
    try {
      const authData = await pb.collection<AuthRecord>('users').authRefresh()
      return toUserSession(authData.record, authData.token)
    } catch {
      pb.authStore.clear()
      return null
    }
  },

  async login(email: string, pass: string): Promise<UserSession> {
    try {
      const authData = await pb.collection<AuthRecord>('users').authWithPassword(email, pass)
      return toUserSession(authData.record, authData.token)
    } catch (error) {
      throw new Error(getRecordError(error, 'Não foi possível realizar o login.'))
    }
  },

  async registerAdmin(email: string, pass: string, name: string): Promise<UserSession> {
    try {
      await pb.send('/backend/v1/security/bootstrap', {
        method: 'POST',
        body: JSON.stringify({ email, password: pass, name }),
        headers: { 'Content-Type': 'application/json' },
      })
      return await this.login(email, pass)
    } catch (error) {
      throw new Error(getRecordError(error, 'Não foi possível configurar o primeiro acesso.'))
    }
  },

  logout(): void {
    pb.authStore.clear()
  },
}

export const departmentService = {
  async list(): Promise<Department[]> {
    return pb.collection<Department>('departments').getFullList({ sort: 'name' })
  },

  async create(data: Omit<Department, 'id' | 'created' | 'updated'>): Promise<Department> {
    try {
      return await pb.collection<Department>('departments').create(data)
    } catch (error) {
      throw new Error(getRecordError(error, 'Não foi possível criar o departamento.'))
    }
  },

  async update(id: string, data: Partial<Omit<Department, 'id'>>): Promise<Department> {
    try {
      return await pb.collection<Department>('departments').update(id, data)
    } catch (error) {
      throw new Error(getRecordError(error, 'Não foi possível atualizar o departamento.'))
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await pb.collection('departments').delete(id)
    } catch (error) {
      throw new Error(getRecordError(error, 'Não foi possível excluir o departamento.'))
    }
  },
}

export const employeeService = {
  async list(): Promise<Employee[]> {
    const records = await pb.collection<EmployeeRecord>('employees').getFullList({
      sort: 'name',
      expand: 'department_id',
    })
    return records.map((record) => ({
      ...record,
      department_name: record.expand?.department_id?.name || 'Sem departamento',
    }))
  },

  async create(data: EmployeeInput): Promise<Employee> {
    try {
      const record = await pb.collection<EmployeeRecord>('employees').create(data, {
        expand: 'department_id',
      })
      return {
        ...record,
        department_name: record.expand?.department_id?.name || 'Sem departamento',
      }
    } catch (error) {
      throw new Error(getRecordError(error, 'Não foi possível cadastrar o colaborador.'))
    }
  },

  async update(id: string, data: Partial<EmployeeInput>): Promise<Employee> {
    try {
      const record = await pb.collection<EmployeeRecord>('employees').update(id, data, {
        expand: 'department_id',
      })
      return {
        ...record,
        department_name: record.expand?.department_id?.name || 'Sem departamento',
      }
    } catch (error) {
      throw new Error(getRecordError(error, 'Não foi possível atualizar o colaborador.'))
    }
  },

  async toggleStatus(id: string, currentStatus: EmployeeStatus): Promise<Employee> {
    return this.update(id, { status: currentStatus === 'active' ? 'inactive' : 'active' })
  },

  async delete(id: string): Promise<void> {
    try {
      await pb.collection('employees').delete(id)
    } catch (error) {
      throw new Error(getRecordError(error, 'Não foi possível excluir o colaborador.'))
    }
  },
}

export const tomadorService = {
  async list(): Promise<Tomador[]> {
    return pb.collection<Tomador>('tomadores').getFullList({ sort: 'legal_name' })
  },

  async create(data: TomadorInput): Promise<Tomador> {
    try {
      return await pb.collection<Tomador>('tomadores').create(data)
    } catch (error) {
      throw new Error(getRecordError(error, 'Não foi possível cadastrar o tomador.'))
    }
  },

  async update(id: string, data: Partial<TomadorInput>): Promise<Tomador> {
    try {
      return await pb.collection<Tomador>('tomadores').update(id, data)
    } catch (error) {
      if (error instanceof ClientResponseError) {
        const fieldErrors = error.response?.data as Record<string, { code?: string }> | undefined
        if (fieldErrors?.cnpj?.code === 'validation_not_unique') {
          throw new Error('Já existe um tomador com este CNPJ.')
        }
      }
      throw new Error(getRecordError(error, 'Não foi possível atualizar o tomador.'))
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await pb.collection('tomadores').delete(id)
    } catch (error) {
      throw new Error(getRecordError(error, 'Não foi possível excluir o tomador.'))
    }
  },
}

export const contractService = {
  async list(): Promise<Contract[]> {
    const records = await pb.collection<ContractRecord>('contracts').getFullList({
      sort: '-start_date,contract_number',
      expand: 'project_id,tomador_id',
    })
    return records.map((record) => ({
      ...record,
      project_name: record.expand?.project_id?.name || 'Projeto não encontrado',
      tomador_name:
        record.expand?.tomador_id?.trade_name ||
        record.expand?.tomador_id?.legal_name ||
        'Tomador não encontrado',
    }))
  },

  async create(data: ContractInput): Promise<Contract> {
    try {
      const record = await pb.collection<ContractRecord>('contracts').create(data, {
        expand: 'project_id,tomador_id',
      })
      return {
        ...record,
        project_name: record.expand?.project_id?.name || 'Projeto não encontrado',
        tomador_name:
          record.expand?.tomador_id?.trade_name ||
          record.expand?.tomador_id?.legal_name ||
          'Tomador não encontrado',
      }
    } catch (error) {
      if (error instanceof ClientResponseError) {
        const fieldErrors = error.response?.data as Record<string, { code?: string }> | undefined
        if (fieldErrors?.contract_number?.code === 'validation_not_unique') {
          throw new Error('Já existe um contrato com este número.')
        }
      }
      throw new Error(getRecordError(error, 'Não foi possível cadastrar o contrato.'))
    }
  },

  async update(id: string, data: Partial<ContractInput>): Promise<Contract> {
    try {
      const record = await pb.collection<ContractRecord>('contracts').update(id, data, {
        expand: 'project_id,tomador_id',
      })
      return {
        ...record,
        project_name: record.expand?.project_id?.name || 'Projeto não encontrado',
        tomador_name:
          record.expand?.tomador_id?.trade_name ||
          record.expand?.tomador_id?.legal_name ||
          'Tomador não encontrado',
      }
    } catch (error) {
      if (error instanceof ClientResponseError) {
        const fieldErrors = error.response?.data as Record<string, { code?: string }> | undefined
        if (fieldErrors?.contract_number?.code === 'validation_not_unique') {
          throw new Error('Já existe um contrato com este número.')
        }
      }
      throw new Error(getRecordError(error, 'Não foi possível atualizar o contrato.'))
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await pb.collection('contracts').delete(id)
    } catch (error) {
      const rawMessage = getErrorMessage(error).toLowerCase()
      if (
        rawMessage.includes('required relation reference') ||
        rawMessage.includes('referenced by other records') ||
        rawMessage.includes('constraint')
      ) {
        throw new Error(
          'Este contrato tem registros vinculados. Resolva os vínculos antes de excluir o contrato.',
        )
      }
      throw new Error(getRecordError(error, 'Não foi possível excluir o contrato.'))
    }
  },
}

export const projectService = {
  async list(): Promise<Project[]> {
    const records = await pb.collection<ProjectRecord>('projects').getFullList({
      sort: 'name',
      expand: 'tomador_id',
    })
    return records.map((record) => ({
      ...record,
      tomador_name:
        record.expand?.tomador_id?.trade_name ||
        record.expand?.tomador_id?.legal_name ||
        'Tomador não encontrado',
    }))
  },

  async create(data: ProjectInput): Promise<Project> {
    try {
      const record = await pb.collection<ProjectRecord>('projects').create(data, {
        expand: 'tomador_id',
      })
      return {
        ...record,
        tomador_name:
          record.expand?.tomador_id?.trade_name ||
          record.expand?.tomador_id?.legal_name ||
          'Tomador não encontrado',
      }
    } catch (error) {
      throw new Error(getRecordError(error, 'Não foi possível cadastrar o projeto.'))
    }
  },

  async update(id: string, data: Partial<ProjectInput>): Promise<Project> {
    try {
      const record = await pb.collection<ProjectRecord>('projects').update(id, data, {
        expand: 'tomador_id',
      })
      return {
        ...record,
        tomador_name:
          record.expand?.tomador_id?.trade_name ||
          record.expand?.tomador_id?.legal_name ||
          'Tomador não encontrado',
      }
    } catch (error) {
      throw new Error(getRecordError(error, 'Não foi possível atualizar o projeto.'))
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await pb.collection('projects').delete(id)
    } catch (error) {
      const rawMessage = getErrorMessage(error).toLowerCase()
      if (
        rawMessage.includes('required relation reference') ||
        rawMessage.includes('referenced by other records') ||
        rawMessage.includes('constraint')
      ) {
        throw new Error(
          'Este projeto tem contrato vinculado. Exclua ou reatribua o contrato antes de excluir o projeto.',
        )
      }
      throw new Error(getRecordError(error, 'Não foi possível excluir o projeto.'))
    }
  },
}
