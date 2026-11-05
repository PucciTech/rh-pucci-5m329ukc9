migrate(
  (app) => {
    const ensure = (collection, field, value, seed) => {
      try {
        return app.findFirstRecordByData(collection, field, value)
      } catch (_) {
        const record = new Record(app.findCollectionByNameOrId(collection))
        seed(record)
        app.save(record)
        return record
      }
    }

    const tomador = ensure('tomadores', 'cnpj', 'CNPJ-SINTETICO-01', (r) => {
      r.set('legal_name', 'Tomador Sintético de Homologação 01')
      r.set('trade_name', 'Tomador Sintético 01')
      r.set('cnpj', 'CNPJ-SINTETICO-01')
      r.set('status', 'active')
    })

    const department = ensure('departments', 'code', 'SYN-OPS', (r) => {
      r.set('name', 'Departamento Sintético de Operações')
      r.set('code', 'SYN-OPS')
      r.set('description', 'Estrutura fictícia de operações usada somente para homologação.')
      r.set('color', '#059669')
    })

    const projectA = ensure('projects', 'code', 'SYN-PRJ-001', (r) => {
      r.set('name', 'Projeto Sintético de Recuperação de APP')
      r.set('code', 'SYN-PRJ-001')
      r.set('kind', 'project')
      r.set('status', 'active')
      r.set('tomador_id', tomador.id)
      r.set('description', 'Fixture fictícia para validar o cadastro mestre e a alocação futura.')
      r.set('start_date', '2026-01-01 00:00:00.000Z')
    })

    const projectB = ensure('projects', 'code', 'SYN-WRK-001', (r) => {
      r.set('name', 'Obra Sintética de Compostagem')
      r.set('code', 'SYN-WRK-001')
      r.set('kind', 'work')
      r.set('status', 'active')
      r.set('tomador_id', tomador.id)
      r.set('description', 'Fixture fictícia para validar o cadastro de obra e tomador.')
      r.set('start_date', '2026-01-01 00:00:00.000Z')
    })

    const projectC = ensure('projects', 'code', 'SYN-PRJ-002', (r) => {
      r.set('name', 'Projeto Sintético de Compostagem 02')
      r.set('code', 'SYN-PRJ-002')
      r.set('kind', 'project')
      r.set('status', 'active')
      r.set('tomador_id', tomador.id)
      r.set('description', 'Fixture fictícia para o rateio de três projetos.')
      r.set('start_date', '2026-01-01 00:00:00.000Z')
    })

    const emp1 = ensure('employees', 'email', 'colaborador01@example.test', (r) => {
      r.set('name', 'Colaborador Sintético 01')
      r.set('email', 'colaborador01@example.test')
      r.set('role_title', 'Técnico Ambiental Sintético')
      r.set('department_id', department.id)
      r.set('status', 'active')
      r.set('admission_date', '2026-01-10 00:00:00.000Z')
    })

    const emp2 = ensure('employees', 'email', 'colaborador02@example.test', (r) => {
      r.set('name', 'Colaborador Sintético 02')
      r.set('email', 'colaborador02@example.test')
      r.set('role_title', 'Analista de RH Sintético')
      r.set('department_id', department.id)
      r.set('status', 'active')
      r.set('admission_date', '2026-02-10 00:00:00.000Z')
    })

    const emp3 = ensure('employees', 'email', 'colaborador03@example.test', (r) => {
      r.set('name', 'Colaborador Sintético 03')
      r.set('email', 'colaborador03@example.test')
      r.set('role_title', 'Operador de Compostagem Sintético')
      r.set('department_id', department.id)
      r.set('status', 'active')
      r.set('admission_date', '2026-03-10 00:00:00.000Z')
    })

    let previous = []
    try {
      previous = app.findRecordsByFilter('allocations', "competency = '2099-01'", '', 0, 0)
    } catch (_) {}
    for (let i = 0; i < previous.length; i++) {
      app.delete(previous[i])
    }

    const allocations = app.findCollectionByNameOrId('allocations')
    const rows = [
      { employee: emp1, project: projectA, days: 25 },
      { employee: emp1, project: projectB, days: 5 },
      { employee: emp2, project: projectA, days: 24 },
      { employee: emp2, project: projectB, days: 4 },
      { employee: emp3, project: projectA, days: 10 },
      { employee: emp3, project: projectB, days: 10 },
      { employee: emp3, project: projectC, days: 10 },
    ]

    for (let i = 0; i < rows.length; i++) {
      const record = new Record(allocations)
      record.set('competency', '2099-01')
      record.set('employee_id', rows[i].employee.id)
      record.set('project_id', rows[i].project.id)
      record.set('days', rows[i].days)
      record.set('source', 'synthetic')
      record.set('import_batch', 'SYN-ALOC-2099-01')
      app.save(record)
    }
  },
  (app) => {
    try {
      const records = app.findRecordsByFilter('allocations', "competency = '2099-01'", '', 0, 0)
      for (let i = 0; i < records.length; i++) {
        app.delete(records[i])
      }
    } catch (_) {}
    try {
      app.delete(app.findFirstRecordByData('projects', 'code', 'SYN-PRJ-002'))
    } catch (_) {}
  },
)
