migrate(
  (app) => {
    const departments = app.findCollectionByNameOrId('departments')
    departments.addIndex('idx_departments_code', true, 'code', '')
    app.save(departments)

    const employees = app.findCollectionByNameOrId('employees')
    employees.addIndex('idx_employees_email', true, 'email', '')
    app.save(employees)

    const tomadores = app.findCollectionByNameOrId('tomadores')
    tomadores.addIndex('idx_tomadores_cnpj', true, 'cnpj', '')
    app.save(tomadores)

    const projects = app.findCollectionByNameOrId('projects')
    projects.addIndex('idx_projects_code', true, 'code', '')
    app.save(projects)

    const contracts = app.findCollectionByNameOrId('contracts')
    contracts.addIndex('idx_contracts_number', true, 'contract_number', '')
    app.save(contracts)

    const departmentRows = [
      {
        name: 'Departamento Sintético de Operações',
        code: 'SYN-OPS',
        description: 'Estrutura fictícia de operações usada somente para homologação.',
        color: '#059669',
      },
      {
        name: 'Departamento Sintético de RH',
        code: 'SYN-RH',
        description: 'Estrutura fictícia de RH usada somente para homologação.',
        color: '#2563eb',
      },
      {
        name: 'Departamento Sintético de Projetos',
        code: 'SYN-PRJ',
        description: 'Estrutura fictícia de projetos usada somente para homologação.',
        color: '#7c3aed',
      },
    ]

    for (let i = 0; i < departmentRows.length; i += 1) {
      const item = departmentRows[i]
      try {
        app.findFirstRecordByData('departments', 'code', item.code)
      } catch (_) {
        const record = new Record(departments)
        record.set('name', item.name)
        record.set('code', item.code)
        record.set('description', item.description)
        record.set('color', item.color)
        app.save(record)
      }
    }

    const tomadorCode = 'CNPJ-SINTETICO-01'
    let tomador
    try {
      tomador = app.findFirstRecordByData('tomadores', 'cnpj', tomadorCode)
    } catch (_) {
      tomador = new Record(tomadores)
      tomador.set('legal_name', 'Tomador Sintético de Homologação 01')
      tomador.set('trade_name', 'Tomador Sintético 01')
      tomador.set('cnpj', tomadorCode)
      tomador.set('status', 'active')
      app.save(tomador)
    }

    const projectRows = [
      {
        name: 'Projeto Sintético de Recuperação de APP',
        code: 'SYN-PRJ-001',
        kind: 'project',
        description: 'Fixture fictícia para validar o cadastro mestre e a alocação futura.',
      },
      {
        name: 'Obra Sintética de Compostagem',
        code: 'SYN-WRK-001',
        kind: 'work',
        description: 'Fixture fictícia para validar o cadastro de obra e tomador.',
      },
    ]

    const projectIds = {}
    for (let i = 0; i < projectRows.length; i += 1) {
      const item = projectRows[i]
      try {
        projectIds[item.code] = app.findFirstRecordByData('projects', 'code', item.code).id
      } catch (_) {
        const record = new Record(projects)
        record.set('name', item.name)
        record.set('code', item.code)
        record.set('kind', item.kind)
        record.set('status', 'active')
        record.set('tomador_id', tomador.id)
        record.set('description', item.description)
        record.set('start_date', '2026-01-01 00:00:00.000Z')
        app.save(record)
        projectIds[item.code] = record.id
      }
    }

    const operationsDepartment = app.findFirstRecordByData('departments', 'code', 'SYN-OPS')
    const rhDepartment = app.findFirstRecordByData('departments', 'code', 'SYN-RH')
    const employeeRows = [
      {
        name: 'Colaborador Sintético 01',
        email: 'colaborador01@example.test',
        role_title: 'Técnico Ambiental Sintético',
        department_id: operationsDepartment.id,
        admission_date: '2026-01-10 00:00:00.000Z',
      },
      {
        name: 'Colaborador Sintético 02',
        email: 'colaborador02@example.test',
        role_title: 'Analista de RH Sintético',
        department_id: rhDepartment.id,
        admission_date: '2026-02-10 00:00:00.000Z',
      },
      {
        name: 'Colaborador Sintético 03',
        email: 'colaborador03@example.test',
        role_title: 'Operador de Compostagem Sintético',
        department_id: operationsDepartment.id,
        admission_date: '2026-03-10 00:00:00.000Z',
      },
    ]

    for (let i = 0; i < employeeRows.length; i += 1) {
      const item = employeeRows[i]
      try {
        app.findFirstRecordByData('employees', 'email', item.email)
      } catch (_) {
        const record = new Record(employees)
        record.set('name', item.name)
        record.set('email', item.email)
        record.set('role_title', item.role_title)
        record.set('department_id', item.department_id)
        record.set('status', 'active')
        record.set('admission_date', item.admission_date)
        app.save(record)
      }
    }

    try {
      app.findFirstRecordByData('contracts', 'contract_number', 'CONTRATO-SINTETICO-001')
    } catch (_) {
      const record = new Record(contracts)
      record.set('contract_number', 'CONTRATO-SINTETICO-001')
      record.set('project_id', projectIds['SYN-PRJ-001'])
      record.set('tomador_id', tomador.id)
      record.set('status', 'active')
      record.set('start_date', '2026-01-01 00:00:00.000Z')
      record.set('notes', 'Contrato fictício para homologação do cadastro mestre.')
      app.save(record)
    }
  },
  (app) => {
    try {
      app.delete(
        app.findFirstRecordByData('contracts', 'contract_number', 'CONTRATO-SINTETICO-001'),
      )
    } catch (_) {}

    const employeeEmails = [
      'colaborador01@example.test',
      'colaborador02@example.test',
      'colaborador03@example.test',
    ]
    for (let i = 0; i < employeeEmails.length; i += 1) {
      try {
        app.delete(app.findFirstRecordByData('employees', 'email', employeeEmails[i]))
      } catch (_) {}
    }

    const projectCodes = ['SYN-PRJ-001', 'SYN-WRK-001']
    for (let i = 0; i < projectCodes.length; i += 1) {
      try {
        app.delete(app.findFirstRecordByData('projects', 'code', projectCodes[i]))
      } catch (_) {}
    }

    try {
      app.delete(app.findFirstRecordByData('tomadores', 'cnpj', 'CNPJ-SINTETICO-01'))
    } catch (_) {}

    const departmentCodes = ['SYN-OPS', 'SYN-RH', 'SYN-PRJ']
    for (let i = 0; i < departmentCodes.length; i += 1) {
      try {
        app.delete(app.findFirstRecordByData('departments', 'code', departmentCodes[i]))
      } catch (_) {}
    }

    const contracts = app.findCollectionByNameOrId('contracts')
    contracts.removeIndex('idx_contracts_number')
    app.save(contracts)
    const projects = app.findCollectionByNameOrId('projects')
    projects.removeIndex('idx_projects_code')
    app.save(projects)
    const tomadores = app.findCollectionByNameOrId('tomadores')
    tomadores.removeIndex('idx_tomadores_cnpj')
    app.save(tomadores)
    const employees = app.findCollectionByNameOrId('employees')
    employees.removeIndex('idx_employees_email')
    app.save(employees)
    const departments = app.findCollectionByNameOrId('departments')
    departments.removeIndex('idx_departments_code')
    app.save(departments)
  },
)
